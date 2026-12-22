import type { ResolvedMove } from "./chess";
import { scoreAnswer, type AnswerResult } from "./scoring";
import type { Dive } from "./types";

export type PromptResult = AnswerResult & { msTaken: number; timedOut: boolean };

export type DiveState = {
  status: "intro" | "playing" | "answered" | "finished";
  /** Index of the current prompt. */
  index: number;
  results: PromptResult[];
  /** A move made on the board but not yet confirmed. */
  pending: ResolvedMove | null;
  promptStartedAt: number | null;
};

export type DiveAction =
  | { type: "start"; now: number }
  | { type: "propose"; move: ResolvedMove }
  | { type: "undo" }
  | { type: "confirm"; now: number }
  | { type: "timeout"; now: number }
  | { type: "next"; now: number }
  | { type: "restart" };

export const initialDiveState: DiveState = {
  status: "intro",
  index: 0,
  results: [],
  pending: null,
  promptStartedAt: null,
};

function answer(dive: Dive, state: DiveState, now: number, timedOut: boolean): DiveState {
  const prompt = dive.prompts[state.index];
  const move = state.pending;
  const result: PromptResult = {
    ...scoreAnswer(prompt.accepted, move?.uci ?? null, { san: move?.san }),
    msTaken: Math.max(0, now - (state.promptStartedAt ?? now)),
    timedOut,
  };
  return { ...state, status: "answered", results: [...state.results, result] };
}

/**
 * Client-side flow for one dive: intro → (playing → answered) × n → finished.
 * Actions that do not fit the current status return the same state object.
 */
export function reduceDive(dive: Dive, state: DiveState, action: DiveAction): DiveState {
  switch (action.type) {
    case "start":
      if (state.status !== "intro") return state;
      return { ...initialDiveState, status: "playing", promptStartedAt: action.now };

    case "propose":
      if (state.status !== "playing") return state;
      return { ...state, pending: action.move };

    case "undo":
      if (state.status !== "playing" || !state.pending) return state;
      return { ...state, pending: null };

    case "confirm":
      if (state.status !== "playing" || !state.pending) return state;
      return answer(dive, state, action.now, false);

    case "timeout":
      if (state.status !== "playing") return state;
      // A move on the board but not yet confirmed still counts.
      return answer(dive, state, action.now, true);

    case "next": {
      if (state.status !== "answered") return state;
      const index = state.index + 1;
      if (index >= dive.prompts.length) {
        return { ...state, status: "finished", pending: null, promptStartedAt: null };
      }
      return { ...state, status: "playing", index, pending: null, promptStartedAt: action.now };
    }

    case "restart":
      return initialDiveState;
  }
}
