import { useEffect, useState } from "react";

// Debounce pattern largely adapted from this Stack Overflow post:
// https://stackoverflow.com/questions/75556418/how-to-use-debounce-hooks-in-react
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [value, delay]);

  return debouncedValue;
}

export { useDebounce };
