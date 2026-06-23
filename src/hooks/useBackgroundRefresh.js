/**
 * useBackgroundRefresh
 *
 * Automatically refreshes data at a given interval while the user is
 * on the page, and also when the tab becomes visible again.
 *
 * Usage:
 *   useBackgroundRefresh(fetchBalance, 30000); // every 30s
 */

import { useEffect, useRef, useCallback } from 'react';

export function useBackgroundRefresh(fetchFn, intervalMs = 30000, enabled = true) {
  const fetchRef = useRef(fetchFn);
  const timerRef = useRef(null);

  // Always use latest version of fetchFn
  useEffect(() => { fetchRef.current = fetchFn; }, [fetchFn]);

  const run = useCallback(() => {
    if (!navigator.onLine) return;
    fetchRef.current?.();
  }, []);

  useEffect(() => {
    if (!enabled) return;

    // Run on mount
    run();

    // Set up interval
    timerRef.current = setInterval(run, intervalMs);

    // Run when tab becomes visible
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') run();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    // Run when back online
    window.addEventListener('online', run);

    return () => {
      clearInterval(timerRef.current);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('online', run);
    };
  }, [run, intervalMs, enabled]);
}

/**
 * usePageFocus – runs a callback whenever the page becomes visible
 */
export function usePageFocus(callback) {
  const cbRef = useRef(callback);
  useEffect(() => { cbRef.current = callback; }, [callback]);

  useEffect(() => {
    const handle = () => {
      if (document.visibilityState === 'visible') cbRef.current?.();
    };
    document.addEventListener('visibilitychange', handle);
    window.addEventListener('focus', handle);
    return () => {
      document.removeEventListener('visibilitychange', handle);
      window.removeEventListener('focus', handle);
    };
  }, []);
}
