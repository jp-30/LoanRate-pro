// ─────────────────────────────────────────────────────
// Core math — ported from calculator.py
// ─────────────────────────────────────────────────────

export function monthlyPayment(principal, annualRate, termMonths) {
  if (annualRate === 0) return principal / termMonths;
  const r = annualRate / 12;
  return (principal * r * Math.pow(1 + r, termMonths)) / (Math.pow(1 + r, termMonths) - 1);
}

export function originationFee(gross) {
  if (gross <= 25000) return 1500;
  return Math.min(gross * 0.06, 3000);
}

export function fmtUSD(v) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(v);
}

export function fmtPct(r) {
  return (r * 100).toFixed(2) + "%";
}
