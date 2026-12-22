import { describe, expect, it } from "vitest";
import { fixtureDive } from "@/test/fixtures";
import { sampleDive } from "@/data/sample-dive";
import { validateDive } from "./dive-validation";
import type { Dive, Prompt } from "./types";

function withPrompt(patch: Partial<Prompt>, index = 0): Dive {
  const prompts = fixtureDive.prompts.map((p, i) => (i === index ? { ...p, ...patch } : p));
  return { ...fixtureDive, prompts };
}

describe("validateDive", () => {
  it("accepts the hand-checked fixture dive", () => {
    expect(validateDive(fixtureDive, { expectedPrompts: 3 })).toEqual([]);
  });

  it("accepts the shipped sample dive with exactly 7 prompts", () => {
    expect(validateDive(sampleDive)).toEqual([]);
    expect(sampleDive.prompts).toHaveLength(7);
  });

  it("requires 7 prompts by default", () => {
    expect(validateDive(fixtureDive)).toContainEqual(expect.stringMatching(/7 prompts/));
  });

  it("requires prompt indexes 0..n-1 in order", () => {
    expect(validateDive(withPrompt({ idx: 5 }), { expectedPrompts: 3 })).toContainEqual(
      expect.stringMatching(/prompt 0: idx/),
    );
  });

  it("rejects an invalid FEN", () => {
    expect(validateDive(withPrompt({ fen: "nonsense" }), { expectedPrompts: 3 })).toContainEqual(
      expect.stringMatching(/prompt 0: invalid FEN/),
    );
  });

  it("rejects a position where the side not to move is already in check", () => {
    const errors = validateDive(withPrompt({ fen: "k7/8/1K6/8/8/6R1/8/7Q w - - 0 1" }), { expectedPrompts: 3 });
    expect(errors).toContainEqual(expect.stringMatching(/prompt 0: impossible position/));
  });

  it("rejects an illegal accepted move", () => {
    const accepted = [...fixtureDive.prompts[0].accepted, { uci: "a1a9", san: "Ra9", eval: 0, prior: 1 }];
    expect(validateDive(withPrompt({ accepted }), { expectedPrompts: 3 })).toContainEqual(
      expect.stringMatching(/prompt 0: a1a9 is not legal/),
    );
  });

  it("rejects a SAN that does not match the UCI move", () => {
    const accepted = fixtureDive.prompts[0].accepted.map((m) =>
      m.uci === "a1a8" ? { ...m, san: "Rb8#" } : m,
    );
    expect(validateDive(withPrompt({ accepted }), { expectedPrompts: 3 })).toContainEqual(
      expect.stringMatching(/prompt 0: a1a8 SAN should be Ra8#/),
    );
  });

  it("rejects duplicate accepted moves", () => {
    const first = fixtureDive.prompts[0].accepted[0];
    const accepted = [...fixtureDive.prompts[0].accepted, first];
    expect(validateDive(withPrompt({ accepted }), { expectedPrompts: 3 })).toContainEqual(
      expect.stringMatching(/prompt 0: duplicate accepted move a1a8/),
    );
  });

  it("requires positive priors", () => {
    const accepted = fixtureDive.prompts[0].accepted.map((m) => ({ ...m, prior: 0 }));
    expect(validateDive(withPrompt({ accepted }), { expectedPrompts: 3 })).toContainEqual(
      expect.stringMatching(/prompt 0: prior/),
    );
  });

  it("keeps the number of correct moves between 3 and 15", () => {
    const two = fixtureDive.prompts[0].accepted.slice(0, 2);
    expect(validateDive(withPrompt({ accepted: two, taskType: "winning-move" }), { expectedPrompts: 3 }))
      .toContainEqual(expect.stringMatching(/prompt 0: 2 accepted moves/));
  });

  it("requires the best line to start with an accepted move", () => {
    expect(validateDive(withPrompt({ bestLine: ["h2h3"] }), { expectedPrompts: 3 })).toContainEqual(
      expect.stringMatching(/prompt 0: best line/),
    );
  });

  it("requires the best line to be playable", () => {
    expect(validateDive(withPrompt({ bestLine: ["a1a8", "a1a2"] }), { expectedPrompts: 3 })).toContainEqual(
      expect.stringMatching(/prompt 0: best line/),
    );
  });

  it("checks mate-in-1 prompts list every mate and only mates", () => {
    const missing = fixtureDive.prompts[0].accepted.slice(0, 2);
    expect(validateDive(withPrompt({ accepted: missing }), { expectedPrompts: 3 })).toContainEqual(
      expect.stringMatching(/prompt 0: missing mate b1b8/),
    );

    const extra = [...fixtureDive.prompts[0].accepted, { uci: "d1d5", san: "Qd5", eval: 0, prior: 1 }];
    expect(validateDive(withPrompt({ accepted: extra }), { expectedPrompts: 3 })).toContainEqual(
      expect.stringMatching(/prompt 0: d1d5 is not mate/),
    );
  });

  it("checks quiet-winner prompts contain no captures or checks", () => {
    const dive = withPrompt({ taskType: "quiet-winner" });
    expect(validateDive(dive, { expectedPrompts: 3 })).toContainEqual(
      expect.stringMatching(/prompt 0: a1a8 is not quiet/),
    );
  });

  it("requires a positive time limit and task text", () => {
    const errors = validateDive(withPrompt({ timeLimitS: 0, taskText: " " }), { expectedPrompts: 3 });
    expect(errors).toContainEqual(expect.stringMatching(/prompt 0: time limit/));
    expect(errors).toContainEqual(expect.stringMatching(/prompt 0: task text/));
  });
});
