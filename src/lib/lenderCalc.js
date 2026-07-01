// ─────────────────────────────────────────────────────
// Lender calculation logic — ported from lender_programs.py + states.py
// ─────────────────────────────────────────────────────
import { monthlyPayment, originationFee } from "./calculator";
import {
  FRFCU_UNSECURED, FRFCU_SECURED,
  USAL_TIERS,
  SEATTLE_POOLS, SEATTLE_NON_POOLS, SEATTLE_TERMS, SEATTLE_TERM_KEYS,
  FI_CONNECT_TIERS, FI_CONNECT_TERMS, FI_CONNECT_TERM_KEYS,
  LFCU_TIERS, LFCU_TERMS, LFCU_TERM_KEYS,
  FI_CONNECT_STATES, LFCU_EXCLUDED_STATES,
} from "./lenderData";

function getTierList(score, tiers) {
  return tiers.find(t => score >= t.score_min && score <= t.score_max) || null;
}

function getTierDict(score, tiersObj) {
  for (const [label, data] of Object.entries(tiersObj)) {
    if (score >= data.score_min && score <= data.score_max) return [label, data];
  }
  return [null, null];
}

function buildTerms(loan, tier, termList, termKeys) {
  const results = [];
  for (const t of termList) {
    const key = termKeys[t];
    const rate = tier[key];
    if (rate == null) continue;
    const mp = monthlyPayment(loan, rate, t);
    const total = mp * t;
    results.push({ term_months: t, rate, monthly_payment: mp, total_paid: total, total_interest: total - loan });
  }
  return results;
}

function fee(gross) { return originationFee(gross); }

// ── State eligibility ──────────────────────────────
export function checkStateEligibility(lender, state, grossLoan) {
  const stipulations = [];
  if (lender === "FI Connect") {
    if (!FI_CONNECT_STATES[state])
      return { eligible: false, reason: `FI Connect is not approved in ${state}.`, stipulations: [] };
    const rules = FI_CONNECT_STATES[state];
    if (grossLoan < rules.min_gross)
      return { eligible: false, reason: `FI Connect minimum loan in ${state} is $${rules.min_gross.toLocaleString()} GROSS. Requested $${grossLoan.toLocaleString()} is below that.`, stipulations: [] };
    stipulations.push(rules["3mo_program"]
      ? "3-Month Payment Program available in this state."
      : "3-Month Payment Program NOT available in this state.");
  } else if (lender === "LFCU") {
    if (LFCU_EXCLUDED_STATES.has(state))
      return { eligible: false, reason: `LFCU cannot do loans in ${state}.`, stipulations: [] };
  } else if (lender === "Seattle Bank") {
    if (["Alabama", "Nebraska"].includes(state))
      stipulations.push(`Minimum applicant age in ${state} is 19 years.`);
  }
  return { eligible: true, reason: "", stipulations };
}

// ── Per-lender functions ───────────────────────────
export function calculateFRFCU(score, grossLoan, hasCoapplicant = false) {
  const result = { lender:"FRFCU", bureau:"Experian V9", error:null, program:null, tier:null, terms:[], fee:null, stipulations:[], notes:[] };
  result.fee = fee(grossLoan);
  const stipulations = [
    "Payments due 45 days after signing.",
    "20% overage allowed.", "One loan per household.",
    "US Resident or Permanent Resident only.",
  ];
  if (hasCoapplicant) stipulations.push("Joint mortgage: FRFCU splits mortgage 50/50 if primary residence.");
  result.stipulations = stipulations;

  if (grossLoan < 10000) { result.error = "Below $10K NET minimum for FRFCU Unsecured."; return result; }
  if (grossLoan <= 50000) {
    result.program = "Unsecured";
    const [label, tier] = getTierDict(score, FRFCU_UNSECURED);
    if (!tier) { result.error = `Score ${score} does not qualify (min 600).`; return result; }
    result.tier = label;
    const terms = [84];
    if (grossLoan >= 25000 && tier.rate_120) terms.push(120);
    result.terms = buildTerms(grossLoan, tier, terms, {84:"rate_84",120:"rate_120"});
    result.notes = [`Max DTI: ${(tier.max_dti*100).toFixed(0)}%`, `UDR: ${(tier.udr*100).toFixed(0)}%`, `Tradelines: ${tier.tradelines}`];
  } else if (grossLoan <= 100000) {
    result.program = "Secured (UCC)";
    const [label, tier] = getTierDict(score, FRFCU_SECURED);
    if (!tier) { result.error = `Score ${score} does not qualify for Secured (min 680).`; return result; }
    result.tier = label;
    result.terms = buildTerms(grossLoan, tier, [84,120,180], {84:"rate_84",120:"rate_120",180:"rate_180"});
    result.notes = [`Max DTI: ${(tier.max_dti*100).toFixed(0)}%`, `UDR: ${(tier.udr*100).toFixed(0)}%`, `Tradelines: ${tier.tradelines}`, "UCC filed at CU expense.", "BK: 24+ months from discharge."];
  } else {
    result.error = "Exceeds $100K GROSS max."; return result;
  }
  return result;
}

