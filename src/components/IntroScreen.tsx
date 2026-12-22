import type { Dive } from "@/lib/types";
import styles from "./DiveGame.module.css";

export function IntroScreen({ dive, onStart }: { dive: Dive; onStart: () => void }) {
  return (
    <section className={styles.panel} aria-label="Dive intro">
      <h2 className={styles.panelTitle}>Daily Dive #{dive.number}</h2>
      <p>{dive.prompts.length} positions. One move each, against the clock.</p>
      <p>Every position has several correct moves. Rarer correct moves score more.</p>
      <button type="button" className={styles.primary} onClick={onStart}>
        Start dive
      </button>
    </section>
  );
}
