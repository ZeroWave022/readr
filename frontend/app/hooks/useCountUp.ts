import { useEffect, useState } from "react";

const DURATION_MS = 1500;

/**
 * Counts from 0 up to target once start is true, slowing down towards the end.
 * Shows the final value immediately if the user prefers reduced motion.
 */
function useCountUp(target: number, start: boolean) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) {
      return;
    }

    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : DURATION_MS;
    const startTime = performance.now();
    let frame: number;

    const tick = (now: number) => {
      const progress =
        duration === 0 ? 1 : Math.min((now - startTime) / duration, 1);
      setValue(Math.round(target * (1 - (1 - progress) ** 3)));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [target, start]);

  return value;
}

export { useCountUp };
