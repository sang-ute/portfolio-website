"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { useScroll, useTransform, type MotionValue } from "framer-motion";

/**
 * Pinned scroll scenes run only on a roomy, mouse-driven, motion-OK screen.
 * Keep this in sync with the `.scene-*` media query in globals.css, which
 * does the layout so the static export never flashes a wrong height.
 */
export const SCENE_QUERY =
  "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function useSceneMode() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(SCENE_QUERY);
    const sync = () => setOn(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return on;
}

/**
 * Scroll position inside a pinned scene, in viewport heights ("screens").
 *
 * Layout contract (see globals.css): `track` is `.scene-track` with a
 * `--beats` padding below a `.scene-stage` that sticks. A stage taller than
 * the viewport sticks with its bottom edge on the viewport bottom, so its
 * own content is never cut off; `--stage-top` is set here for that.
 *
 * Returns u = 0 when the stage pins, rising to `beats` when it unpins.
 */
export function useScenePin(
  track: RefObject<HTMLElement>,
  stage: RefObject<HTMLElement>,
  active: boolean,
): MotionValue<number> {
  const geo = useRef({ pinStart: 0, vh: 1 });
  const { scrollY } = useScroll();

  useIsoLayoutEffect(() => {
    if (!active) return;
    const measure = () => {
      const t = track.current;
      const s = stage.current;
      if (!t || !s) return;
      const vh = window.innerHeight;
      const overhang = Math.max(0, s.offsetHeight - vh);
      t.style.setProperty("--stage-top", `${-overhang}px`);
      let top = 0;
      for (let el: HTMLElement | null = t; el; el = el.offsetParent as HTMLElement | null) top += el.offsetTop;
      geo.current = { pinStart: top + overhang, vh };
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [active, track, stage]);

  return useTransform(scrollY, (y) =>
    active ? Math.max(0, (y - geo.current.pinStart) / geo.current.vh) : 0,
  );
}

/** Seeded pseudo-random in [-1, 1], stable between server and client. */
export function seeded(i: number) {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}
