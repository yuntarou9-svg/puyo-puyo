# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server at http://localhost:3000
npm run build    # Production build (Turbopack)
npm run lint     # ESLint check
```

## Architecture

**Next.js 16 App Router** with TypeScript and Tailwind CSS v4.

```
src/
  app/
    layout.tsx        # Root layout (system fonts, global CSS)
    page.tsx          # Entry point — renders the game UI, wires up useGameState
    globals.css       # Tailwind v4 import + CSS variables
  components/
    GameBoard.tsx     # Renders the 6×12 grid, overlays currentPiece on top of board
    PuyoCell.tsx      # Single puyo cell with gloss highlight and pop animation
    NextPiece.tsx     # Preview of the next falling pair
    ScorePanel.tsx    # Score / level / chain display
    Controls.tsx      # On-screen touch buttons
  game/
    types.ts          # Shared types: PuyoColor, Cell, Piece, GameState
    constants.ts      # Board dimensions, color→CSS map, scoring tables, speeds
    gameLogic.ts      # Pure functions: createEmptyBoard, movePiece, rotatePiece,
                      #   placePiece, applyGravity, findPops, isSpawnBlocked
    useGameState.ts   # Single React hook owning all game state + game loop
```

## Game Logic Design

All board mutation lives in `gameLogic.ts` as **pure functions** (take board, return new board). The React hook `useGameState` calls these and drives the game loop via `setInterval`.

**Chain resolution flow:** after a piece lands → `placePiece` → `resolveChains` loop:
1. `applyGravity` (columns compact downward)
2. `findPops` (flood-fill groups ≥ 4 same color)
3. If pops found: show popping animation (400 ms), then loop with `chainCount++`
4. If no pops: spawn next piece

**Scoring:** `pops × 10 × max(1, chainBonus + colorBonus + groupBonus)` per chain link, using lookup tables in `constants.ts`.

**Rotation:** satellite orbits pivot; wall-kick tries ±1 column before refusing.

## Tailwind v4 Notes

Uses `@import "tailwindcss"` in `globals.css` (not v3 directives). Theme tokens go in `@theme inline {}`. Google Fonts are disabled (network unavailable); fonts use the system font stack.