export function calculateUSAL(score, grossLoan, hasCoapplicant = false) {
  const result = { lender:"USAL LoanStar", bureau:"Experian V8", error:null, program:"USAL LoanStar", tier:null, terms:[], fee:null, stipulations:[], notes:[] };
  result.fee = fee(grossLoan);
  const stipulations = [
    "Applicant must have 12+ months prior mortgage experience.",
    "Contract must be signed by applicant AND contractor.",
    "Mortgage must be current with no lates for 24 months.",
    "Payments due 30 days after signing.", "5% overage allowed.",
    "Collections over $500 must be paid (medical up to $1,000).",
    "BK: 60 months from discharge.", "US Resident or Permanent Resident only.",
  ];
  if (hasCoapplicant) stipulations.push("All individuals with ownership interest must sign acknowledgment of debt.");
  result.stipulations = stipulations;

  if (grossLoan < 10000) { result.error = "Below $10K NET minimum."; return result; }
  if (grossLoan > 75000) { result.error = "Exceeds $75K NET maximum."; return result; }

  let tier = null, tierLabel = null;
  for (const [lbl, td] of Object.entries(USAL_TIERS)) {
    if (score >= td.score_min && score <= td.score_max) { tier = td; tierLabel = lbl; break; }
  }
  if (!tierLabel) { result.error = `Score ${score} does not qualify (min 760).`; return result; }
  result.tier = tierLabel;
  const terms = new Set([84, 120, 144, 180]);
  if (grossLoan >= 25000) terms.add(180);
  if (grossLoan >= 50000) terms.add(240);
  const termKeys = {84:"rate_84",120:"rate_120",144:"rate_144",180:"rate_180",240:"rate_240"};
  result.terms = buildTerms(grossLoan, tier, [...terms].sort((a,b)=>a-b), termKeys);
  result.notes = [`Max DTI: ${(tier.max_dti*100).toFixed(0)}%`, `Max PTI: ${(tier.max_pti*100).toFixed(0)}%`, `Max UDR (excl. new loan): ${(tier.udr*100).toFixed(0)}%`];
  return result;
}

