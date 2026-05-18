export type PuyoColor = "red" | "blue" | "green" | "yellow" | "purple" | "empty";

export interface Cell {
  color: PuyoColor;
  popping?: boolean;
}

export type Board = Cell[][];

export interface Piece {
  pivot: { row: number; col: number };
  satellite: { row: number; col: number };
  pivotColor: PuyoColor;
  satelliteColor: PuyoColor;
}

export type Rotation = 0 | 1 | 2 | 3;

export interface GameState {
  board: Board;
  currentPiece: Piece | null;
  nextColors: [PuyoColor, PuyoColor];
  score: number;
  level: number;
  chains: number;
  maxChain: number;
  status: "idle" | "playing" | "clearing" | "gameover";
  poppingCells: { row: number; col: number }[];
}
