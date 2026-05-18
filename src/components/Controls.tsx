"use client";

interface Props {
  onLeft: () => void;
  onRight: () => void;
  onRotateCW: () => void;
  onRotateCCW: () => void;
  onDown: () => void;
}

export function Controls({ onLeft, onRight, onRotateCW, onRotateCCW, onDown }: Props) {
  return (
    <div className="flex flex-col items-center gap-3 mt-4 select-none">
      {/* Rotate row */}
      <div className="flex gap-4">
        <ControlBtn label="↺" sublabel="Z" onClick={onRotateCCW} />
        <ControlBtn label="↻" sublabel="X / ↑" onClick={onRotateCW} />
      </div>
      {/* D-pad row */}
      <div className="flex gap-4 items-center">
        <ControlBtn label="◀" sublabel="←" onClick={onLeft} />
        <ControlBtn label="▼" sublabel="↓" onClick={onDown} />
        <ControlBtn label="▶" sublabel="→" onClick={onRight} />
      </div>
    </div>
  );
}

function ControlBtn({ label, sublabel, onClick }: { label: string; sublabel: string; onClick: () => void }) {
  return (
    <button
      onPointerDown={(e) => { e.preventDefault(); onClick(); }}
      className="w-14 h-14 rounded-2xl bg-white/10 active:bg-white/20 border border-white/20 flex flex-col items-center justify-center text-white font-bold transition-colors touch-none"
    >
      <span className="text-lg leading-none">{label}</span>
      <span className="text-[9px] text-white/40 mt-0.5">{sublabel}</span>
    </button>
  );
}
