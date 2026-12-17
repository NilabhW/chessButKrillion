import {
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  serial,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

/** One correct move for a prompt, precomputed by the content pipeline. */
export type AcceptedMove = {
  uci: string;
  san: string;
  /** Engine evaluation in centipawns from the mover's point of view. */
  eval: number;
  /** Pseudo-count used for rarity before real player data exists. */
  prior: number;
};

export type DiveHistoryEntry = { diveNumber: number; score: number };

export const dives = pgTable("dives", {
  id: serial("id").primaryKey(),
  date: date("date").notNull().unique(),
  number: integer("number").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const prompts = pgTable(
  "prompts",
  {
    id: serial("id").primaryKey(),
    diveId: integer("dive_id")
      .notNull()
      .references(() => dives.id, { onDelete: "cascade" }),
    /** Position in the dive, 0–6. */
    idx: smallint("idx").notNull(),
    fen: text("fen").notNull(),
    taskType: text("task_type").notNull(),
    taskText: text("task_text").notNull(),
    timeLimitS: smallint("time_limit_s").notNull().default(30),
    accepted: jsonb("accepted").$type<AcceptedMove[]>().notNull(),
    /** Engine principal variation in UCI, shown after answering. */
    bestLine: text("best_line").array().notNull(),
  },
  (t) => [unique("prompts_dive_idx_unique").on(t.diveId, t.idx)],
);

export const players = pgTable("players", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const submissions = pgTable(
  "submissions",
  {
    id: serial("id").primaryKey(),
    playerId: uuid("player_id")
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    promptId: integer("prompt_id")
      .notNull()
      .references(() => prompts.id, { onDelete: "cascade" }),
    /** Null when the timer ran out. */
    moveUci: text("move_uci"),
    correct: boolean("correct").notNull(),
    score: smallint("score").notNull(),
    msTaken: integer("ms_taken").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique("submissions_player_prompt_unique").on(t.playerId, t.promptId)],
);

export const moveCounts = pgTable(
  "move_counts",
  {
    promptId: integer("prompt_id")
      .notNull()
      .references(() => prompts.id, { onDelete: "cascade" }),
    moveUci: text("move_uci").notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.promptId, t.moveUci] })],
);

export const playerStats = pgTable("player_stats", {
  playerId: uuid("player_id")
    .primaryKey()
    .references(() => players.id, { onDelete: "cascade" }),
  currentStreak: integer("current_streak").notNull().default(0),
  maxStreak: integer("max_streak").notNull().default(0),
  played: integer("played").notNull().default(0),
  bestScore: integer("best_score").notNull().default(0),
  lastPlayedDate: date("last_played_date"),
  history: jsonb("history").$type<DiveHistoryEntry[]>().notNull().default([]),
});
