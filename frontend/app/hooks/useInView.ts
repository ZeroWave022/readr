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
      { threshold: 0.15 },
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return { ref, inView };
}

export { useInView };
