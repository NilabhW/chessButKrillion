import styles from "./DiveGame.module.css";

type Props = {
  index: number;
  total: number;
  taskText: string;
  remainingMs: number;
  limitMs: number;
};

export function PromptHeader({ index, total, taskText, remainingMs, limitMs }: Props) {
  const seconds = Math.ceil(remainingMs / 1000);
  const fraction = limitMs > 0 ? remainingMs / limitMs : 0;

  return (
    <header className={styles.promptHeader}>
      <div className={styles.promptMeta}>
        <span className={styles.counter}>
          {index + 1} / {total}
        </span>
        <span className={styles.seconds} aria-hidden="true">
          {seconds}s
        </span>
      </div>
      <p className={styles.task}>{taskText}</p>
      <div
        className={styles.timer}
        role="progressbar"
        aria-label="Time left"
        aria-valuemin={0}
        aria-valuemax={Math.round(limitMs / 1000)}
        aria-valuenow={seconds}
        aria-valuetext={`${seconds} seconds left`}
      >
        <div
          className={styles.timerFill}
          data-low={fraction <= 0.25 ? "" : undefined}
          style={{ width: `${Math.max(0, Math.min(1, fraction)) * 100}%` }}
        />
      </div>
    </header>
  );
}
