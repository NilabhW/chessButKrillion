"use client";

import { useReducer } from "react";
import { Board } from "./Board";
import { IntroScreen } from "./IntroScreen";
import { PromptHeader } from "./PromptHeader";
import { AnswerFeedback } from "./AnswerFeedback";
import { ResultsScreen } from "./ResultsScreen";
import { sideToMove } from "@/lib/chess";
import { initialDiveState, reduceDive, type DiveAction, type DiveState } from "@/lib/dive-machine";
import { useCountdown } from "@/lib/use-countdown";
import type { Dive } from "@/lib/types";
import styles from "./DiveGame.module.css";

/**
 * Runs one Daily Dive entirely on the client (phase 2 prototype). Rarity
 * comes from the prompts' priors until the server keeps real counts.
 */
export function DiveGame({ dive }: { dive: Dive }) {
  const [state, dispatch] = useReducer(
    (s: DiveState, a: DiveAction) => reduceDive(dive, s, a),
    initialDiveState,
  );
  const prompt = dive.prompts[state.index];
  const playing = state.status === "playing";

  const remainingMs = useCountdown({
    durationMs: prompt.timeLimitS * 1000,
    running: playing,
    resetKey: state.promptStartedAt ?? "idle",
    onExpire: () => dispatch({ type: "timeout", now: Date.now() }),
  });

  if (state.status === "intro") {
    return <IntroScreen dive={dive} onStart={() => dispatch({ type: "start", now: Date.now() })} />;
  }

  if (state.status === "finished") {
    return (
      <ResultsScreen dive={dive} results={state.results} onPlayAgain={() => dispatch({ type: "restart" })} />
    );
  }

  const pending = state.pending;
  const result = state.status === "answered" ? state.results[state.index] : null;
  const isLast = state.index === dive.prompts.length - 1;

  return (
    <section className={styles.game} aria-label={`Position ${state.index + 1}`}>
      <PromptHeader
        index={state.index}
        total={dive.prompts.length}
        taskText={prompt.taskText}
        remainingMs={remainingMs}
        limitMs={prompt.timeLimitS * 1000}
      />

      <div className={styles.board}>
        <Board
          fen={pending?.fenAfter ?? prompt.fen}
          orientation={sideToMove(prompt.fen)}
          interactive={playing && !pending}
          lastMove={pending ? { from: pending.from, to: pending.to } : null}
          onMove={(move) => dispatch({ type: "propose", move })}
        />
      </div>

      {playing && pending && (
        <div className={styles.confirm}>
          <p className={styles.yourMove}>Your move: {pending.san}</p>
          <div className={styles.actions}>
            <button type="button" className={styles.secondary} onClick={() => dispatch({ type: "undo" })}>
              Undo
            </button>
            <button
              type="button"
              className={styles.primary}
              onClick={() => dispatch({ type: "confirm", now: Date.now() })}
            >
              Confirm
            </button>
          </div>
        </div>
      )}

      {result && (
        <AnswerFeedback
          prompt={prompt}
          result={result}
          isLast={isLast}
          onNext={() => dispatch({ type: "next", now: Date.now() })}
        />
      )}
    </section>
  );
}
