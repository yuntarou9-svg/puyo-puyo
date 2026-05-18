"use client";
import { COLOR_STYLES } from "@/game/constants";
import type { PuyoColor } from "@/game/types";

interface Props {
  colors: [PuyoColor, PuyoColor];
}

function MiniPuyo({ color }: { color: PuyoColor }) {
  return (
    <div className={`w-8 h-8 rounded-full shadow-lg relative ${COLOR_STYLES[color]}`}>
      <div className="absolute inset-[15%] top-[8%] rounded-full bg-white/40 blur-[1px]" />
    </div>
  );
}

export function NextPiece({ colors }: Props) {
  return (
    <div className="flex flex-col items-center gap-1">
      <p className="text-xs text-white/50 uppercase tracking-widest mb-1">Next</p>
      <div className="flex flex-col items-center gap-1 bg-black/30 rounded-xl p-3 border border-white/10">
        <MiniPuyo color={colors[1]} />
        <MiniPuyo color={colors[0]} />
      </div>
    </div>
  );
}
