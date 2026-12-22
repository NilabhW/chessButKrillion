import { Chess } from "chess.js";
import { isLegalPosition } from "./chess";
import type { Dive, Prompt } from "./types";

export const MIN_ACCEPTED = 3;
export const MAX_ACCEPTED = 15;

function load(fen: string): Chess | null {
  try {
    return new Chess(fen);
  } catch {
    return null;
  }
}

function validatePrompt(prompt: Prompt, position: number): string[] {
  const errors: string[] = [];
  const err = (msg: string) => errors.push(`prompt ${position}: ${msg}`);

  if (prompt.idx !== position) err(`idx is ${prompt.idx}, expected ${position}`);
  if (!(prompt.timeLimitS > 0)) err("time limit must be positive");
  if (!prompt.taskText.trim()) err("task text is empty");

  const game = load(prompt.fen);
  if (!game) {
    err("invalid FEN");
    return errors;
  }
  if (!isLegalPosition(prompt.fen)) {
    err("impossible position: the side not to move is in check");
    return errors;
  }

  const legal = new Map(game.moves({ verbose: true }).map((m) => [m.lan, m]));
  const count = prompt.accepted.length;
  if (count < MIN_ACCEPTED || count > MAX_ACCEPTED) {
    err(`${count} accepted moves; expected ${MIN_ACCEPTED}–${MAX_ACCEPTED}`);
  }

  const seen = new Set<string>();
  for (const move of prompt.accepted) {
    if (seen.has(move.uci)) err(`duplicate accepted move ${move.uci}`);
    seen.add(move.uci);

    if (!(move.prior > 0)) err(`prior for ${move.uci} must be positive`);

    const legalMove = legal.get(move.uci);
    if (!legalMove) {
      err(`${move.uci} is not legal`);
      continue;
    }
    if (legalMove.san !== move.san) err(`${move.uci} SAN should be ${legalMove.san}, not ${move.san}`);

    if (prompt.taskType === "mate-in-1" && !legalMove.san.endsWith("#")) {
      err(`${move.uci} is not mate`);
    }
    if (prompt.taskType === "quiet-winner" && (legalMove.isCapture() || /[+#]/.test(legalMove.san))) {
      err(`${move.uci} is not quiet (capture or check)`);
    }
  }

  if (prompt.taskType === "mate-in-1") {
    for (const [uci, m] of legal) {
      if (m.san.endsWith("#") && !seen.has(uci)) err(`missing mate ${uci}`);
    }
  }

  if (!seen.has(prompt.bestLine[0] ?? "")) {
    err("best line must start with an accepted move");
  } else {
    const line = load(prompt.fen)!;
    for (const uci of prompt.bestLine) {
      try {
        line.move(uci);
      } catch {
        err(`best line has an illegal move ${uci}`);
        break;
      }
    }
  }

  return errors;
}

/**
 * Checks hand-authored or generated dive data. Returns a list of problems;
 * an empty list means the dive is valid.
 */
export function validateDive(dive: Dive, options: { expectedPrompts?: number } = {}): string[] {
  const expected = options.expectedPrompts ?? 7;
  const errors: string[] = [];
  if (dive.prompts.length !== expected) {
    errors.push(`dive has ${dive.prompts.length} prompts; expected ${expected} prompts`);
  }
  dive.prompts.forEach((prompt, i) => errors.push(...validatePrompt(prompt, i)));
  return errors;
}
