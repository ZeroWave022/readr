import { useEffect, useRef, useState } from "react";

/**
 * A hook that returns a ref and a boolean indicating if the element is in view.
 * Becomes true once and stays that way.
 */
function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      // In view when the element is 10% into the screen. A threshold would not
      // work for tall elements: it is a share of the element, and that share
      // may never fit on the screen
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return { ref, inView };
}

export { useInView };
