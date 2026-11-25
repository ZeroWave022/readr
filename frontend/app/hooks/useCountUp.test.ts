import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useCountUp } from "~/hooks/useCountUp";

function prefersReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: reduce })),
  );
}

describe("useCountUp", () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("stays at 0 until it is started", () => {
    prefersReducedMotion(false);
    const { result } = renderHook(() => useCountUp(500, false));

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(result.current).toBe(0);
  });

  it("counts up and ends exactly at the target", () => {
    prefersReducedMotion(false);
    const { result } = renderHook(() => useCountUp(500, true));

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(result.current).toBeGreaterThan(0);
    expect(result.current).toBeLessThan(500);

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(result.current).toBe(500);
  });

  it("jumps straight to the target when the user prefers reduced motion", () => {
    prefersReducedMotion(true);
    const { result } = renderHook(() => useCountUp(500, true));

    act(() => {
      vi.advanceTimersByTime(20);
    });

    expect(result.current).toBe(500);
  });
});
