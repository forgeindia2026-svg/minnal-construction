import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Global route-based scroll manager:
 * - Resets window and any nested [data-scroll-container] to (0, 0) on PUSH/REPLACE navigation.
 * - Preserves & restores scroll position on browser Back/Forward (POP) navigation.
 * - Scrolls to hash target if location.hash is present.
 */
export function ScrollToTop() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const scrollPositions = useRef<Map<string, { winY: number; containerY: number }>>(new Map());
  const prevKeyRef = useRef<string>(location.key);

  const getScrollContainer = () =>
    document.querySelector<HTMLElement>('[data-scroll-container]');

  useEffect(() => {
    const saveCurrent = () => {
      const container = getScrollContainer();
      scrollPositions.current.set(prevKeyRef.current, {
        winY: window.scrollY,
        containerY: container ? container.scrollTop : 0,
      });
    };

    const onScroll = () => saveCurrent();
    const container = getScrollContainer();
    window.addEventListener('scroll', onScroll, { passive: true });
    container?.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      saveCurrent();
      window.removeEventListener('scroll', onScroll);
      container?.removeEventListener('scroll', onScroll);
    };
  }, [location.key]);

  useLayoutEffect(() => {
    prevKeyRef.current = location.key;
    const container = getScrollContainer();

    if (location.hash) {
      const id = location.hash.slice(1);
      requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
      return;
    }

    if (navigationType === 'POP') {
      const saved = scrollPositions.current.get(location.key);
      requestAnimationFrame(() => {
        window.scrollTo({ top: saved?.winY ?? 0, left: 0, behavior: 'auto' });
        if (container) {
          container.scrollTo({ top: saved?.containerY ?? 0, left: 0, behavior: 'auto' });
        }
      });
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    if (container) {
      container.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
    const raf = requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      if (container) {
        container.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [location.pathname, location.search, location.hash, location.key, navigationType]);

  return null;
}
