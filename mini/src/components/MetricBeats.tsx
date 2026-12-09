"use client";

import React from "react";
import { motion, useMotionTemplate, useTransform, type MotionValue } from "framer-motion";
import { TELEMETRY } from "./Metrics";

/** Full-bleed colour blocks, one per metric: hard cuts like a festival poster. */
const BLOCKS = [
  { bg: "#4f5bff", fg: "#ffffff" },
  { bg: "#34d399", fg: "#03140d" },
  { bg: "var(--fg)", fg: "var(--bg)" },
  { bg: "#ff4d2e", fg: "#0b0b0b" },
];

/** Where (in screens of scroll) the first beat starts and how long each lasts. */
export const BEATS_START = 1.4;
export const BEAT_LEN = 0.75;
export const BEATS_END = BEATS_START + BEAT_LEN * TELEMETRY.length;

function Beat({ i, u }: { i: number; u: MotionValue<number> }) {
  const m = TELEMETRY[i];
  const { bg, fg } = BLOCKS[i];
  const n = TELEMETRY.length;
  const a = BEATS_START + BEAT_LEN * i;
  const b = a + BEAT_LEN;
  const last = i === n - 1;

  // Each block after the first wipes up over the previous one with a hard edge.
  const wipe = useTransform(u, [a - 0.22, a], [100, 0], { clamp: true });
  const clipPath = useMotionTemplate`inset(${wipe}% 0% 0% 0%)`;

  // The numeral arrives stretched tall, settles, then is crushed on the way out.
  const enter: [number, number] = [a - (i === 0 ? 0.15 : 0.12), a + 0.22];
  const scaleY = useTransform(
    u,
    last ? enter : [...enter, b - 0.2, b],
    last ? [2.6, 1] : [2.6, 1, 1, 0.3],
    { clamp: true },
  );
  const y = useTransform(
    u,
    last ? enter : [...enter, b - 0.2, b],
    last ? ["38vh", "0vh"] : ["38vh", "0vh", "0vh", "-34vh"],
    { clamp: true },
  );
  const meta = useTransform(u, [a - 0.05, a + 0.15], [0, 1], { clamp: true });

  return (
    <motion.article
      style={{ clipPath: i === 0 ? undefined : clipPath, background: bg, color: fg }}
      className="absolute inset-0 overflow-hidden"
    >
      <motion.p
        style={{ opacity: meta }}
        className="absolute left-12 top-28 font-mono text-xs uppercase tracking-[0.22em]"
      >
        {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} — {m.label}
      </motion.p>

      <div className="absolute inset-0 grid place-items-center">
        <motion.p
          style={{ scaleY, y }}
          className="origin-bottom whitespace-nowrap text-[clamp(7rem,21vw,24rem)] font-semibold leading-none tracking-[-0.08em]"
        >
          {m.value}
        </motion.p>
      </div>

      <motion.div
        style={{ opacity: meta }}
        className="absolute inset-x-12 bottom-12 flex items-end justify-between gap-8 font-mono text-xs uppercase tracking-[0.18em]"
      >
        <span className="max-w-sm leading-relaxed">{m.sub}</span>
        <span className="rounded-full border border-current px-3 py-1">{m.trend}</span>
      </motion.div>
    </motion.article>
  );
}

/** The metrics told as four scroll-scrubbed poster frames. `u` is scroll in screens. */
export function MetricBeats({ u }: { u: MotionValue<number> }) {
  return (
    <div className="absolute inset-0" role="list" aria-label="Engineering benchmarks">
      {TELEMETRY.map((m, i) => (
        <div key={m.label} role="listitem">
          <Beat i={i} u={u} />
        </div>
      ))}
    </div>
  );
}
