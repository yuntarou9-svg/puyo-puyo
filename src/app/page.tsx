"use client";
import { GameBoard } from "@/components/GameBoard";
import { NextPiece } from "@/components/NextPiece";
import { ScorePanel } from "@/components/ScorePanel";
import { Controls } from "@/components/Controls";
import { useGameState } from "@/game/useGameState";

export default function Home() {
  const { state, startGame, moveLeft, moveRight, rotate, softDrop } = useGameState();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950 flex items-center justify-center p-4">
      {/* Ambient blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
      </div>

      <div className="relative flex items-start gap-4">
        {/* Left panel */}
        <div className="flex flex-col gap-4 w-28">
          <ScorePanel
            score={state.score}
            level={state.level}
            maxChain={state.maxChain}
            chains={state.chains}
          />
        </div>

        {/* Main board */}
        <div className="relative flex flex-col items-center" style={{ width: 200 }}>
          <h1 className="text-white/80 font-bold tracking-[0.2em] text-sm uppercase mb-3">
            ぷよぷよ
          </h1>
          <GameBoard
            board={state.board}
            currentPiece={state.currentPiece}
            poppingCells={state.poppingCells}
          />

          {/* Overlay: idle / gameover */}
          {(state.status === "idle" || state.status === "gameover") && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm rounded-2xl">
              {state.status === "gameover" && (
                <>
                  <p className="text-white text-xl font-bold mb-1">Game Over</p>
                  <p className="text-white/60 text-sm mb-4">Score: {state.score.toLocaleString()}</p>
                </>
              )}
              <button
                onClick={startGame}
                className="px-6 py-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full text-white font-bold text-sm shadow-lg hover:brightness-110 active:scale-95 transition-all"
              >
                {state.status === "idle" ? "Start" : "Play Again"}
              </button>
              <p className="text-white/30 text-xs mt-3">or press Enter / Space</p>
            </div>
          )}

          <Controls
            onLeft={moveLeft}
            onRight={moveRight}
            onRotateCW={() => rotate(true)}
            onRotateCCW={() => rotate(false)}
            onDown={softDrop}
          />
        </div>

        {/* Right panel */}
        <div className="flex flex-col gap-4 w-20 pt-7">
          <NextPiece colors={state.nextColors} />
          <div className="text-white/30 text-[10px] text-center leading-relaxed mt-4">
            <p>←→ Move</p>
            <p>↑/X Rotate</p>
            <p>Z CCW</p>
            <p>↓ Drop</p>
            <p>Esc Quit</p>
          </div>
        </div>
      </div>
    </div>
  );
}
