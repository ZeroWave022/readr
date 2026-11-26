import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useDataIsDelayed } from "~/hooks/useDataIsDelayed";

describe("useDataIsDelayed", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("is false while loading is faster than the delay", () => {
    const { result } = renderHook(() => useDataIsDelayed(true, 300));

    act(() => {
      vi.advanceTimersByTime(299);
    });

    expect(result.current).toBe(false);
  });

  it("is true once loading lasts longer than the delay", () => {
    const { result } = renderHook(() => useDataIsDelayed(true, 300));

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(result.current).toBe(true);
  });

  it("is false as soon as loading stops, and starts over on the next load", () => {
    const { result, rerender } = renderHook(
      ({ loading }) => useDataIsDelayed(loading, 300),
      { initialProps: { loading: true } },
    );
    act(() => {
      vi.advanceTimersByTime(300);
    });

    rerender({ loading: false });
    expect(result.current).toBe(false);

    rerender({ loading: true });
    expect(result.current).toBe(false);
  });
});
