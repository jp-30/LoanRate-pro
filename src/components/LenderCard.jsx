"use client";
import { useState } from "react";
import { fmtUSD, fmtPct } from "@/lib/calculator";

export default function LenderCard({ result, monthRange }) {
  const [open, setOpen] = useState(true);
  const [stipOpen, setStipOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);

  const [mn, mx] = monthRange;
  const filtered = result.terms.filter(t => t.term_months >= mn && t.term_months <= mx);
  const available = result.terms.map(t => `${t.term_months}mo`);

  const borderColor = result.error
    ? "border-red-500/30"
    : "border-emerald-500/30";

  const badgeColor = result.error
    ? "bg-red-500/10 text-red-400 border border-red-500/20"
    : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";

  return (
    <div className={`rounded-xl border ${borderColor} bg-[#1c1b19] overflow-hidden shadow-md`}>
      {/* Header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/[0.03] transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="font-semibold text-[#cdccca] text-base">{result.lender}</span>
            <span className="text-xs text-[#797876] mt-0.5">{result.bureau}</span>
          </div>
          {result.program && (
            <span className="hidden sm:inline text-xs px-2 py-0.5 rounded-full bg-white/5 text-[#797876] border border-white/10">
              {result.program}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {result.error ? (
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${badgeColor}`}>
              Ineligible
            </span>
          ) : (
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${badgeColor}`}>
              {filtered.length} term{filtered.length !== 1 ? "s" : ""}
            </span>
          )}
          <svg
            className={`w-4 h-4 text-[#5a5957] transition-transform ${open ? "rotate-180" : ""}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {open && (
        <div className="px-5 pb-5 border-t border-white/[0.05]">
          {result.error ? (
            <div className="mt-4 flex items-start gap-2 text-red-400 text-sm">
              <svg className="w-4 h-4 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <p>{result.error}</p>
            </div>
          ) : (
            <>
              {/* Summary row */}
              <div className="mt-4 flex flex-wrap gap-4 text-sm">
                {result.tier && (
                  <div>
                    <span className="text-[#5a5957] text-xs uppercase tracking-wide">Tier</span>
                    <p className="text-[#cdccca] font-medium mt-0.5">{result.tier}</p>
                  </div>
                )}
                {result.fee != null && (
                  <div>
                    <span className="text-[#5a5957] text-xs uppercase tracking-wide">Orig. Fee</span>
                    <p className="text-[#cdccca] font-medium mt-0.5">{fmtUSD(result.fee)}</p>
                  </div>
                )}
              </div>

              {/* Terms table */}
              {filtered.length > 0 ? (
                <div className="mt-4 overflow-x-auto rounded-lg border border-white/[0.07]">
                  <table className="w-full text-sm tabular-nums">
                    <thead>
                      <tr className="bg-white/[0.04] text-[#5a5957] text-xs uppercase tracking-wide">
                        <th className="px-4 py-2.5 text-left">Term</th>
                        <th className="px-4 py-2.5 text-right">Rate</th>
                        <th className="px-4 py-2.5 text-right">Mo. Payment</th>
                        <th className="px-4 py-2.5 text-right">Total Paid</th>
                        <th className="px-4 py-2.5 text-right">Total Interest</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((t, i) => (
                        <tr
                          key={t.term_months}
                          className={`border-t border-white/[0.05] ${i === 0 ? "bg-emerald-500/[0.04]" : "hover:bg-white/[0.02]"} transition-colors`}
                        >
                          <td className="px-4 py-3 text-[#cdccca] font-medium">
                            {t.term_months} mo
                            <span className="text-[#5a5957] ml-1 text-xs">({Math.round(t.term_months/12)}yr)</span>
                          </td>
                          <td className="px-4 py-3 text-right text-emerald-400 font-semibold">{fmtPct(t.rate)}</td>
                          <td className="px-4 py-3 text-right text-[#cdccca]">{fmtUSD(t.monthly_payment)}</td>
                          <td className="px-4 py-3 text-right text-[#cdccca]">{fmtUSD(t.total_paid)}</td>
                          <td className="px-4 py-3 text-right text-[#797876]">{fmtUSD(t.total_interest)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="mt-4 text-sm text-[#797876] bg-white/[0.03] rounded-lg px-4 py-3 border border-white/[0.07]">
                  No terms in {mn}–{mx} mo range. Available: {available.join(", ")}
                </div>
              )}

              {/* Stipulations collapsible */}
              {result.stipulations?.length > 0 && (
                <div className="mt-3">
                  <button
                    onClick={() => setStipOpen(o => !o)}
                    className="flex items-center gap-1.5 text-xs text-[#5a5957] hover:text-[#797876] transition-colors"
                  >
                    <svg className={`w-3.5 h-3.5 transition-transform ${stipOpen ? "rotate-90" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                    Key Stipulations ({result.stipulations.length})
                  </button>
                  {stipOpen && (
                    <ul className="mt-2 space-y-1">
                      {result.stipulations.map((s, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-[#797876]">
                          <span className="text-emerald-600 mt-0.5">•</span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Notes collapsible */}
              {result.notes?.length > 0 && (
                <div className="mt-2">
                  <button
                    onClick={() => setNotesOpen(o => !o)}
                    className="flex items-center gap-1.5 text-xs text-[#5a5957] hover:text-[#797876] transition-colors"
                  >
                    <svg className={`w-3.5 h-3.5 transition-transform ${notesOpen ? "rotate-90" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                    Guidelines ({result.notes.length})
                  </button>
                  {notesOpen && (
                    <ul className="mt-2 space-y-1">
                      {result.notes.map((n, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-[#797876]">
                          <span className="text-[#5a5957]">—</span>
                          {n}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
