"use client";

import React, { useRef } from "react";
import {
  cubicBezier,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "framer-motion";
import { ArrowDown, ArrowUpRight, Download, Github, Linkedin } from "lucide-react";
import { PERSONAL_INFO } from "@/data/portfolio";
import { SystemIllustration } from "./SystemIllustration";
import { Magnetic } from "./Magnetic";
import { useSceneMode, useScenePin } from "./scene";
import { BEATS_END, MetricBeats } from "./MetricBeats";

const easeIn = cubicBezier(0.55, 0, 0.9, 0.4);
/** Scroll budget of the hero scene, in screens: zoom + portal, then the metric beats. */
const HERO_BEATS = BEATS_END + 0.25;
const ZOOM = { from: 0.12, to: 1.15, max: 24 };
const PORTAL_FULL = 1.4;

// Each headline line rises out of its own mask, staggered.
const lineVariants: Variants = {
  hidden: { y: "135%" },
  shown: (i: number) => ({
    y: "0%",
    transition: { duration: 1.05, delay: 0.15 + i * 0.13, ease: [0.16, 1, 0.3, 1] },
  }),
};

/** `ready` flips true once the splash intro has left, so the entrance is actually seen. */
export function Hero({ ready = true }: { ready?: boolean }) {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const oRef = useRef<HTMLSpanElement>(null);
  const scene = useSceneMode();
  const sceneRef = useRef(scene);
  sceneRef.current = scene;

  // ── Pinned scene: zoom through the "o" of "forward" into the metrics ──
  const u = useScenePin(trackRef, stageRef, scene);
  const chrome = useTransform(u, [0, 0.35], [1, 0], { clamp: true });
  const chromeY = useTransform(u, [0, 0.35], [0, -60], { clamp: true });
  const chromeHidden = useTransform(chrome, (v) => (v < 0.05 ? "hidden" : "visible"));
  const titleScale = useTransform(u, [ZOOM.from, ZOOM.to], [1, ZOOM.max], { clamp: true, ease: easeIn });
  const titleOpacity = useTransform(u, [ZOOM.to - 0.08, ZOOM.to + 0.05], [1, 0], { clamp: true });

  // Geometry of the "o", measured lazily (scale-invariant, as it is the zoom origin).
  const originX = useMotionValue(0.5);
  const originY = useMotionValue(0.5);
  const geo = useRef({ x: 0, y: 0, r: 0, diag: 0, ok: false });
  const measure = () => {
    const h1 = titleRef.current, o = oRef.current, panel = stageRef.current?.querySelector<HTMLElement>("[data-portal]");
    if (!h1 || !o || !panel) return;
    const hr = h1.getBoundingClientRect(), or = o.getBoundingClientRect(), pr = panel.getBoundingClientRect();
    const k = hr.width / h1.offsetWidth || 1; // current scale
    const cx = or.left + or.width / 2, cy = or.top + or.height * 0.56;
    originX.set((cx - hr.left) / hr.width);
    originY.set((cy - hr.top) / hr.height);
    geo.current = { x: cx - pr.left, y: cy - pr.top, r: (or.width / k) * 0.24, diag: Math.hypot(pr.width, pr.height), ok: true };
  };
  useMotionValueEvent(u, "change", (v) => {
    if (v > 0 && !geo.current.ok) measure();
    if (v === 0) geo.current.ok = false; // re-measure next time (fonts, resize, theme)
  });
  const radius = useTransform([u, titleScale], ([v, s]: number[]) => {
    const g = geo.current;
    if (!g.ok || v <= ZOOM.from) return 0;
    if (v < ZOOM.to) return g.r * s * Math.min(1, (v - ZOOM.from) / 0.25);
    const t = Math.min(1, (v - ZOOM.to) / (PORTAL_FULL - ZOOM.to));
    return g.r * ZOOM.max + (g.diag - g.r * ZOOM.max) * t * t;
  });
  const portalClip = useMotionTemplate`circle(${radius}px at ${useTransform(radius, () => geo.current.x)}px ${useTransform(radius, () => geo.current.y)}px)`;

  // Scroll-linked exit: 0 while the hero fills the screen, 1 once it has
  // scrolled fully out. Being tied to scroll position, it reverses naturally
  // when scrolling back up.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, (v) => (reduceMotion || sceneRef.current ? 0 : v * -120));
  const contentOpacity = useTransform(scrollYProgress, (v) =>
    reduceMotion || sceneRef.current ? 1 : Math.max(0, 1 - v / 0.75),
  );

  return (
    <div ref={trackRef} className="scene-track" style={{ "--beats": HERO_BEATS } as React.CSSProperties}>
    <div ref={stageRef} className="scene-stage">
    <section
      ref={sectionRef}
      id="hero"
      className="hero-stage relative isolate flex min-h-[min(900px,100svh)] items-end overflow-hidden px-5 pb-12 pt-32 sm:px-8 sm:pb-16 lg:min-h-[850px] lg:px-12"
    >
      <div className="hero-grid pointer-events-none absolute inset-0 -z-20" />
      <div className="hero-halo pointer-events-none absolute inset-0 -z-10" />
      <SystemIllustration className="pointer-events-none absolute right-[-9rem] top-[12%] -z-10 h-[min(72vw,42rem)] w-[min(72vw,42rem)] text-[var(--fg)] opacity-15 sm:right-[-5rem] sm:top-[7%] sm:opacity-20 lg:right-[3%] lg:top-[8%]" />

      <div className="relative mx-auto w-full max-w-[1440px]">
        <motion.div
          style={{ y: contentY, opacity: contentOpacity }}
        >
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={ready || reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-5xl"
        >
          <motion.div style={{ opacity: chrome, y: chromeY, visibility: chromeHidden }} className="mb-7 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[var(--mut)] sm:text-xs">
            <span className="glass-pill inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[var(--fg)]">
              <span className="pulse-dot" aria-hidden="true" />
              Now · Software Engineer Intern
            </span>
            <span aria-hidden="true" className="text-[var(--line)]">/</span>
            <span>Money Forward Vietnam</span>
            <span aria-hidden="true" className="text-[var(--line)]">/</span>
            <span>Ho Chi Minh City</span>
          </motion.div>

          <motion.h1 ref={titleRef} style={{ scale: titleScale, opacity: titleOpacity, originX, originY }} className="max-w-5xl text-[clamp(3.5rem,10vw,9rem)] font-medium leading-[0.88] tracking-[-0.085em] text-[var(--fg)]">
            <span className="sr-only">Nguyen Quang Sang, Software Engineer: </span>
            {[
              <>Software,</>,
              <span key="2" className="hero-title-second">engineered to</span>,
              <span key="3" className="hero-title-third">move f<span ref={oRef}>o</span>rward.</span>,
            ].map((line, i) => (
              <span key={i} className="hero-line">
                <motion.span
                  className="block"
                  custom={i}
                  variants={lineVariants}
                  initial={reduceMotion ? false : "hidden"}
                  animate={ready || reduceMotion ? "shown" : "hidden"}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </motion.h1>

          <motion.div style={{ opacity: chrome, y: chromeY, visibility: chromeHidden }}>
          <div className="mt-8 grid max-w-3xl gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
            <p className="max-w-xl text-sm leading-7 text-[var(--mut)] sm:text-base">
              I build dependable backend and cloud systems.
            </p>
            <a
              href="#about"
              aria-label="Scroll to about"
              className="glass-pill group hidden h-12 w-12 place-items-center rounded-full text-[var(--fg)] sm:grid"
            >
              <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1" />
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic>
            <a
              href="#projects"
              className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-[var(--fg)] px-5 text-sm font-semibold text-[var(--bg)] transition duration-300 hover:-translate-y-0.5 hover:opacity-80"
            >
              Selected work
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            </Magnetic>
            <Magnetic>
            <a
              href={PERSONAL_INFO.resumePdf}
              download="Nguyen_Quang_Sang_CV.pdf"
              className="glass-pill inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-sm font-medium text-[var(--fg)]"
            >
              <Download className="h-4 w-4" />
              Résumé
            </a>
            </Magnetic>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[var(--mut)]">
            <span className="font-mono uppercase tracking-[0.16em]">Links</span>
            <a
              href={PERSONAL_INFO.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 transition-colors hover:text-[var(--fg)]"
            >
              <Github className="h-4 w-4" />
              GitHub
              <ArrowUpRight className="h-3 w-3" />
            </a>
            <a
              href={PERSONAL_INFO.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 transition-colors hover:text-[var(--fg)]"
            >
              <Linkedin className="h-4 w-4" />
              LinkedIn
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
          </motion.div>
        </motion.div>

        </motion.div>

        <motion.div style={{ opacity: chrome, visibility: chromeHidden }} className="mt-12 flex items-center justify-between border-t border-[var(--glass-edge)] pt-4 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--mut)] sm:text-[10px]">
          <span>Nguyen Quang Sang</span>
          <span>Backend / Cloud / Systems</span>
          <a href="#projects" className="inline-flex items-center gap-2 transition-colors hover:text-[var(--fg)]">
            Scroll to explore
            <ArrowDown className="h-3 w-3" />
          </a>
        </motion.div>
      </div>
    </section>

      {/* Portal: opens inside the "o" and becomes the metrics poster frames */}
      <motion.div
        data-portal
        style={{ clipPath: portalClip, top: "calc(-1 * var(--stage-top, 0px))" }}
        className="scene-only absolute inset-x-0 z-20 h-[100svh]"
      >
        <MetricBeats u={u} />
      </motion.div>
    </div>
    </div>
  );
}
