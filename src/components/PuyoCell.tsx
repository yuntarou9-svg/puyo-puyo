"use client";
import type { PuyoColor } from "@/game/types";
import { COLOR_STYLES } from "@/game/constants";

interface Props {
  color: PuyoColor;
  popping?: boolean;
  isCurrentPiece?: boolean;
  isPivot?: boolean;
}

export function PuyoCell({ color, popping, isCurrentPiece, isPivot }: Props) {
  if (color === "empty") {
    return <div className="w-full h-full rounded-sm bg-white/5" />;
  }

  return (
    <div
      className={[
        "w-full h-full rounded-full relative transition-all duration-100",
        COLOR_STYLES[color],
        "shadow-lg",
        isCurrentPiece ? "brightness-125 scale-95" : "",
        popping ? "animate-ping scale-110" : "",
      ].join(" ")}
    >
      {/* Highlight gloss */}
      <div className="absolute inset-[15%] top-[8%] rounded-full bg-white/40 blur-[2px]" />
      {/* Pivot indicator */}
      {isPivot && isCurrentPiece && (
        <div className="absolute inset-0 rounded-full border-2 border-white/60" />
      )}
    </div>
  );
}
