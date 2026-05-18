"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  applyGravity,
  canPlace,
  createEmptyBoard,
  createPiece,
  findPops,
  isSpawnBlocked,
  movePiece,
  placePiece,
  randomColor,
  rotatePiece,
} from "./gameLogic";
import type { GameState, PuyoColor } from "./types";
import { DROP_INTERVAL_BASE, DROP_INTERVAL_MIN, LEVEL_SPEED_FACTOR } from "./constants";

function makeInitialState(): GameState {
  const nc: [PuyoColor, PuyoColor] = [randomColor(), randomColor()];
  return {
    board: createEmptyBoard(),
    currentPiece: null,
    nextColors: nc,
    score: 0,
    level: 1,
    chains: 0,
    maxChain: 0,
    status: "idle",
    poppingCells: [],
  };
}

export function useGameState() {
  const [state, setState] = useState<GameState>(makeInitialState);
  const stateRef = useRef(state);
  stateRef.current = state;

  const spawnPiece = useCallback(() => {
    setState((s) => {
      const [pc, sc] = s.nextColors;
      const piece = createPiece(pc, sc);
      if (isSpawnBlocked(s.board)) {
        return { ...s, status: "gameover" };
      }
      return {
        ...s,
        currentPiece: piece,
        nextColors: [randomColor(), randomColor()],
        status: "playing",
      };
    });
  }, []);

  const startGame = useCallback(() => {
    const nc: [PuyoColor, PuyoColor] = [randomColor(), randomColor()];
    setState({
      board: createEmptyBoard(),
      currentPiece: null,
      nextColors: nc,
      score: 0,
      level: 1,
      chains: 0,
      maxChain: 0,
      status: "playing",
      poppingCells: [],
    });
    const piece = createPiece(nc[0], nc[1]);
    const nc2: [PuyoColor, PuyoColor] = [randomColor(), randomColor()];
    setState((s) => ({ ...s, currentPiece: piece, nextColors: nc2 }));
  }, []);

  // Chain resolution loop
  const resolveChains = useCallback((board: ReturnType<typeof createEmptyBoard>, chainCount: number, baseScore: number) => {
    const after = applyGravity(board);
    const { board: cleared, poppingCells, scoreGain } = findPops(after, chainCount);

    if (poppingCells.length === 0) {
      // No more pops — spawn next piece
      const level = Math.floor(baseScore / 1000) + 1;
      setState((s) => ({
        ...s,
        board: after,
        score: baseScore,
        level,
        chains: chainCount,
        maxChain: Math.max(s.maxChain, chainCount),
        poppingCells: [],
        status: "playing",
        currentPiece: null,
      }));
      setTimeout(() => {
        setState((s) => {
          if (s.status !== "playing" || s.currentPiece !== null) return s;
          const piece = createPiece(s.nextColors[0], s.nextColors[1]);
          if (isSpawnBlocked(s.board)) return { ...s, status: "gameover" };
          return { ...s, currentPiece: piece, nextColors: [randomColor(), randomColor()] };
        });
      }, 100);
      return;
    }

    // Show popping animation
    setState((s) => ({ ...s, board: after, poppingCells, status: "clearing" }));
    setTimeout(() => {
      resolveChains(cleared, chainCount + 1, baseScore + scoreGain);
    }, 400);
  }, []);

  const lockPiece = useCallback(() => {
    setState((s) => {
      if (!s.currentPiece || s.status !== "playing") return s;
      const landed = placePiece(s.board, s.currentPiece);
      return { ...s, board: landed, currentPiece: null, status: "clearing" };
    });
    // Give React one tick to apply the setState before reading stateRef
    setTimeout(() => {
      const s = stateRef.current;
      resolveChains(s.board, 0, s.score);
    }, 50);
  }, [resolveChains]);

  // Keyboard controls
  const moveLeft = useCallback(() => {
    setState((s) => {
      if (!s.currentPiece || s.status !== "playing") return s;
      const moved = movePiece(s.currentPiece, 0, -1);
      return canPlace(s.board, moved) ? { ...s, currentPiece: moved } : s;
    });
  }, []);

  const moveRight = useCallback(() => {
    setState((s) => {
      if (!s.currentPiece || s.status !== "playing") return s;
      const moved = movePiece(s.currentPiece, 0, 1);
      return canPlace(s.board, moved) ? { ...s, currentPiece: moved } : s;
    });
  }, []);

  const rotate = useCallback((clockwise: boolean) => {
    setState((s) => {
      if (!s.currentPiece || s.status !== "playing") return s;
      let rotated = rotatePiece(s.currentPiece, clockwise);
      // Wall kick: try shifting left/right if rotation is blocked
      if (!canPlace(s.board, rotated)) {
        const kickLeft = movePiece(rotated, 0, -1);
        const kickRight = movePiece(rotated, 0, 1);
        if (canPlace(s.board, kickLeft)) rotated = kickLeft;
        else if (canPlace(s.board, kickRight)) rotated = kickRight;
        else return s;
      }
      return { ...s, currentPiece: rotated };
    });
  }, []);

  const softDrop = useCallback(() => {
    setState((s) => {
      if (!s.currentPiece || s.status !== "playing") return s;
      const moved = movePiece(s.currentPiece, 1, 0);
      if (canPlace(s.board, moved)) return { ...s, currentPiece: moved, score: s.score + 1 };
      return s;
    });
    // Check if we should lock
    setTimeout(() => {
      const s = stateRef.current;
      if (!s.currentPiece || s.status !== "playing") return;
      const moved = movePiece(s.currentPiece, 1, 0);
      if (!canPlace(s.board, moved)) lockPiece();
    }, 0);
  }, [lockPiece]);

  // Gravity tick
  useEffect(() => {
    if (state.status !== "playing" || !state.currentPiece) return;
    const interval = Math.max(DROP_INTERVAL_MIN, DROP_INTERVAL_BASE - (state.level - 1) * LEVEL_SPEED_FACTOR);
    const id = setInterval(() => {
      const s = stateRef.current;
      if (!s.currentPiece || s.status !== "playing") return;
      const moved = movePiece(s.currentPiece, 1, 0);
      if (canPlace(s.board, moved)) {
        setState((prev) => ({ ...prev, currentPiece: moved }));
      } else {
        lockPiece();
      }
    }, interval);
    return () => clearInterval(id);
  }, [state.status, state.currentPiece, state.level, lockPiece]);

  // Keyboard handler
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (state.status === "idle" || state.status === "gameover") {
        if (e.key === "Enter" || e.key === " ") startGame();
        return;
      }
      switch (e.key) {
        case "ArrowLeft": e.preventDefault(); moveLeft(); break;
        case "ArrowRight": e.preventDefault(); moveRight(); break;
        case "ArrowDown": e.preventDefault(); softDrop(); break;
        case "ArrowUp":
        case "x": e.preventDefault(); rotate(true); break;
        case "z": e.preventDefault(); rotate(false); break;
        case "Escape": setState((s) => ({ ...s, status: "gameover" })); break;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [state.status, startGame, moveLeft, moveRight, softDrop, rotate]);

  return { state, startGame, moveLeft, moveRight, rotate, softDrop };
}
