import { useEffect, useRef, useState } from "react";

/**
 * Animates a numeric value from its previous value to a new target
 * whenever `target` changes. Returns the in-flight value to render.
 *
 * Why this exists: a wallet balance that hard-cuts from ₦0 to ₦1,452,051.10
 * on load (or jumps after a top-up) reads as "broken state" rather than
 * "value changed." A short eased count-up makes balance changes feel
 * intentional and alive without being gimmicky.
 *
 * SESSION ISOLATION FIX:
 * When target becomes null (balance reset on logout/user-switch),
 * we immediately reset internal state to 0 and clear prevTargetRef.
 * This prevents User A's balance from animating on User B's screen.
 */
// CONTRACT: callers MUST pass `null` (not `0`) when the value is "not yet loaded".
// Passing `null` triggers the session-reset path and immediately zeroes internal
// state — this is what prevents User A's balance from animating on User B's screen.
// Never coalesce null to 0 at the call site (e.g. `useCountUp(balance ?? 0)` is WRONG).
export function useCountUp(target, { duration = 600 } = {}) {
  const [value, setValue] = useState(target ?? 0);
  const prevTargetRef     = useRef(target ?? 0);
  const rafRef            = useRef(null);

  useEffect(() => {
    // ── Session reset: balance was wiped (null) — clear immediately ──────
    // Without this, prevTargetRef holds User A's balance and animates it
    // on User B's screen while the new balance is loading.
    if (target == null) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      prevTargetRef.current = 0;
      setValue(0);
      return;
    }

    const from = prevTargetRef.current;
    const to   = target;

    if (from === to) return;

    // Respect reduced-motion preference: jump straight to the value.
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setValue(to);
      prevTargetRef.current = to;
      return;
    }

    const start = performance.now();

    const tick = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setValue(from + (to - from) * eased);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        prevTargetRef.current = to;
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration]);

  return value;
}
