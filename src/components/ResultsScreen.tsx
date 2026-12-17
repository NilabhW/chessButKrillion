import type { PromptResult } from "@/lib/dive-machine";
import { TIERS, totalScore } from "@/lib/scoring";
import type { Dive } from "@/lib/types";
import styles from "./DiveGame.module.css";

type Props = {
  dive: Dive;
  results: PromptResult[];
  onPlayAgain: () => void;
};

export function ResultsScreen({ dive, results, onPlayAgain }: Props) {
  const total = totalScore(results);
  const max = dive.prompts.length * 100;

  return (
    <section className={styles.panel} aria-label="Dive results">
      <h2 className={styles.panelTitle}>Daily Dive #{dive.number}</h2>
      <p className={styles.total}>
        <span className={styles.totalValue}>{total}</span>
        <span className={styles.totalMax}>of {max}</span>
      </p>

      <table className={styles.results}>
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Your move</th>
            <th scope="col">Tier</th>
            <th scope="col">Score</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => (
            <tr key={i} data-tier={r.tier}>
              <td>{i + 1}</td>
              <td>{r.san ?? "—"}</td>
              <td>{TIERS[r.tier].label}</td>
              <td>{r.score}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <button type="button" className={styles.primary} onClick={onPlayAgain}>
        Play again
      </button>
    </section>
  );
}
