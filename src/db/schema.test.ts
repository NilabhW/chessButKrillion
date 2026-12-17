// @vitest-environment node
import { describe, expect, it } from "vitest";
import { getTableConfig, type PgTable } from "drizzle-orm/pg-core";
import * as schema from "./schema";

function columns(table: PgTable) {
  return getTableConfig(table).columns.map((c) => c.name).sort();
}

function uniqueColumnSets(table: PgTable) {
  const config = getTableConfig(table);
  const fromConstraints = config.uniqueConstraints.map((u) =>
    u.columns.map((c) => c.name).sort(),
  );
  const fromIndexes = config.indexes
    .filter((i) => i.config.unique)
    .map((i) =>
      i.config.columns.map((c) => ("name" in c ? (c.name as string) : "")).sort(),
    );
  const fromColumns = config.columns.filter((c) => c.isUnique).map((c) => [c.name]);
  return [...fromConstraints, ...fromIndexes, ...fromColumns];
}

function foreignTargets(table: PgTable) {
  return getTableConfig(table)
    .foreignKeys.map((fk) => getTableConfig(fk.reference().foreignTable).name)
    .sort();
}

describe("database schema", () => {
  it("names every table from the plan", () => {
    expect(getTableConfig(schema.dives).name).toBe("dives");
    expect(getTableConfig(schema.prompts).name).toBe("prompts");
    expect(getTableConfig(schema.players).name).toBe("players");
    expect(getTableConfig(schema.submissions).name).toBe("submissions");
    expect(getTableConfig(schema.moveCounts).name).toBe("move_counts");
    expect(getTableConfig(schema.playerStats).name).toBe("player_stats");
  });

  it("gives each dive a unique date and number", () => {
    expect(columns(schema.dives)).toEqual(["created_at", "date", "id", "number"]);
    const uniques = uniqueColumnSets(schema.dives);
    expect(uniques).toContainEqual(["date"]);
    expect(uniques).toContainEqual(["number"]);
  });

  it("stores prompts as position + task, one per slot in a dive", () => {
    expect(columns(schema.prompts)).toEqual(
      [
        "accepted",
        "best_line",
        "dive_id",
        "fen",
        "id",
        "idx",
        "task_text",
        "task_type",
        "time_limit_s",
      ].sort(),
    );
    expect(uniqueColumnSets(schema.prompts)).toContainEqual(["dive_id", "idx"]);
    expect(foreignTargets(schema.prompts)).toEqual(["dives"]);
  });

  it("allows only one submission per player per prompt", () => {
    expect(columns(schema.submissions)).toEqual(
      [
        "correct",
        "created_at",
        "id",
        "move_uci",
        "ms_taken",
        "player_id",
        "prompt_id",
        "score",
      ].sort(),
    );
    expect(uniqueColumnSets(schema.submissions)).toContainEqual([
      "player_id",
      "prompt_id",
    ]);
    expect(foreignTargets(schema.submissions)).toEqual(["players", "prompts"]);
  });

  it("keys move counts by prompt and move", () => {
    const config = getTableConfig(schema.moveCounts);
    expect(columns(schema.moveCounts)).toEqual(["count", "move_uci", "prompt_id"]);
    expect(config.primaryKeys).toHaveLength(1);
    expect(config.primaryKeys[0].columns.map((c) => c.name).sort()).toEqual([
      "move_uci",
      "prompt_id",
    ]);
  });

  it("keeps per-player stats keyed by player", () => {
    expect(columns(schema.playerStats)).toEqual(
      [
        "best_score",
        "current_streak",
        "history",
        "last_played_date",
        "max_streak",
        "played",
        "player_id",
      ].sort(),
    );
    expect(foreignTargets(schema.playerStats)).toEqual(["players"]);
  });

  it("uses a uuid primary key for anonymous players", () => {
    const id = getTableConfig(schema.players).columns.find((c) => c.name === "id")!;
    expect(id.primary).toBe(true);
    expect(id.columnType).toBe("PgUUID");
  });
});
