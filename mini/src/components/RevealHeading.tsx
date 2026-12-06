"use client";

import React from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1] as const;

const container: Variants = {
  hidden: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
  shown: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

const word: Variants = {
  hidden: { y: "110%", rotate: 7, opacity: 0, transition: { duration: 0.3, ease: "easeIn" } },
  shown: { y: "0%", rotate: 0, opacity: 1, transition: { duration: 0.9, ease: EASE } },
};

type HeadingTag = "h1" | "h2" | "h3";

interface RevealHeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: HeadingTag;
  children: React.ReactNode;
}

/**
 * Section heading whose words slide up out of a mask one after another.
 * Wrap each text run in <Words>; spans used for colour can sit around them.
 * Replays whenever the heading re-enters the viewport.
 */
export function RevealHeading({ as = "h2", children, ...rest }: RevealHeadingProps) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) {
    const Tag = as;
    return <Tag {...rest}>{children}</Tag>;
  }
  const MotionTag = motion[as];
  return (
    <MotionTag
      {...(rest as React.ComponentProps<typeof MotionTag>)}
      variants={container}
      initial="hidden"
      whileInView="shown"
      viewport={{ amount: 0.5, margin: "0px 0px -8% 0px" }}
    >
      {children}
    </MotionTag>
  );
}

/** Splits a text run into individually masked, animated words. */
export function Words({ text }: { text: string }) {
  const parts = text.split(/(\s+)/);
  return (
    <>
      {parts.map((part, i) =>
        /^\s+$/.test(part) || part === "" ? (
          part
        ) : (
          <span
            key={i}
            className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom"
          >
            <motion.span className="inline-block origin-bottom-left will-change-transform" variants={word}>
              {part}
            </motion.span>
          </span>
        ),
      )}
    </>
  );
}