export function calculateSeattle(score, grossLoan, poolLoan = false, hasCoapplicant = false) {
  const sub = poolLoan ? "Pools" : "NON-Pools";
  const result = { lender:`Seattle Bank (${sub})`, bureau:"TransUnion V4", error:null, program:`Seattle Bank ${sub}`, tier:null, terms:[], fee:null, stipulations:[], notes:[] };
  result.fee = fee(grossLoan);
  const stipulations = [
    "Submit in $100 increments only.", "UCC filed at funding.",
    "Payments due 30 days after signing.", "30-day wait to resubmit.",
    "20% overage allowed.", "BK: 84 months from discharge.",
    "US Resident or Permanent Resident only.", "No split/shared financing with another lender.",
  ];
  if (poolLoan) stipulations.push("Pool cost must represent at least 50% of invoice to qualify for pool pricing.");
  if (hasCoapplicant) stipulations.push("Both applicants must reside at property; only one needs to be on title.");
  result.stipulations = stipulations;

  if (grossLoan < 20000) { result.error = "Below $20K NET minimum for Seattle Bank."; return result; }
  if (grossLoan > 150000) { result.error = "Exceeds $150K NET maximum."; return result; }
  if (score < 700) { result.error = `Score ${score} below minimum 700.`; return result; }

  const rateTable = poolLoan ? SEATTLE_POOLS : SEATTLE_NON_POOLS;
  const tier = getTierList(score, rateTable);
  if (!tier) { result.error = `Score ${score} not in rate table.`; return result; }
  result.tier = `Score band ${tier.score_min}-${tier.score_max}`;
  const dti = score >= 820 ? 0.55 : score >= 740 ? 0.50 : 0.45;
  result.terms = buildTerms(grossLoan, tier, SEATTLE_TERMS, SEATTLE_TERM_KEYS);
  result.notes = [`Max DTI: ${(dti*100).toFixed(0)}%`, "Min loan: $20K NET", "Max loan: $150K NET"];
  return result;
}

export function calculateFIConnect(score, grossLoan, state, hasCoapplicant = false, coapplicantScore = null) {
  const result = { lender:"FI Connect", bureau:"Experian V4", error:null, program:"FI Connect", tier:null, terms:[], fee:null, stipulations:[], notes:[] };
  result.fee = fee(grossLoan);
  const stipulations = [
    "Max 10 inquiries in last 30 days.", "Payments due 30 days from document send date.",
    "45-day wait to resubmit.", "No UCC filed currently.",
    "Min gross income: $2,500/month.", "No vacant land; primary or secondary home only.",
    "Loans over 180 months: primary residence only.",
    "VA/SSC grossed up 120% ONLY if sole income source.",
    "US Resident or Permanent Resident only.",
    "BK: 36 months from discharge (or 60 months from filing if no discharge).",
    "No foreclosures, repossessions, or unpaid judgments within 24 months.",
  ];
  if (hasCoapplicant) {
    if (coapplicantScore != null && (score < 660 || coapplicantScore < 660)) {
      result.error = "FI Connect: BOTH applicants must have score >= 660."; return result;
    }
    stipulations.push("FI Connect uses HIGHER score for rate, but BOTH must be >= 660.");
    stipulations.push("Both must reside at property; only one needs to be on title.");
  }
  result.stipulations = stipulations;

  if (score < 660) { result.error = `Score ${score} below FI Connect minimum of 660.`; return result; }
  if (grossLoan > 160000) { result.error = "Exceeds $160K GROSS maximum."; return result; }

  let tier = null;
  for (const t of FI_CONNECT_TIERS) {
    if (score >= t.score_min && score <= t.score_max) {
      if (grossLoan > t.max_gross) { result.error = `Score ${score}: max gross loan is $${t.max_gross.toLocaleString()} for this tier.`; return result; }
      tier = t; break;
    }
  }
  if (!tier) { result.error = `Score ${score} not in any FI Connect tier.`; return result; }
  result.tier = `Score ${tier.score_min}-${tier.score_max}`;
  result.terms = buildTerms(grossLoan, tier, FI_CONNECT_TERMS, FI_CONNECT_TERM_KEYS);
  result.notes = ["Max DTI: 55%", "Max PTI: 20%", "Max UDR/Revolving: 50%", `Max gross for this tier: $${tier.max_gross.toLocaleString()}`];
  return result;
}

