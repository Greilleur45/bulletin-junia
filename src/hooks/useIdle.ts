import { useEffect } from "react";

const EVENTS = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "scroll"] as const;

/** Pose data-idle sur <html> après quelques secondes sans action : le CSS anime alors les cartes. */
export function useIdle(delay = 5000) {
  useEffect(() => {
    const root = document.documentElement;
    let timer = 0;
    const wake = () => {
      delete root.dataset.idle;
      clearTimeout(timer);
      timer = window.setTimeout(() => { root.dataset.idle = "1"; }, delay);
    };
    wake();
    EVENTS.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    return () => { clearTimeout(timer); delete root.dataset.idle; EVENTS.forEach((e) => window.removeEventListener(e, wake)); };
  }, [delay]);
}
