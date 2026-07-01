"use client";
export default function ScoreInput({ label, value, onChange, required = false }) {
  const num = parseInt(value);
  const valid = !value || (num >= 300 && num <= 850);
  return (
    <div>
      <label className="block text-xs text-[#797876] mb-1.5 uppercase tracking-wide">{label}</label>
      <input
        type="number"
        min={300}
        max={850}
        placeholder="300–850"
        value={value}
        onChange={e => onChange(e.target.value)}
        className={`w-full bg-[#1c1b19] border rounded-lg px-3 py-2.5 text-[#cdccca] text-sm placeholder-[#393836] focus:outline-none focus:ring-1 transition-all
          ${valid ? "border-[#393836] focus:border-[#4f98a3] focus:ring-[#4f98a3]/20" : "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"}`}
      />
      {!valid && value && (
        <p className="text-red-400 text-xs mt-1">Score must be 300–850</p>
      )}
    </div>
  );
}
