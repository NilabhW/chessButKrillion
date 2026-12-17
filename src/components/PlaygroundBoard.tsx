"use client";

import { useState } from "react";
import { Board } from "./Board";
import { START_FEN, sideToMove, type ResolvedMove } from "@/lib/chess";
import styles from "./PlaygroundBoard.module.css";

/**
 * Phase 1 sandbox: play both sides from the starting position. Replaced by
 * the Daily Dive flow in phase 2.
 */
export function PlaygroundBoard() {
  const [fen, setFen] = useState(START_FEN);
  const [lastMove, setLastMove] = useState<ResolvedMove | null>(null);

  function handleMove(move: ResolvedMove) {
    setFen(move.fenAfter);
    setLastMove(move);
  }

  function reset() {
    setFen(START_FEN);
    setLastMove(null);
  }

  const turn = sideToMove(fen);

  return (
    <section className={styles.playground} aria-label="Playground board">
      <div className={styles.board}>
        <Board fen={fen} orientation="white" lastMove={lastMove} onMove={handleMove} />
      </div>
      <div className={styles.bar}>
        <p className={styles.status} aria-live="polite">
          {turn === "white" ? "White" : "Black"} to move
          {lastMove ? ` · last: ${lastMove.san}` : ""}
        </p>
        <button type="button" className={styles.button} onClick={reset}>
          Reset
        </button>
      </div>
    </section>
  );
}
