"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { ParticleText } from "@/components/particle-text";
import type { Effect } from "@/lib/effects";

/**
 * EffectMiniCard — museum painting card with gold frame.
 *
 * Structure:
 *   ┌──────────────────────────┐  ← gold double border
 *   │  ┌────────────────────┐  │     painting canvas (128px)
 *   │  │  particle effect   │  │     or placeholder text
 *   │  └────────────────────┘  │
 *   │  Effect Name       §1    │  ← museum plaque metadata
 *   │  One-line feel desc      │
 *   │  GLSL technique          │
 *   └──────────────────────────┘
 */
export function EffectMiniCard({
  effect,
  index = 0,
  className = "",
}: {
  effect: Effect;
  index?: number;
  className?: string;
}) {
  const isEntrance = effect.kind === "entrance";
  const [hovered, setHovered] = useState(false);
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLAnchorElement>(null);
  const [revealed, setRevealed] = useState(false);
  // Entrance cards: mount WebGL when in view, unmount when scrolled away.
  // Hover cards: only mount WebGL on hover.
  const [mounted, setMounted] = useState(false);
  const [inView, setInView] = useState(false);
  const shouldRender = isEntrance ? inView && mounted : hovered;
  const paused = isEntrance ? !inView : !hovered;

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!revealed) {
            setTimeout(() => setRevealed(true), (index % 8) * 40);
          }
          if (isEntrance && !mounted) setMounted(true);
          setInView(true);
        } else {
          setInView(false);
          // Reset so entrance re-triggers on scroll-back
          if (isEntrance) setMounted(false);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [index, revealed, isEntrance, mounted]);

  const delayClass = `reveal-delay-${(index % 6) + 1}`;

  const handleCopy = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const code = `<ParticleText
  text="Your Text"
  hoverMode="${isEntrance ? "dissolve" : effect.slug}"${isEntrance ? `\n  entranceMode="${effect.slug}"` : ""}
  particleCount={8000}
  cursorRadius={120}
  color={[0.6, 0.75, 0.9]}
  glowColor={[0.95, 0.75, 0.3]}
  opacity={0.9}
/>`;
      navigator.clipboard.writeText(code).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    },
    [effect.slug, isEntrance],
  );

  return (
    <Link
      ref={cardRef}
      href={`/effects/${effect.slug}`}
      className={`group block cursor-pointer transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-1 ${revealed ? "reveal visible" : `reveal ${delayClass}`} ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Outer Shell: Double bezel nested frame in Cyber-Museum Glass */}
      <div className="rounded-2xl border border-white/5 bg-black/40 p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.5)] backdrop-blur-sm transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:border-starry-cyan/30 group-hover:shadow-[0_12px_40px_rgba(0,240,255,0.1),0_8px_30px_rgba(0,0,0,0.6)]">
        {/* Inner Core */}
        <div className="relative overflow-hidden rounded-[calc(1rem-0.375rem)] bg-card shadow-[inset_0_1px_2px_rgba(255,255,255,0.02)]">
          {/* Painting glow — overhead spotlight */}
          <div className="painting-glow" />

          {/* Canvas area — the "painting" itself */}
          <div className="relative h-32 overflow-hidden" style={{ zIndex: 2 }}>
            {/* Canvas surface texture */}
            <div className="absolute inset-0 opacity-[0.015] pointer-events-none"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='c'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23c)' opacity='0.5'/%3E%3C/svg%3E")`,
                backgroundSize: '100px 100px',
              }}
            />

            {effect.implemented ? (
              shouldRender ? (
                <ParticleText
                  text={effect.name}
                  hoverMode={(isEntrance ? "dissolve" : effect.slug) as never}
                  entranceMode={isEntrance ? (effect.slug as never) : undefined}
                  entranceLoop={isEntrance}
                  compact
                  paused={paused}
                  particleCount={2500}
                  cursorRadius={80}
                  color={[0.55, 0.65, 0.85]}
                  glowColor={[0.95, 0.75, 0.3]}
                  opacity={0.95}
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <span className="select-none font-mono text-xs font-semibold uppercase tracking-wider text-white/30 transition-colors duration-300 group-hover:text-white/50"
                  >
                    {effect.name}
                  </span>
                </div>
              )
            ) : (
              <div className="flex h-full items-center justify-center">
                <span
                  className="select-none font-mono text-sm font-semibold uppercase tracking-wider text-white/20"
                >
                  {effect.name}
                </span>
              </div>
            )}

            {/* Coming-soon badge */}
            {!effect.implemented && (
              <span className="absolute right-2 top-2 z-10 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-widest text-white/40">
                coming soon
              </span>
            )}

            {/* Spec ref — top-left */}
            {effect.specRef && (
              <span className="absolute left-2 top-2 z-10 font-mono text-[8px] tracking-wider text-white/30">
                {effect.specRef}
              </span>
            )}
          </div>

          {/* Museum plaque label */}
          <div className="relative border-t border-white/5 px-4 py-3" style={{ zIndex: 2 }}>
            <div className="flex items-start justify-between gap-2">
              <h3
                className={`font-mono text-xs font-semibold uppercase tracking-wider transition-colors duration-300 ${hovered ? "text-starry-cyan" : "text-white/90"}`}
              >
                {effect.name}
              </h3>
              {effect.implemented && (
                <button
                  onClick={handleCopy}
                  className={`flex flex-shrink-0 items-center gap-1 rounded border border-white/10 bg-white/5 px-2 py-1 font-mono text-[8px] uppercase tracking-wider transition-all duration-200 hover:border-white/20 hover:text-white active:scale-95 active:translate-y-[0.5px] ${copied ? "text-starry-cyan" : "text-white/40"}`}
                  aria-label="Copy component code"
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
              )}
            </div>
            <p className="mt-1 font-mono text-[9px] leading-relaxed text-white/50">
              {effect.feel}
            </p>
            {effect.implemented && (
              <p className="mt-1 font-mono text-[8px] leading-relaxed text-gold/40">
                {effect.technique}
              </p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
