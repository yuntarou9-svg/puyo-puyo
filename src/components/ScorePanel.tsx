"use client";

interface Props {
  score: number;
  level: number;
  maxChain: number;
  chains: number;
}

export function ScorePanel({ score, level, maxChain, chains }: Props) {
  return (
    <div className="flex flex-col gap-3 text-white w-full">
      <Stat label="Score" value={score.toLocaleString()} highlight />
      <Stat label="Level" value={level.toString()} />
      <Stat label="Max Chain" value={maxChain > 0 ? `${maxChain}x` : "-"} />
      {chains > 0 && (
        <div className="text-center text-yellow-300 font-bold animate-bounce text-sm">
          {chains}x Chain!
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="bg-black/30 rounded-xl px-4 py-2 border border-white/10">
      <p className="text-[10px] text-white/40 uppercase tracking-widest">{label}</p>
      <p className={`text-xl font-bold tabular-nums ${highlight ? "text-yellow-300" : "text-white"}`}>
        {value}
      </p>
    </div>
  );
}
