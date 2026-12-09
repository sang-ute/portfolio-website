"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { cancelFrame, frame } from "framer-motion";

let instance: Lenis | null = null;

/** Pause / resume inertial scrolling (splash intro, modals). No-op without Lenis. */
export function lockScroll(locked: boolean) {
  if (!instance) return;
  if (locked) instance.stop();
  else instance.start();
}

/**
 * Inertial wheel scrolling (Lenis). It moves the real document scroll, so
 * framer-motion's useScroll keeps working, and it is ticked from framer's own
 * frame loop so the whole page runs on a single requestAnimationFrame.
 * Touch keeps native momentum; reduced-motion users keep native scrolling.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: 0.1, autoRaf: false, anchors: { offset: -80 } });
    instance = lenis;
    if (document.body.style.overflow === "hidden") lenis.stop(); // splash already up

    const tick = ({ timestamp }: { timestamp: number }) => lenis.raf(timestamp);
    frame.update(tick, true);

    return () => {
      cancelFrame(tick);
      lenis.destroy();
      instance = null;
    };
  }, []);

  return null;
}
