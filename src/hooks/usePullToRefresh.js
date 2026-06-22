import { useCallback, useRef, useState } from "react";

const THRESHOLD_PX = 70;
const MAX_PULL_PX = 100;
const DRAG_RESISTANCE = 0.5;

/**
 * Bare-bones pull-to-refresh. Only activates when the page is already
 * scrolled to the top, so it never fights normal vertical scrolling.
 *
 * Usage: spread the returned touch handlers onto your scroll container,
 * and use `pullDistance` to drive a visual indicator's height/opacity.
 */
export function usePullToRefresh(onRefresh) {
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(null);
  const isPulling = useRef(false);

  const onTouchStart = useCallback((e) => {
    if (window.scrollY > 0 || refreshing) return;
    startY.current = e.touches[0].clientY;
    isPulling.current = true;
  }, [refreshing]);

  const onTouchMove = useCallback((e) => {
    if (!isPulling.current || startY.current == null) return;
    const delta = e.touches[0].clientY - startY.current;
    if (delta > 0 && window.scrollY === 0) {
      setPullDistance(Math.min(delta * DRAG_RESISTANCE, MAX_PULL_PX));
    } else {
      setPullDistance(0);
    }
  }, []);

  const onTouchEnd = useCallback(async () => {
    if (!isPulling.current) return;
    isPulling.current = false;
    startY.current = null;

    if (pullDistance >= THRESHOLD_PX) {
      setRefreshing(true);
      if (navigator.vibrate) navigator.vibrate(10);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
      }
    }
    setPullDistance(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pullDistance, onRefresh]);

  return {
    pullDistance,
    refreshing,
    threshold: THRESHOLD_PX,
    handlers: { onTouchStart, onTouchMove, onTouchEnd },
  };
}
