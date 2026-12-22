import type { PromptResult } from "@/lib/dive-machine";
import { TIERS, moveShares } from "@/lib/scoring";
import type { Prompt } from "@/lib/types";
import styles from "./DiveGame.module.css";

export function formatShare(share: number): string {
  const pct = share * 100;
  return pct < 1 ? "<1%" : `${Math.round(pct)}%`;
}

type Props = {
  prompt: Prompt;
  result: PromptResult;
  isLast: boolean;
  onNext: () => void;
};

export function AnswerFeedback({ prompt, result, isLast, onNext }: Props) {
  const shares = moveShares(prompt.accepted);
  const ranked = [...prompt.accepted].sort((a, b) => shares[b.uci] - shares[a.uci]);

  const title = result.correct
    ? "Correct!"
    : result.uci === null
      ? "Time's up"
      : "Not a correct move";

  return (
    <section className={styles.feedback} aria-label="Prompt result" data-correct={result.correct}>
      <div className={styles.feedbackHead}>
        <h3 className={styles.feedbackTitle}>{title}</h3>
        <span className={styles.points}>+{result.score}</span>
      </div>

      {result.correct && result.share !== null && (
        <p className={styles.feedbackDetail}>
          <span className={styles.tier} data-tier={result.tier}>
            {TIERS[result.tier].label}
          </span>{" "}
          · {formatShare(result.share)} of players found this move
        </p>
      )}
      {!result.correct && result.san && (
        <p className={styles.feedbackDetail}>You played {result.san}.</p>
      )}

      <ul className={styles.answers} aria-label="Correct moves">
        {ranked.map((m) => (
          <li key={m.uci} data-yours={m.uci === result.uci ? "" : undefined}>
            <span className={styles.answerSan}>{m.san}</span>
            <span className={styles.answerShare}>{formatShare(shares[m.uci])}</span>
            {m.uci === result.uci && <span className={styles.yoursTag}>you</span>}
          </li>
        ))}
      </ul>

      <button type="button" className={styles.primary} onClick={onNext}>
        {isLast ? "See results" : "Next position"}
      </button>
    </section>
  );
}
