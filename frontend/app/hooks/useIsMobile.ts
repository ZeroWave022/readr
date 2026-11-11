import { useSyncExternalStore } from "react";

// Based on a known useSyncExternalStore + matchMedia pattern:
// https://www.epicreact.dev/use-sync-external-store-demystified-for-practical-react-development-w5ac0#:~:text=computing%20it%20unnecessarily.-,Bonus,-%3A%20Reusable%20useMediaQuery%20Hook
function makeMediaQueryStore(mediaQuery: string) {
  function getSnapshot() {
    return window.matchMedia(mediaQuery).matches;
  }

  function subscribe(onChange: () => void) {
    const mediaQueryList = window.matchMedia(mediaQuery);
    mediaQueryList.addEventListener("change", onChange);
    return () => {
      mediaQueryList.removeEventListener("change", onChange);
    };
  }

  return function useMediaQuery() {
    return useSyncExternalStore(subscribe, getSnapshot);
  };
}

// Below Tailwinds md (768px) breakpoint
const useIsMobile = makeMediaQueryStore("(max-width: 767px)");

export { useIsMobile };
