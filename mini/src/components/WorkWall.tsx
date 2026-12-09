"use client";

import React, { useRef } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { seeded, useSceneMode, useScenePin } from "./scene";

const WORD = "WORK";
const BEATS = 1.3;

function Glyph({ ch, i, u }: { ch: string; i: number; u: MotionValue<number> }) {
  // Scattered start, seeded so server and client agree.
  const sx = seeded(i * 4 + 1) * 60;
  const sy = seeded(i * 4 + 2) * 70;
  const sr = seeded(i * 4 + 3) * 22;
  const a = 0.02 + i * 0.07;
  const b = a + 0.5;
  const x = useTransform(u, [a, b], [`${sx}vw`, "0vw"], { clamp: true });
  const y = useTransform(u, [a, b], [`${sy}vh`, "0vh"], { clamp: true });
  const rotate = useTransform(u, [a, b], [sr, 0], { clamp: true });
  const scaleY = useTransform(u, [a, b, 0.75, 1.1], [3, 1, 1, 0.12], { clamp: true });
  const opacity = useTransform(u, [a, a + 0.15], [0, 1], { clamp: true });
  return (
    <motion.span style={{ x, y, rotate, scaleY, opacity }} className="inline-block origin-bottom">
      {ch}
    </motion.span>
  );
}

/** Decorative interstitial before Projects: giant letters fly in, lock into a wall, then squash into a rule. */
export function WorkWall() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scene = useSceneMode();
  const u = useScenePin(track, stage, scene);
  const wallY = useTransform(u, [0.75, 1.15], ["0vh", "-38vh"], { clamp: true });
  const rule = useTransform(u, [0.95, 1.2], [0, 1], { clamp: true });
  const caption = useTransform(u, [0.35, 0.55, 0.8, 0.95], [0, 1, 1, 0], { clamp: true });

  return (
    <div
      ref={track}
      aria-hidden="true"
      className="scene-only scene-track relative z-10"
      style={{ "--beats": BEATS } as React.CSSProperties}
    >
      <div ref={stage} className="scene-stage h-[100svh] overflow-clip bg-[var(--bg)] text-[var(--fg)]">
        <div className="absolute inset-0 grid place-items-center">
          <motion.div
            style={{ y: wallY }}
            className="flex select-none text-[min(30vw,62svh)] font-semibold leading-[0.8] tracking-[-0.09em]"
          >
            {[...WORD].map((ch, i) => (
              <Glyph key={i} ch={ch} i={i} u={u} />
            ))}
          </motion.div>
        </div>
        <motion.p
          style={{ opacity: caption }}
          className="absolute bottom-12 left-12 font-mono text-xs uppercase tracking-[0.22em] text-[var(--mut)]"
        >
          03 / Selected work — scroll
        </motion.p>
        <motion.div
          style={{ scaleX: rule }}
          className="absolute inset-x-12 top-[34%] h-px origin-left bg-[var(--fg)]"
        />
      </div>
    </div>
  );
}
