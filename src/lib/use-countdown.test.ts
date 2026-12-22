import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useCountdown } from "./use-countdown";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useCountdown", () => {
  it("counts down while running", () => {
    const { result } = renderHook(() =>
      useCountdown({ durationMs: 10_000, running: true, resetKey: "a", onExpire: () => {} }),
    );
    expect(result.current).toBe(10_000);
    act(() => vi.advanceTimersByTime(3_000));
    expect(result.current).toBeGreaterThanOrEqual(6_900);
    expect(result.current).toBeLessThanOrEqual(7_000);
  });

  it("calls onExpire exactly once when time runs out", () => {
    const onExpire = vi.fn();
    const { result } = renderHook(() =>
      useCountdown({ durationMs: 2_000, running: true, resetKey: "a", onExpire }),
    );
    act(() => vi.advanceTimersByTime(5_000));
    expect(result.current).toBe(0);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it("freezes while not running and never expires", () => {
    const onExpire = vi.fn();
    const { result, rerender } = renderHook(
      ({ running }) => useCountdown({ durationMs: 5_000, running, resetKey: "a", onExpire }),
      { initialProps: { running: true } },
    );
    act(() => vi.advanceTimersByTime(1_000));
    rerender({ running: false });
    const frozen = result.current;
    act(() => vi.advanceTimersByTime(10_000));
    expect(result.current).toBe(frozen);
    expect(onExpire).not.toHaveBeenCalled();
  });

  it("restarts from the full duration when the reset key changes", () => {
    const { result, rerender } = renderHook(
      ({ resetKey }) => useCountdown({ durationMs: 5_000, running: true, resetKey, onExpire: () => {} }),
      { initialProps: { resetKey: "a" } },
    );
    act(() => vi.advanceTimersByTime(4_000));
    rerender({ resetKey: "b" });
    expect(result.current).toBe(5_000);
  });

  it("uses the latest onExpire callback", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(
      ({ onExpire }) => useCountdown({ durationMs: 1_000, running: true, resetKey: "a", onExpire }),
      { initialProps: { onExpire: first } },
    );
    rerender({ onExpire: second });
    act(() => vi.advanceTimersByTime(2_000));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});
