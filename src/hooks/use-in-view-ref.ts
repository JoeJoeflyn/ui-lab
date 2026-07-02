"use client";

import { useEffect, useRef } from "react";

/**
 * useInViewRef — shared IntersectionObserver hook.
 *
 * Returns a ref to attach to a DOM element, and calls `onChange(isIntersecting)`
 * whenever visibility changes. The callback is stored in a ref so the observer
 * is only created once (no re-observe churn on re-renders).
 *
 * @param onChange  called with `true` when element enters viewport, `false` when it leaves
 * @param rootMargin extra margin around the viewport (default "200px 0px")
 * @param threshold  visibility threshold (default 0)
 */
export function useInViewRef(
  onChange: (isIntersecting: boolean) => void,
  rootMargin = "200px 0px",
  threshold = 0,
) {
  const ref = useRef<HTMLDivElement>(null);
  const cbRef = useRef(onChange);
  cbRef.current = onChange;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = new IntersectionObserver(
      ([entry]) => cbRef.current(entry.isIntersecting),
      { threshold, rootMargin },
    );
    o.observe(el);
    return () => o.disconnect();
  }, [rootMargin, threshold]);

  return ref;
}
