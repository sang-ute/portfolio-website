"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, type Variants } from "framer-motion";

type Edge = "below" | "above";

/**
 * How the element flies in:
 * - rise:  lifts up from below (or drops from above when scrolling up)
 * - left / right: sweeps in from that side with a slight tilt
 * - zoom:  pops forward from a smaller scale
 * - flip:  swings up on its X axis like a card being turned over
 */
export type RevealVariant = "rise" | "left" | "right" | "zoom" | "flip";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Extra delay (s) applied when entering — use `index * 0.08` to stagger siblings. */
  delay?: number;
  /** Travel distance in px. */
  distance?: number;
  /** Starting scale while hidden. */
  scale?: number;
  /** Entrance style. */
  variant?: RevealVariant;
  /** Blur-to-sharp focus pull while entering. Skip on very large blocks. */
  blur?: boolean;
  /**
   * How much of the element must be visible before it counts as "in view".
   * Keep the default ("some") for tall sections: a numeric ratio can never be
   * reached by an element much taller than the viewport.
   */
  amount?: "some" | "all" | number;
}

const EASE = [0.16, 1, 0.3, 1] as const;
const BLUR = "blur(10px)";

/**
 * Bidirectional scroll reveal.
 *
 * Replays every time the element re-enters the viewport, and enters from the
 * side it scrolled in from: rising from below while scrolling down, dropping
 * in from above while scrolling up. Content stays in the DOM at all times, so
 * it remains fully crawlable.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  distance = 40,
  scale = 0.985,
  variant = "rise",
  blur = true,
  amount = "some",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const inView = useInView(ref, { amount, margin: "0px 0px -8% 0px" });
  const [edge, setEdge] = useState<Edge>("below");

  useEffect(() => {
    if (inView || !ref.current) return;
    // Park the element on the side it left through, so its next entrance
    // comes from that same direction.
    setEdge(ref.current.getBoundingClientRect().top < 0 ? "above" : "below");
  }, [inView]);

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const variants: Variants = {
    hidden: (side: Edge) => {
      const dir = side === "above" ? -1 : 1;
      const base = {
        opacity: 0,
        filter: blur ? BLUR : "none",
        transition: { duration: 0.35, ease: "easeIn" },
      };
      switch (variant) {
        case "left":
        case "right": {
          const sign = variant === "left" ? -1 : 1;
          return {
            ...base,
            x: sign * distance * 2.2,
            y: dir * distance * 0.4,
            rotate: sign * 2.5,
            scale: 0.96,
          };
        }
        case "zoom":
          return { ...base, y: dir * distance * 0.5, scale: 0.82 };
        case "flip":
          return {
            ...base,
            y: dir * distance,
            rotateX: dir * 28,
            scale: 0.94,
            transformPerspective: 1200,
          };
        default:
          return { ...base, y: dir * distance, scale };
      }
    },
    shown: {
      opacity: 1,
      x: 0,
      y: 0,
      rotate: 0,
      rotateX: 0,
      scale: 1,
      filter: blur ? "blur(0px)" : "none",
      transition: {
        duration: variant === "rise" ? 0.85 : 1,
        delay,
        ease: EASE,
        // A slightly springy settle for the pop / flip entrances.
        ...(variant === "zoom"
          ? { scale: { type: "spring", stiffness: 260, damping: 18, delay } }
          : {}),
      },
      // A lingering `filter` (even blur(0)) makes this a backdrop root and
      // breaks liquid-glass children, so drop it once settled.
      transitionEnd: { filter: "none" },
    },
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ transformOrigin: variant === "flip" ? "50% 100%" : undefined }}
      custom={edge}
      variants={variants}
      initial="hidden"
      animate={inView ? "shown" : "hidden"}
    >
      {children}
    </motion.div>
  );
}
