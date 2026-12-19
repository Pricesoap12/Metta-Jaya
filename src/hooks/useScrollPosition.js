import { useEffect, useRef, useState } from 'react';

/**
 * useScrollPosition — tracks the current vertical scroll position.
 *
 * Uses passive event listeners and a ref for lastScrollY so the listener
 * is only registered once per mount.
 *
 * @param {number} [throttleMs=0] - optional throttle interval in ms
 * @returns {{ scrollY: number, isScrolled: boolean, direction: 'up' | 'down' | null }}
 */
export function useScrollPosition(throttleMs = 0) {
  const [scrollY, setScrollY]     = useState(() => (typeof window !== 'undefined' ? window.scrollY : 0));
  const [direction, setDirection] = useState(null);
  const lastScrollYRef            = useRef(typeof window !== 'undefined' ? window.scrollY : 0);

  useEffect(() => {
    let ticking = false;
    let timeoutId = null;

    const update = () => {
      const current = window.scrollY;
      if (current !== lastScrollYRef.current) {
        setDirection(current > lastScrollYRef.current ? 'down' : 'up');
        lastScrollYRef.current = current;
      }
      setScrollY(current);
      ticking = false;
    };

    const onScroll = () => {
      if (throttleMs > 0) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(update, throttleMs);
      } else if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [throttleMs]);

  return {
    scrollY,
    isScrolled: scrollY > 20,
    direction,
  };
}
