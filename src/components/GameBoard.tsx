"use client";
import { BOARD_COLS, BOARD_ROWS } from "@/game/constants";
import type { Board, Piece } from "@/game/types";
import { PuyoCell } from "./PuyoCell";

interface Props {
  board: Board;
  currentPiece: Piece | null;
  poppingCells: { row: number; col: number }[];
}

export function GameBoard({ board, currentPiece, poppingCells }: Props) {
  const poppingSet = new Set(poppingCells.map((c) => `${c.row},${c.col}`));

  const overlay: Record<string, { color: string; isPivot: boolean }> = {};
  if (currentPiece) {
    if (currentPiece.pivot.row >= 0)
      overlay[`${currentPiece.pivot.row},${currentPiece.pivot.col}`] = {
        color: currentPiece.pivotColor,
        isPivot: true,
      };
    if (currentPiece.satellite.row >= 0)
      overlay[`${currentPiece.satellite.row},${currentPiece.satellite.col}`] = {
        color: currentPiece.satelliteColor,
        isPivot: false,
      };
  }

  return (
    <div
      className="grid gap-1 p-2 bg-black/40 backdrop-blur rounded-2xl border border-white/10"
      style={{
        gridTemplateColumns: `repeat(${BOARD_COLS}, 1fr)`,
        gridTemplateRows: `repeat(${BOARD_ROWS}, 1fr)`,
        width: "100%",
        aspectRatio: `${BOARD_COLS} / ${BOARD_ROWS}`,
      }}
    >
      {Array.from({ length: BOARD_ROWS }, (_, row) =>
        Array.from({ length: BOARD_COLS }, (_, col) => {
          const key = `${row},${col}`;
          const cell = board[row][col];
          const piece = overlay[key];
          const color = piece ? piece.color : cell.color;
          const isPopping = poppingSet.has(key);

          return (
            <div key={key} className="p-[2px]">
              <PuyoCell
                color={color as import("@/game/types").PuyoColor}
                popping={isPopping}
                isCurrentPiece={!!piece}
                isPivot={piece?.isPivot}
              />
            </div>
          );
        })
      )}
    </div>
  );
}
