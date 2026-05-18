import type { Board, Cell, Piece, PuyoColor } from "./types";
import {
  BOARD_COLS,
  BOARD_ROWS,
  CHAIN_BONUS,
  COLOR_BONUS,
  COLORS,
  GROUP_BONUS,
  POP_MIN,
  SPAWN_COL,
  SPAWN_ROW,
} from "./constants";

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_ROWS }, () =>
    Array.from({ length: BOARD_COLS }, (): Cell => ({ color: "empty" }))
  );
}

export function randomColor(): PuyoColor {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
}

export function createPiece(pivotColor: PuyoColor, satelliteColor: PuyoColor): Piece {
  return {
    pivot: { row: SPAWN_ROW, col: SPAWN_COL },
    satellite: { row: SPAWN_ROW - 1, col: SPAWN_COL },
    pivotColor,
    satelliteColor,
  };
}

export function isValidPosition(board: Board, row: number, col: number): boolean {
  return row >= 0 && row < BOARD_ROWS && col >= 0 && col < BOARD_COLS && board[row][col].color === "empty";
}

export function canPlace(board: Board, piece: Piece): boolean {
  return (
    isValidPosition(board, piece.pivot.row, piece.pivot.col) &&
    (piece.satellite.row < 0 || isValidPosition(board, piece.satellite.row, piece.satellite.col))
  );
}

export function movePiece(piece: Piece, dRow: number, dCol: number): Piece {
  return {
    ...piece,
    pivot: { row: piece.pivot.row + dRow, col: piece.pivot.col + dCol },
    satellite: { row: piece.satellite.row + dRow, col: piece.satellite.col + dCol },
  };
}

export function rotatePiece(piece: Piece, clockwise: boolean): Piece {
  const dr = piece.satellite.row - piece.pivot.row;
  const dc = piece.satellite.col - piece.pivot.col;
  const [newDr, newDc] = clockwise ? [dc, -dr] : [-dc, dr];
  return {
    ...piece,
    satellite: {
      row: piece.pivot.row + newDr,
      col: piece.pivot.col + newDc,
    },
  };
}

export function placePiece(board: Board, piece: Piece): Board {
  const next = board.map((row) => row.map((cell) => ({ ...cell })));
  if (piece.pivot.row >= 0 && piece.pivot.row < BOARD_ROWS) {
    next[piece.pivot.row][piece.pivot.col] = { color: piece.pivotColor };
  }
  if (piece.satellite.row >= 0 && piece.satellite.row < BOARD_ROWS) {
    next[piece.satellite.row][piece.satellite.col] = { color: piece.satelliteColor };
  }
  return next;
}

export function applyGravity(board: Board): Board {
  const next = board.map((row) => row.map((cell) => ({ ...cell })));
  for (let col = 0; col < BOARD_COLS; col++) {
    const stack: PuyoColor[] = [];
    for (let row = BOARD_ROWS - 1; row >= 0; row--) {
      if (next[row][col].color !== "empty") {
        stack.push(next[row][col].color);
        next[row][col] = { color: "empty" };
      }
    }
    let writeRow = BOARD_ROWS - 1;
    for (const color of stack) {
      next[writeRow][col] = { color };
      writeRow--;
    }
  }
  return next;
}

function floodFill(board: Board, row: number, col: number, color: PuyoColor, visited: boolean[][]): { row: number; col: number }[] {
  if (
    row < 0 || row >= BOARD_ROWS ||
    col < 0 || col >= BOARD_COLS ||
    visited[row][col] ||
    board[row][col].color !== color
  ) return [];
  visited[row][col] = true;
  const group = [{ row, col }];
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    group.push(...floodFill(board, row + dr, col + dc, color, visited));
  }
  return group;
}

export interface ClearResult {
  board: Board;
  poppingCells: { row: number; col: number }[];
  scoreGain: number;
  colorsCleared: number;
}

export function findPops(board: Board, chainCount: number): ClearResult {
  const visited = Array.from({ length: BOARD_ROWS }, () => Array(BOARD_COLS).fill(false));
  const groups: { cells: { row: number; col: number }[]; color: PuyoColor }[] = [];

  for (let row = 0; row < BOARD_ROWS; row++) {
    for (let col = 0; col < BOARD_COLS; col++) {
      const color = board[row][col].color;
      if (color !== "empty" && !visited[row][col]) {
        const group = floodFill(board, row, col, color, visited);
        if (group.length >= POP_MIN) groups.push({ cells: group, color });
      }
    }
  }

  if (groups.length === 0) return { board, poppingCells: [], scoreGain: 0, colorsCleared: 0 };

  const poppingCells = groups.flatMap((g) => g.cells);
  const colorCount = new Set(groups.map((g) => g.color)).size;
  const chainBonus = CHAIN_BONUS[Math.min(chainCount, CHAIN_BONUS.length - 1)];
  const colorBonus = COLOR_BONUS[Math.min(colorCount - 1, COLOR_BONUS.length - 1)];
  const groupBonus = groups.reduce((sum, g) => sum + GROUP_BONUS[Math.min(g.cells.length, GROUP_BONUS.length - 1)], 0);
  const multiplier = Math.max(1, chainBonus + colorBonus + groupBonus);
  const scoreGain = poppingCells.length * 10 * multiplier;

  const next = board.map((row) => row.map((cell) => ({ ...cell })));
  for (const { row, col } of poppingCells) {
    next[row][col] = { color: "empty" };
  }

  return { board: next, poppingCells, scoreGain, colorsCleared: colorCount };
}

export function isSpawnBlocked(board: Board): boolean {
  const pivotBlocked = board[SPAWN_ROW][SPAWN_COL].color !== "empty";
  const satelliteRow = SPAWN_ROW - 1;
  const satelliteBlocked = satelliteRow >= 0 ? board[satelliteRow][SPAWN_COL].color !== "empty" : false;
  return pivotBlocked || satelliteBlocked;
}
