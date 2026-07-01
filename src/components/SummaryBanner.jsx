"use client";
import { fmtUSD } from "@/lib/calculator";
import { SCORE_LABELS } from "@/lib/lenderCalc";

export default function SummaryBanner({ grossLoan, state, primaryScores, coapplicantScores, monthRange }) {
  const primaryList = Object.entries(primaryScores)
    .filter(([, v]) => v)
    .map(([k, v]) => `${SCORE_LABELS[k]}: ${v}`);

  const coList = coapplicantScores
    ? Object.entries(coapplicantScores).filter(([, v]) => v).map(([k, v]) => `${SCORE_LABELS[k]}: ${v}`)
    : [];

  return (
    <div className="rounded-xl bg-[#1c1b19] border border-white/[0.07] px-5 py-4 flex flex-wrap gap-6 text-sm mb-6">
      <div>
        <p className="text-xs text-[#5a5957] uppercase tracking-wide mb-1">Loan Amount</p>
        <p className="text-[#cdccca] font-semibold text-lg tabular-nums">{fmtUSD(grossLoan)}</p>
      </div>
      <div>
        <p className="text-xs text-[#5a5957] uppercase tracking-wide mb-1">State</p>
        <p className="text-[#cdccca] font-medium">{state}</p>
      </div>
      <div>
        <p className="text-xs text-[#5a5957] uppercase tracking-wide mb-1">Primary Scores</p>
        <p className="text-[#cdccca]">{primaryList.join(" · ") || "None"}</p>
      </div>
      {coList.length > 0 && (
        <div>
          <p className="text-xs text-[#5a5957] uppercase tracking-wide mb-1">Co-Applicant</p>
          <p className="text-[#cdccca]">{coList.join(" · ")}</p>
        </div>
      )}
      <div>
        <p className="text-xs text-[#5a5957] uppercase tracking-wide mb-1">Term Filter</p>
        <p className="text-[#cdccca]">{monthRange[0]}–{monthRange[1]} months</p>
      </div>
    </div>
  );
}
