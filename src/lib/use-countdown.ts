"use client";

import { useEffect, useRef, useState } from "react";

const TICK_MS = 100;

type Options = {
  durationMs: number;
  /** When false the clock freezes and never expires. */
  running: boolean;
  /** Changing this restarts the countdown from the full duration. */
  resetKey: string | number;
  onExpire: () => void;
};

/** Returns the milliseconds left. Calls `onExpire` once when it reaches 0. */
export function useCountdown({ durationMs, running, resetKey, onExpire }: Options): number {
  const [remaining, setRemaining] = useState(durationMs);
  const [lastKey, setLastKey] = useState(resetKey);
  const onExpireRef = useRef(onExpire);
  const remainingRef = useRef(durationMs);

  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  // Reset during render when the key changes, so the new prompt never
  // shows the previous prompt's remaining time.
  if (resetKey !== lastKey) {
    setLastKey(resetKey);
    setRemaining(durationMs);
  }

  useEffect(() => {
    remainingRef.current = durationMs;
  }, [resetKey, durationMs]);

  useEffect(() => {
    if (!running) return;
    const startedAt = Date.now();
    const startRemaining = remainingRef.current;
    if (startRemaining <= 0) return;

    const id = setInterval(() => {
      const left = Math.max(0, startRemaining - (Date.now() - startedAt));
      remainingRef.current = left;
      setRemaining(left);
      if (left === 0) {
        clearInterval(id);
        onExpireRef.current();
      }
    }, TICK_MS);
    return () => clearInterval(id);
  }, [running, resetKey]);

  return remaining;
}
