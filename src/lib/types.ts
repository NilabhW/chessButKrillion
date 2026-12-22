/** Shared domain types for dives, used by the client, server and scripts. */

/** One correct move for a prompt, precomputed by the content pipeline. */
export type AcceptedMove = {
  uci: string;
  san: string;
  /** Engine evaluation in centipawns from the mover's point of view. */
  eval: number;
  /** Pseudo-count used for rarity before real player data exists. */
  prior: number;
};

export const TASK_TYPES = [
  "winning-move",
  "hold",
  "quiet-winner",
  "mate-in-1",
  "forced-mate",
  "piece-winning",
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export type Prompt = {
  /** Position in the dive, 0–6. */
  idx: number;
  fen: string;
  taskType: TaskType;
  taskText: string;
  timeLimitS: number;
  accepted: AcceptedMove[];
  /** Engine principal variation in UCI, shown after answering. */
  bestLine: string[];
};

export type Dive = {
  number: number;
  /** ISO date (UTC) the dive is played on. */
  date: string;
  prompts: Prompt[];
};

export type DiveHistoryEntry = { diveNumber: number; score: number };
