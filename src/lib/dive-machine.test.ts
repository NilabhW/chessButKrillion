import { describe, expect, it } from "vitest";
import { fixtureDive as dive } from "@/test/fixtures";
import { resolveMove } from "./chess";
import { initialDiveState, reduceDive, type DiveAction, type DiveState } from "./dive-machine";

const p0 = dive.prompts[0].fen;
const ra8 = resolveMove(p0, "a1", "a8")!;
const rb8 = resolveMove(p0, "b1", "b8")!;
const h3 = resolveMove(p0, "h2", "h3")!;

function run(actions: DiveAction[], from: DiveState = initialDiveState) {
  return actions.reduce((state, action) => reduceDive(dive, state, action), from);
}

describe("dive state machine", () => {
  it("starts on the intro screen", () => {
    expect(initialDiveState.status).toBe("intro");
    expect(initialDiveState.results).toEqual([]);
  });

  it("start begins the first prompt and its clock", () => {
    const s = run([{ type: "start", now: 1000 }]);
    expect(s.status).toBe("playing");
    expect(s.index).toBe(0);
    expect(s.promptStartedAt).toBe(1000);
    expect(s.pending).toBeNull();
  });

  it("propose holds a move until it is confirmed", () => {
    const s = run([{ type: "start", now: 0 }, { type: "propose", move: ra8 }]);
    expect(s.status).toBe("playing");
    expect(s.pending).toEqual(ra8);
    expect(s.results).toHaveLength(0);
  });

  it("undo clears the proposed move", () => {
    const s = run([
      { type: "start", now: 0 },
      { type: "propose", move: ra8 },
      { type: "undo" },
    ]);
    expect(s.pending).toBeNull();
    expect(s.status).toBe("playing");
  });

  it("confirm scores the move and records time taken", () => {
    const s = run([
      { type: "start", now: 1000 },
      { type: "propose", move: rb8 },
      { type: "confirm", now: 6500 },
    ]);
    expect(s.status).toBe("answered");
    expect(s.results).toHaveLength(1);
    expect(s.results[0]).toMatchObject({
      uci: "b1b8",
      san: "Rb8#",
      correct: true,
      score: 85,
      tier: "brilliant",
      msTaken: 5500,
    });
  });

  it("a wrong move scores zero", () => {
    const s = run([
      { type: "start", now: 0 },
      { type: "propose", move: h3 },
      { type: "confirm", now: 100 },
    ]);
    expect(s.results[0]).toMatchObject({ uci: "h2h3", san: "h3", correct: false, score: 0, tier: "miss" });
  });

  it("timeout with nothing proposed records a miss", () => {
    const s = run([
      { type: "start", now: 0 },
      { type: "timeout", now: 30000 },
    ]);
    expect(s.status).toBe("answered");
    expect(s.results[0]).toMatchObject({ uci: null, correct: false, score: 0, timedOut: true });
  });

  it("timeout submits a move that was proposed but not confirmed", () => {
    const s = run([
      { type: "start", now: 0 },
      { type: "propose", move: ra8 },
      { type: "timeout", now: 30000 },
    ]);
    expect(s.results[0]).toMatchObject({ uci: "a1a8", correct: true, timedOut: true });
  });

  it("next moves to the following prompt and restarts the clock", () => {
    const s = run([
      { type: "start", now: 0 },
      { type: "propose", move: ra8 },
      { type: "confirm", now: 10 },
      { type: "next", now: 5000 },
    ]);
    expect(s.status).toBe("playing");
    expect(s.index).toBe(1);
    expect(s.pending).toBeNull();
    expect(s.promptStartedAt).toBe(5000);
  });

  it("finishes after the last prompt", () => {
    let s = run([{ type: "start", now: 0 }]);
    for (let i = 0; i < dive.prompts.length; i++) {
      s = run([{ type: "timeout", now: 1 }, { type: "next", now: 2 }], s);
    }
    expect(s.status).toBe("finished");
    expect(s.results).toHaveLength(dive.prompts.length);
  });

  it("ignores actions that do not fit the current status", () => {
    const intro = run([{ type: "propose", move: ra8 }, { type: "confirm", now: 1 }, { type: "next", now: 1 }]);
    expect(intro).toEqual(initialDiveState);

    const playing = run([{ type: "start", now: 0 }]);
    expect(reduceDive(dive, playing, { type: "confirm", now: 1 })).toBe(playing);
    expect(reduceDive(dive, playing, { type: "next", now: 1 })).toBe(playing);

    const answered = run([{ type: "start", now: 0 }, { type: "timeout", now: 1 }]);
    expect(reduceDive(dive, answered, { type: "propose", move: ra8 })).toBe(answered);
    expect(reduceDive(dive, answered, { type: "timeout", now: 2 })).toBe(answered);
  });

  it("restart returns to the intro", () => {
    const s = run([{ type: "start", now: 0 }, { type: "timeout", now: 1 }, { type: "restart" }]);
    expect(s).toEqual(initialDiveState);
  });
});
