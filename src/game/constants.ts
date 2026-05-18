import type { PuyoColor } from "./types";

export const BOARD_ROWS = 12;
export const BOARD_COLS = 6;

export const COLORS: PuyoColor[] = ["red", "blue", "green", "yellow", "purple"];

export const COLOR_STYLES: Record<PuyoColor, string> = {
  red: "bg-red-500 shadow-red-400",
  blue: "bg-blue-500 shadow-blue-400",
  green: "bg-emerald-500 shadow-emerald-400",
  yellow: "bg-yellow-400 shadow-yellow-300",
  purple: "bg-purple-500 shadow-purple-400",
  empty: "",
};

export const COLOR_GLOW: Record<PuyoColor, string> = {
  red: "shadow-[0_0_12px_rgba(239,68,68,0.8)]",
  blue: "shadow-[0_0_12px_rgba(59,130,246,0.8)]",
  green: "shadow-[0_0_12px_rgba(16,185,129,0.8)]",
  yellow: "shadow-[0_0_12px_rgba(250,204,21,0.8)]",
  purple: "shadow-[0_0_12px_rgba(168,85,247,0.8)]",
  empty: "",
};

export const CHAIN_BONUS = [0, 8, 16, 32, 64, 96, 128, 160, 192, 224, 256];
export const COLOR_BONUS = [0, 3, 6, 12, 24];
export const GROUP_BONUS = [0, 0, 0, 0, 0, 2, 3, 4, 5, 6, 7, 10];

export const DROP_INTERVAL_BASE = 800;
export const DROP_INTERVAL_MIN = 150;
export const LEVEL_SPEED_FACTOR = 60;

export const SPAWN_COL = 2;
export const SPAWN_ROW = 0;
export const POP_MIN = 4;