export function calculateLFCU(score, grossLoan, hasCoapplicant = false) {
  const result = { lender:"LFCU", bureau:"Equifax V4", error:null, program:"LFCU Stage Funding", tier:null, terms:[], fee:null, stipulations:[], notes:[] };
  result.fee = fee(grossLoan);
  const stipulations = [
    "PRIMARY RESIDENCE ONLY.", "UCC filed on all loans at origination.",
    "Payments due 30 days from funding.", "30-day wait to resubmit.",
    "20% overage (contractor pays difference to client).",
    "BK: 36 months from discharge.", "Max DTI: 45%.",
    "If home paid in full or not on mortgage: $600 added to DTI.",
    "0.5% of deferred student loan balance added to DTI.",
    "Medical collections > $2,500 or non-medical > $500 require proof of payment (within 5 yrs).",
    "US Resident or Permanent Resident only.", "Tribal income NOT accepted.", "Cannot do Texas loans.",
  ];
  if (hasCoapplicant) stipulations.push("Both must reside at property; only one needs to be on title.");
  result.stipulations = stipulations;

  if (score < 660) { result.error = `Score ${score} below LFCU minimum of 660.`; return result; }
  if (grossLoan < 10000) { result.error = "Below $10K NET minimum."; return result; }

  const tier = getTierList(score, LFCU_TIERS);
  if (!tier) { result.error = `Score ${score} does not qualify.`; return result; }
  if (grossLoan > tier.max_net) { result.error = `Score ${score}: max NET loan is $${tier.max_net.toLocaleString()} for this tier.`; return result; }
  result.tier = `Score ${tier.score_min}-${tier.score_max}`;
  result.terms = buildTerms(grossLoan, tier, LFCU_TERMS, LFCU_TERM_KEYS);
  result.notes = [`Max NET for this tier: $${tier.max_net.toLocaleString()}`, "Max DTI: 45%"];
  return result;
}

// ── Lender score field mapping ────────────────────
export const LENDER_SCORE_FIELD = {
  "FRFCU": "experian_v9",
  "USAL": "experian_v8",
  "Seattle Bank": "transunion_v4",
  "FI Connect": "experian_v4",
  "LFCU": "equifax_v4",
};

export const SCORE_LABELS = {
  experian_v9: "Experian V9",
  experian_v8: "Experian V8",
  transunion_v4: "TransUnion V4",
  experian_v4: "Experian V4",
  equifax_v4: "Equifax V4",
};

// ── Master orchestration ───────────────────────────
export function runAllLenders(primary, coapplicant, grossLoan, state, poolLoan) {
  const hasCo = coapplicant !== null;
  const ALL_LENDERS = ["FRFCU", "USAL", "Seattle Bank", "FI Connect", "LFCU"];
  const results = [];

  for (const lender of ALL_LENDERS) {
    const pField = LENDER_SCORE_FIELD[lender];
    const pScore = primary[pField];
    const stateCheck = checkStateEligibility(lender, state, grossLoan);

    if (!stateCheck.eligible) {
      const bureauMap = {"FRFCU":"Experian V9","USAL":"Experian V8","Seattle Bank":"TransUnion V4","FI Connect":"Experian V4","LFCU":"Equifax V4"};
      results.push({ lender, bureau: bureauMap[lender], error: stateCheck.reason, program:null, tier:null, terms:[], fee:null, stipulations:[], notes:[] });
      continue;
    }
    if (!pScore) {
      results.push({ lender, bureau: SCORE_LABELS[pField] || pField, error: `No ${SCORE_LABELS[pField] || pField} score provided — cannot calculate.`, program:null, tier:null, terms:[], fee:null, stipulations: stateCheck.stipulations, notes:[] });
      continue;
    }

    const coScore = hasCo ? (coapplicant[pField] || null) : null;
    let r;
    if (lender === "FRFCU") r = calculateFRFCU(pScore, grossLoan, hasCo);
    else if (lender === "USAL") r = calculateUSAL(pScore, grossLoan, hasCo);
    else if (lender === "Seattle Bank") r = calculateSeattle(pScore, grossLoan, poolLoan, hasCo);
    else if (lender === "FI Connect") r = calculateFIConnect(pScore, grossLoan, state, hasCo, coScore);
    else if (lender === "LFCU") r = calculateLFCU(pScore, grossLoan, hasCo);

    r.stipulations = [...stateCheck.stipulations, ...(r.stipulations || [])];
    results.push(r);
  }
  return results;
}
