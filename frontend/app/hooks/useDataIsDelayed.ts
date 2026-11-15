import { useEffect, useState } from "react";

// True once `loading` has lasted longer than `delayMs`, and false again as
// soon as it stops. Lets a page skip the loading state for fast responses,
// so it doesn't flash on every change.
function useDataIsDelayed(loading: boolean, delayMs: number) {
  const [delayed, setDelayed] = useState(false);

  useEffect(() => {
    if (!loading) return;

    const timeoutId = window.setTimeout(() => setDelayed(true), delayMs);

    return () => {
      window.clearTimeout(timeoutId);
      setDelayed(false);
    };
  }, [loading, delayMs]);

  return loading && delayed;
}

export { useDataIsDelayed };
