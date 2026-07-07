"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { ARTWORKS } from "@/lib/artworks";
import { ParticlePainting } from "@/components/particle-painting";

const FEATURED = ARTWORKS.slice(0, 5);
const AUTO_INTERVAL = 5000;

export function ArtworkHero() {
  const [idx, setIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);
  const artwork = FEATURED[idx];

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = undefined;
    }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setIdx((i) => (i + 1) % FEATURED.length);
      }, AUTO_INTERVAL);
    }
  }, [stopTimer, isPlaying]);

  useEffect(() => {
    if (!isHovered && isPlaying) startTimer();
    else stopTimer();
    return stopTimer;
  }, [isHovered, isPlaying, startTimer, stopTimer]);

  const goTo = (i: number) => {
    setIdx(i);
    startTimer();
  };

  const next = () => goTo((idx + 1) % FEATURED.length);
  const prev = () => goTo((idx - 1 + FEATURED.length) % FEATURED.length);

  return (
    <section
      className="relative mb-28 animate-[fadeIn_1s_ease-out]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 1. Cyber Glass Bezel Centerpiece */}
      <div className="cyber-glass relative p-6">
        <div className="relative h-80 overflow-hidden rounded-[1.25rem] bg-black/90 sm:h-[420px] lg:h-[500px]">
          {/* Neon mesh spot glows */}
          <div className="pointer-events-none absolute inset-0 z-0">
            <div className="absolute -left-1/4 -top-1/4 h-[80%] w-[80%] rounded-full bg-gradient-to-br from-starry-cyan/20 to-transparent blur-[120px]" />
            <div className="absolute -bottom-1/4 -right-1/4 h-[80%] w-[80%] rounded-full bg-gradient-to-br from-gold/15 to-transparent blur-[120px]" />
          </div>

          {/* WebGL Particle Painting Canvas */}
          <div className="absolute inset-0 z-10">
            <ParticlePainting artwork={artwork} className="h-full w-full" />
          </div>

          {/* Floating UI Overlays inside Canvas */}
          
          {/* Top-Left: Metadata */}
          <div className="absolute left-6 top-6 z-20 font-mono text-[9px] tracking-[0.2em] text-white/50">
            WebGL EXH &middot; {new Date().getFullYear()} / {artwork.period.toUpperCase()}
          </div>

          {/* Bottom Controls Overlay */}
          <div className="absolute bottom-6 left-6 right-6 z-20 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.25em] text-white/70">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex items-center gap-2 rounded border border-white/10 bg-black/40 px-3 py-1.5 transition hover:border-white/20 hover:text-white active:scale-95"
            >
              <span className={`h-1.5 w-1.5 rounded-full bg-starry-cyan ${isPlaying ? "animate-pulse" : ""}`} />
              {isPlaying ? "PAUSE CYCLE" : "PLAY CYCLE"}
            </button>
            <span className="hidden sm:inline text-white/40">Hover canvas to scatter</span>
          </div>
        </div>

        {/* 2. Structured Museum Placard Bento (Mockup Style) */}
        <div className="mt-8 border-t border-white/10 pt-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Column 1: Title & Artist info */}
            <div className="space-y-4">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/40">Title</p>
                <h3 className="mt-1 text-xl font-bold tracking-wider text-white uppercase font-mono">
                  {artwork.title}
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/40">Artist</p>
                  <p className="mt-1 font-mono text-sm text-gold">{artwork.artist.toUpperCase()}</p>
                </div>
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/40">Edition</p>
                  <p className="mt-1 font-mono text-xs text-white/70">{artwork.year} &middot; ORIGINAL</p>
                </div>
              </div>
            </div>

            {/* Column 2: Exhibition Status */}
            <div className="flex flex-col justify-center gap-6 border-y border-white/5 py-4 md:border-y-0 md:border-x md:border-white/10 md:px-6 md:py-0">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/40">Exhibition Status</p>
                <div className="mt-1.5 flex items-center gap-1.5 font-mono text-xs text-starry-cyan">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Live Rendering</span>
                </div>
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/40">Medium</p>
                <p className="mt-1.5 font-mono text-xs text-white/70">GPU Particles &middot; GLSL</p>
              </div>
            </div>

            {/* Column 3: Actions & Navigation */}
            <div className="flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={prev}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/60 transition hover:border-white/20 hover:bg-white/10 active:scale-95"
                    aria-label="Previous artwork"
                  >
                    <svg width="12" height="12" viewBox="0 0 10 10" fill="none">
                      <path d="M7 1L3 5L7 9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <span className="font-mono text-xs tracking-widest text-white/50">
                    {idx + 1} / {FEATURED.length}
                  </span>
                  <button
                    onClick={next}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/60 transition hover:border-white/20 hover:bg-white/10 active:scale-95"
                    aria-label="Next artwork"
                  >
                    <svg width="12" height="12" viewBox="0 0 10 10" fill="none">
                      <path d="M3 1L7 5L3 9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
                <div className="flex gap-1.5">
                  {FEATURED.map((a, i) => (
                    <button
                      key={a.id}
                      onClick={() => goTo(i)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        i === idx ? "w-4 bg-starry-cyan" : "w-1.5 bg-white/20 hover:bg-white/40"
                      }`}
                      aria-label={`Go to slider ${i}`}
                    />
                  ))}
                </div>
              </div>

              <button
                onClick={() => document.getElementById("west-wing")?.scrollIntoView({ behavior: "smooth" })}
                className="cyber-btn-glow w-full py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(0,240,255,0.15)] hover:shadow-[0_0_30px_rgba(0,240,255,0.35)]"
              >
                ENTER EXHIBITION &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
