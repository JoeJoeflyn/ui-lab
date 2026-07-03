"use client";

import { useEffect } from "react";

/**
 * AnimatedFavicon — the UI Lab logo with the outer ring spinning.
 * Draws to a hidden canvas, updates the favicon via toDataURL.
 * This is the only way to animate favicons in Chrome/Edge.
 */
export function AnimatedFavicon() {
  useEffect(() => {
    const SIZE = 32;
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Remove the static Next.js icon link and create our own animated one
    const staticLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (staticLink) {
      staticLink.removeAttribute("type");
      staticLink.removeAttribute("sizes");
    }
    let link = staticLink ?? document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    const originalHref = link.getAttribute("href") || link.href;

    const GOLD = "#c9a227";
    const cx = SIZE / 2;
    const cy = SIZE / 2;
    const R_OUTER = 13;
    const R_MID = 7;

    // 4 stars at top/right/bottom/left of outer ring
    const stars = [
      { angle: -Math.PI / 2 },     // top
      { angle: 0 },                 // right
      { angle: Math.PI / 2 },       // bottom
      { angle: Math.PI },           // left
    ];

    let lastUpdate = 0;

    const draw = (now: number) => {
      const t = now * 0.001;
      const spin = t * 1.2; // outer ring spin speed — fast enough to see

      // Clear
      ctx.fillStyle = "#0c0f1a";
      ctx.fillRect(0, 0, SIZE, SIZE);

      // Outer ring (spinning) — drawn as arc
      ctx.strokeStyle = GOLD;
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R_OUTER, 0, Math.PI * 2);
      ctx.stroke();

      // 4 stars on outer ring — rotating with it
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = GOLD;
      for (const s of stars) {
        const a = s.angle + spin;
        const x = cx + Math.cos(a) * R_OUTER;
        const y = cy + Math.sin(a) * R_OUTER;
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Middle ring (static)
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R_MID, 0, Math.PI * 2);
      ctx.stroke();

      // Center dot (static)
      ctx.globalAlpha = 1;
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;

      // Update favicon ~15fps
      if (now - lastUpdate > 66) {
        link!.href = canvas.toDataURL("image/png");
        lastUpdate = now;
      }

      rafId = requestAnimationFrame(draw);
    };
    let rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      link!.setAttribute("href", originalHref);
    };
  }, []);

  return null;
}
