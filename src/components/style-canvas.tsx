"use client";

import { useRef, useEffect } from "react";
import type { Artwork } from "@/lib/artworks";
import {
  getContainFrame,
  renderArtworkStyle,
  type CachedImage,
  type CanvasVisualStyle,
} from "@/lib/style-renderers";

interface Props {
  artwork: Artwork;
  visualStyle: CanvasVisualStyle;
  className?: string;
}

const imageCache = new Map<string, CachedImage>();
const imagePromises = new Map<string, Promise<CachedImage>>();

export function loadImage(url: string): Promise<CachedImage> {
  const cached = imageCache.get(url);
  if (cached) return Promise.resolve(cached);
  const existing = imagePromises.get(url);
  if (existing) return existing;

  const promise = new Promise<CachedImage>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const sampleW = 800;
      const sampleH = Math.floor((sampleW * img.naturalHeight) / img.naturalWidth);
      const canvas = document.createElement("canvas");
      canvas.width = sampleW;
      canvas.height = sampleH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("No canvas context available"));
        return;
      }
      ctx.drawImage(img, 0, 0, sampleW, sampleH);
      const data = ctx.getImageData(0, 0, sampleW, sampleH);
      const nextCached: CachedImage = { pixels: data.data, width: sampleW, height: sampleH };
      imageCache.set(url, nextCached);
      imagePromises.delete(url);
      resolve(nextCached);
    };
    img.onerror = reject;
    img.src = url;
  });
  imagePromises.set(url, promise);
  return promise;
}

export function preloadArtworkImages(urls: string[]): Promise<void> {
  return Promise.all(urls.map((url) => loadImage(url).catch(() => null))).then(() => undefined);
}

// Cache rendered canvas bitmaps per (artwork, style) — instant tab switches after first render
const bitmapCache = new Map<string, HTMLCanvasElement>();

function getCachedKey(artworkId: string, style: CanvasVisualStyle, w: number, h: number, dpr: number) {
  return `${artworkId}:${style}:${w}x${h}@${dpr}`;
}

function snapshotCanvas(source: HTMLCanvasElement): HTMLCanvasElement {
  const copy = document.createElement("canvas");
  copy.width = source.width;
  copy.height = source.height;
  const ctx = copy.getContext("2d");
  if (ctx) ctx.drawImage(source, 0, 0);
  return copy;
}

// Stagger queue — render in small batches to keep UI responsive
let renderQueue: (() => void)[] = [];
let queueScheduled = false;

function scheduleRender(fn: () => void) {
  renderQueue.push(fn);
  if (!queueScheduled) {
    queueScheduled = true;
    requestAnimationFrame(processQueue);
  }
}

function processQueue() {
  // Render up to 6 per frame — balances speed vs responsiveness
  const batch = renderQueue.splice(0, 6);
  for (const fn of batch) fn();
  if (renderQueue.length > 0) {
    requestAnimationFrame(processQueue);
  } else {
    queueScheduled = false;
  }
}

export function StyleCanvas({ artwork, visualStyle, className = "" }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let cancelled = false;

    const rect = container.getBoundingClientRect();
    const w = rect.width || 300;
    const h = rect.height || 256;
    const dpr = Math.min(window.devicePixelRatio, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const cacheKey = getCachedKey(artwork.id, visualStyle, w, h, dpr);
    const cached = bitmapCache.get(cacheKey);

    if (cached) {
      // Instant restore from cache — no re-rendering
      ctx.fillStyle = "#0a0a12";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(cached, 0, 0, w, h);
      return;
    }

    loadImage(artwork.imageUrl).then((img) => {
      if (cancelled || !ctx) return;

      scheduleRender(() => {
        if (cancelled || !ctx) return;

        ctx.fillStyle = "#0a0a12";
        ctx.fillRect(0, 0, w, h);
        const frame = getContainFrame(w, h, img.width, img.height);
        renderArtworkStyle(ctx, img, visualStyle, frame);

        // Cache a snapshot for instant switching next time
        bitmapCache.set(cacheKey, snapshotCanvas(canvas));
      });
    });

    return () => {
      cancelled = true;
    };
  }, [artwork.id, visualStyle]);

  return (
    <div ref={containerRef} className={className} style={{ position: "absolute", inset: 0 }}>
      <canvas ref={canvasRef} style={{ display: "block" }} />
    </div>
  );
}
