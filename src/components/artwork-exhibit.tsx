"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { ARTWORKS } from "@/lib/artworks";
import { ParticlePainting } from "@/components/particle-painting";
import { StyleCanvas, preloadArtworkImages } from "@/components/style-canvas";
import type { CanvasVisualStyle } from "@/lib/style-renderers";

/* ──────────────────────────────────────────────────────────────
 * ArtworkExhibit — particle painting gallery
 *
 * A dedicated section with a responsive grid of artwork cards.
 * Each card renders the painting as colored particles that
 * scatter on hover and reform when the cursor leaves.
 * ────────────────────────────────────────────────────────────── */

const LOOKUP = new Map(ARTWORKS.map((a) => [a.id, a]));

const DISPLAY_IDS = ARTWORKS.map((a) => a.id);

type VisualStyle = "default" | CanvasVisualStyle;

const STYLES: { value: VisualStyle; label: string }[] = [
  { value: "default", label: "Classic Particles" },
  { value: "ascii", label: "ASCII Art" },
  { value: "onebit", label: "1-Bit" },
  { value: "eightbit", label: "8-Bit" },
  { value: "sixteenbit", label: "16-Bit" },
  { value: "threedpainting", label: "Impasto Painting" },
  { value: "embossedplate", label: "Embossed Plate" },
  { value: "dither", label: "Bayer Dither" },
  { value: "halftone", label: "Halftone" },
  { value: "patternfill", label: "Pattern Fill" },
  { value: "stippling", label: "Noise / Stippling" },
  { value: "clusterednoise", label: "Clustered Noise" },
  { value: "pixelate", label: "Pixelate" },
  { value: "neon", label: "Neon Glow" },
  { value: "pointillism", label: "Pointillism" },
  { value: "sketch", label: "Sketch" },
  { value: "crossstitch", label: "Cross-Stitch" },
];

function getArtworkCopyCode(visualStyle: VisualStyle) {
  if (visualStyle === "default") {
    return `<ParticlePainting
  artwork={artwork}
  className="h-full w-full"
  cursorRadius={90}
  scatterStrength={4}
/>`;
  }

  return `<StyleCanvas
  artwork={artwork}
  visualStyle="${visualStyle}"
  className="h-full w-full"
/>`;
}

export function ArtworkExhibit() {
  const [style, setStyle] = useState<VisualStyle>("default");

  // Preload all artwork images into cache on mount — no loading flash
  useEffect(() => {
    preloadArtworkImages(ARTWORKS.map((a) => a.imageUrl));
  }, []);

  return (
    <section className="mb-16">
      {/* Style selector */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <span className="text-xs uppercase tracking-widest text-muted-foreground/60 mr-2">Visual Style:</span>
        {STYLES.map((s) => (
          <button
            key={s.value}
            onClick={() => setStyle(s.value)}
            className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-widest ${style === s.value ? "border-gold text-gold bg-gold/5" : "border-gold/10 text-muted-foreground hover:border-gold/30 hover:text-foreground"}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Gallery grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {DISPLAY_IDS.map((id, i) => {
          const artwork = LOOKUP.get(id);
          if (!artwork) return null;
          return <ArtworkCard key={artwork.id} artwork={artwork} index={i} visualStyle={style} />;
        })}
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────
 * ArtworkCard — gold-framed particle painting + plaque
 * ────────────────────────────────────────────────────────────── */
function ArtworkCard({
  artwork,
  index = 0,
  visualStyle = "default",
}: {
  artwork: (typeof ARTWORKS)[number];
  index?: number;
  visualStyle?: VisualStyle;
}) {
  const [revealed, setRevealed] = useState(false);
  const [particlesReady, setParticlesReady] = useState(false);
  const [particleMounted, setParticleMounted] = useState(false);
  const [particleVisible, setParticleVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const unmountTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setRevealed(true), (index % 6) * 60);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "50px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [index]);

  useEffect(() => {
    return () => {
      if (unmountTimerRef.current) {
        clearTimeout(unmountTimerRef.current);
      }
    };
  }, []);

  const delayClass = `reveal-delay-${(index % 6) + 1}`;

  const handleCopy = useCallback(() => {
    const code = getArtworkCopyCode(visualStyle);
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [visualStyle]);

  const handlePointerEnter = useCallback(() => {
    if (unmountTimerRef.current) {
      clearTimeout(unmountTimerRef.current);
      unmountTimerRef.current = null;
    }
    setParticleMounted(true);
    requestAnimationFrame(() => setParticleVisible(true));
  }, []);

  const handlePointerLeave = useCallback(() => {
    setParticleVisible(false);
    if (unmountTimerRef.current) {
      clearTimeout(unmountTimerRef.current);
    }
    unmountTimerRef.current = setTimeout(() => {
      setParticleMounted(false);
      setParticlesReady(false);
      unmountTimerRef.current = null;
    }, 420);
  }, []);

  return (
    <div
      ref={cardRef}
      className={`group painting-frame ${revealed ? "reveal visible" : `reveal ${delayClass}`}`}
    >
      {/* Glow */}
      <div className="painting-glow" />

        {/* Canvas area */}
        <div
          className="relative h-56 overflow-hidden sm:h-64"
          style={{ zIndex: 2, background: "#0a0a12" }}
          onMouseEnter={handlePointerEnter}
          onMouseLeave={handlePointerLeave}
        >
          {visualStyle === "default" ? (
            <>
              {/* Classic Particles — image stays visible until particles ready, then crossfade */}
              <img
                src={artwork.imageUrl}
                alt={artwork.title}
                className="absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ease-out"
                style={{ opacity: particleVisible && particlesReady ? 0 : 1 }}
              />
              {particleMounted && (
                <div
                  className="absolute inset-0 transition-opacity duration-500 ease-out"
                  style={{ opacity: particleVisible && particlesReady ? 1 : 0 }}
                >
                  <ParticlePainting
                    artwork={artwork}
                    className="absolute inset-0 h-full w-full"
                    cursorRadius={90}
                    scatterStrength={4}
                    onReady={() => setParticlesReady(true)}
                  />
                </div>
              )}
            </>
          ) : (
            <StyleCanvas
              artwork={artwork}
              visualStyle={visualStyle}
              className="absolute inset-0 h-full w-full"
            />
          )}
        </div>

      {/* Plaque */}
      <div className="relative border-t border-gold/10 px-4 py-3" style={{ zIndex: 2 }}>
        <div className="flex items-start justify-between gap-2">
          <h3
            className="truncate text-sm font-semibold text-card-foreground"
            style={{ fontFamily: "var(--font-heading), serif" }}
          >
            {artwork.title}
          </h3>
          <button
            onClick={handleCopy}
            className={`flex flex-shrink-0 items-center gap-1 rounded-md border px-2 py-1 font-mono text-[9px] uppercase tracking-wider transition-all duration-200 ${copied ? "border-gold/40 text-gold" : "border-gold/15 text-gold/50 hover:border-gold/40"}`}
            aria-label="Copy component code"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
        <p className="mt-0.5 truncate text-[10px] text-muted-foreground/70">
          {artwork.artist}, {artwork.year}
        </p>
      </div>
    </div>
  );
}
