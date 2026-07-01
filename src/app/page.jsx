"use client";
import { useState } from "react";
import ScoreInput from "@/components/ScoreInput";
import LenderCard from "@/components/LenderCard";
import SummaryBanner from "@/components/SummaryBanner";
import { runAllLenders, SCORE_LABELS } from "@/lib/lenderCalc";

const US_STATES = [
  "Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut",
  "DC","Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana",
  "Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts",
  "Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada",
  "New Hampshire","New Jersey","New Mexico","New York","North Carolina",
  "North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island",
  "South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont",
  "Virginia","Washington","West Virginia","Wisconsin","Wyoming",
];

const SCORE_FIELDS = Object.keys(SCORE_LABELS);

function emptyScores() {
  return Object.fromEntries(SCORE_FIELDS.map(k => [k, ""]));
}

export default function Home() {
  const [primaryScores, setPrimaryScores] = useState(emptyScores());
  const [hasCo, setHasCo] = useState(false);
  const [coScores, setCoScores] = useState(emptyScores());
  const [grossLoan, setGrossLoan] = useState("");
  const [state, setState] = useState("Arizona");
  const [poolLoan, setPoolLoan] = useState(false);
  const [minMonths, setMinMonths] = useState("60");
  const [maxMonths, setMaxMonths] = useState("360");
  const [results, setResults] = useState(null);
  const [errors, setErrors] = useState({});

  function validate() {
    const errs = {};
    const loan = parseFloat(grossLoan.replace(/,|\$/g, ""));
    if (!grossLoan || isNaN(loan) || loan <= 0) errs.grossLoan = "Enter a valid loan amount.";
    const mn = parseInt(minMonths), mx = parseInt(maxMonths);
    if (isNaN(mn) || mn < 60) errs.minMonths = "Min must be ≥ 60.";
    if (isNaN(mx) || mx < mn) errs.maxMonths = "Max must be ≥ min.";
    for (const [k, v] of Object.entries(primaryScores)) {
      if (v && (parseInt(v) < 300 || parseInt(v) > 850)) errs[`primary_${k}`] = true;
    }
    return errs;
  }

  function handleCalculate(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});

    const loan = parseFloat(grossLoan.replace(/,|\$/g, ""));
    const primary = Object.fromEntries(
      Object.entries(primaryScores).map(([k, v]) => [k, v ? parseInt(v) : null])
    );
    const coapplicant = hasCo
      ? Object.fromEntries(Object.entries(coScores).map(([k, v]) => [k, v ? parseInt(v) : null]))
      : null;

    const res = runAllLenders(primary, coapplicant, loan, state, poolLoan);
    setResults({ items: res, loan, state, primary, coapplicant, monthRange: [parseInt(minMonths), parseInt(maxMonths)] });
    setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  function handleReset() {
    setPrimaryScores(emptyScores());
    setCoScores(emptyScores());
    setGrossLoan("");
    setState("Arizona");
    setPoolLoan(false);
    setMinMonths("60");
    setMaxMonths("360");
    setHasCo(false);
    setResults(null);
    setErrors({});
  }

  const eligible = results ? results.items.filter(r => !r.error).length : 0;
  const ineligible = results ? results.items.filter(r => r.error).length : 0;

  return (
    <div className="min-h-screen bg-[#171614] text-[#cdccca]">
      {/* Header */}
      <header className="border-b border-white/[0.07] bg-[#171614]/80 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none" aria-label="Loan Calculator">
              <rect width="32" height="32" rx="8" fill="#4f98a3" fillOpacity="0.15"/>
              <rect x="6" y="10" width="20" height="14" rx="3" stroke="#4f98a3" strokeWidth="1.5"/>
              <path d="M10 16h4M10 19h8" stroke="#4f98a3" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="22" cy="16" r="2" fill="#4f98a3"/>
              <path d="M12 7l4 3 4-3" stroke="#4f98a3" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <div>
              <h1 className="font-semibold text-[#cdccca] leading-none text-base">LoanRate Pro</h1>
              <p className="text-xs text-[#5a5957] mt-0.5">Multi-Lender Calculator</p>
            </div>
          </div>
          <span className="text-xs text-[#5a5957] border border-white/[0.07] rounded-full px-3 py-1">
            For estimation only — not a loan offer
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <form onSubmit={handleCalculate} className="space-y-6">

          {/* Loan Details */}
          <section className="bg-[#1c1b19] rounded-2xl border border-white/[0.07] p-6 shadow-md">
            <h2 className="text-sm font-semibold text-[#cdccca] uppercase tracking-widest mb-5 flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-[#4f98a3]/20 flex items-center justify-center text-[#4f98a3] text-xs">1</span>
              Loan Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[#797876] mb-1.5 uppercase tracking-wide">Gross Loan Amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5a5957] text-sm">$</span>
                  <input
                    type="text"
                    placeholder="50,000"
                    value={grossLoan}
                    onChange={e => setGrossLoan(e.target.value)}
                    className={`w-full bg-[#171614] border rounded-lg pl-7 pr-3 py-2.5 text-[#cdccca] text-sm placeholder-[#393836] focus:outline-none focus:ring-1 transition-all
                      ${errors.grossLoan ? "border-red-500/50 focus:ring-red-500/20" : "border-[#393836] focus:border-[#4f98a3] focus:ring-[#4f98a3]/20"}`}
                  />
                </div>
                {errors.grossLoan && <p className="text-red-400 text-xs mt-1">{errors.grossLoan}</p>}
              </div>

              <div>
                <label className="block text-xs text-[#797876] mb-1.5 uppercase tracking-wide">State</label>
                <select
                  value={state}
                  onChange={e => setState(e.target.value)}
                  className="w-full bg-[#171614] border border-[#393836] rounded-lg px-3 py-2.5 text-[#cdccca] text-sm focus:outline-none focus:border-[#4f98a3] focus:ring-1 focus:ring-[#4f98a3]/20 transition-all"
                >
                  {US_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="flex items-end gap-4">
                <label className="flex items-center gap-2.5 cursor-pointer group">
                  <div
                    onClick={() => setPoolLoan(v => !v)}
                    className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${poolLoan ? "bg-[#4f98a3]" : "bg-[#393836]"}`}
                  >
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${poolLoan ? "left-5.5 translate-x-0.5" : "left-0.5"}`} />
                  </div>
                  <span className="text-sm text-[#797876] group-hover:text-[#cdccca] transition-colors select-none">Pool Loan</span>
                </label>
              </div>
            </div>

            {/* Term range */}
            <div className="mt-4 grid grid-cols-2 gap-4 max-w-xs">
              <div>
                <label className="block text-xs text-[#797876] mb-1.5 uppercase tracking-wide">Min Term (mo)</label>
                <input type="number" value={minMonths} onChange={e => setMinMonths(e.target.value)} min={60}
                  className={`w-full bg-[#171614] border rounded-lg px-3 py-2.5 text-[#cdccca] text-sm focus:outline-none focus:ring-1 transition-all ${errors.minMonths ? "border-red-500/50" : "border-[#393836] focus:border-[#4f98a3] focus:ring-[#4f98a3]/20"}`} />
              </div>
              <div>
                <label className="block text-xs text-[#797876] mb-1.5 uppercase tracking-wide">Max Term (mo)</label>
                <input type="number" value={maxMonths} onChange={e => setMaxMonths(e.target.value)} min={60}
                  className={`w-full bg-[#171614] border rounded-lg px-3 py-2.5 text-[#cdccca] text-sm focus:outline-none focus:ring-1 transition-all ${errors.maxMonths ? "border-red-500/50" : "border-[#393836] focus:border-[#4f98a3] focus:ring-[#4f98a3]/20"}`} />
              </div>
            </div>
          </section>

          {/* Primary Applicant Scores */}
          <section className="bg-[#1c1b19] rounded-2xl border border-white/[0.07] p-6 shadow-md">
            <h2 className="text-sm font-semibold text-[#cdccca] uppercase tracking-widest mb-1 flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-[#4f98a3]/20 flex items-center justify-center text-[#4f98a3] text-xs">2</span>
              Primary Applicant Credit Scores
            </h2>
            <p className="text-xs text-[#5a5957] mb-5">Each lender pulls a different bureau — enter all you have.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {SCORE_FIELDS.map(field => (
                <ScoreInput
                  key={field}
                  label={SCORE_LABELS[field]}
                  value={primaryScores[field]}
                  onChange={v => setPrimaryScores(prev => ({ ...prev, [field]: v }))}
                />
              ))}
            </div>
          </section>

          {/* Co-Applicant */}
          <section className="bg-[#1c1b19] rounded-2xl border border-white/[0.07] p-6 shadow-md">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-semibold text-[#cdccca] uppercase tracking-widest flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-[#4f98a3]/20 flex items-center justify-center text-[#4f98a3] text-xs">3</span>
                Co-Applicant
              </h2>
              <label className="flex items-center gap-2.5 cursor-pointer group">
                <div
                  onClick={() => setHasCo(v => !v)}
                  className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${hasCo ? "bg-[#4f98a3]" : "bg-[#393836]"}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${hasCo ? "translate-x-[22px]" : "translate-x-[2px]"}`} />
                </div>
                <span className="text-sm text-[#797876] group-hover:text-[#cdccca] transition-colors select-none">
                  {hasCo ? "Yes" : "No"}
                </span>
              </label>
            </div>
            {hasCo && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {SCORE_FIELDS.map(field => (
                  <ScoreInput
                    key={field}
                    label={SCORE_LABELS[field]}
                    value={coScores[field]}
                    onChange={v => setCoScores(prev => ({ ...prev, [field]: v }))}
                  />
                ))}
              </div>
            )}
            {!hasCo && (
              <p className="text-sm text-[#5a5957]">Toggle on to add co-applicant scores.</p>
            )}
          </section>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="flex items-center gap-2 bg-[#4f98a3] hover:bg-[#227f8b] text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-lg shadow-[#4f98a3]/10 text-sm"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 19h16a2 2 0 002-2V7a2 2 0 00-2-2H4a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Calculate Rates
            </button>
            {results && (
              <button
                type="button"
                onClick={handleReset}
                className="text-sm text-[#797876] hover:text-[#cdccca] transition-colors px-4 py-3"
              >
                Reset
              </button>
            )}
          </div>
        </form>

        {/* Results */}
        {results && (
          <div id="results" className="mt-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[#cdccca]">Results</h2>
              <div className="flex items-center gap-3 text-xs">
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {eligible} eligible
                </span>
                <span className="px-2.5 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
                  {ineligible} ineligible
                </span>
              </div>
            </div>
            <SummaryBanner
              grossLoan={results.loan}
              state={results.state}
              primaryScores={results.primary}
              coapplicantScores={results.coapplicant}
              monthRange={results.monthRange}
            />
            <div className="space-y-4">
              {results.items.map((r, i) => (
                <LenderCard key={i} result={r} monthRange={results.monthRange} />
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="mt-16 border-t border-white/[0.05] py-6 text-center text-xs text-[#5a5957]">
        Rates sourced from FRFCU, USAL, Seattle Bank, FI Connect & LFCU guidelines · For estimation only — not a loan offer
      </footer>
    </div>
  );
}
