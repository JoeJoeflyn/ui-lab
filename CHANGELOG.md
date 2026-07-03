# Changelog

All notable additions to UI Lab — sections, components, and artwork styles.

The format is based on [Keep a Changelog](https://keepachangelog.com/).

## [Unreleased]

## [0.3.0] — 2026-07-03

### Salon — Artwork Styles
- **Embossed Plate** — Matte plastic plate with raised subject. Per-pixel
  Lambertian emboss shading via bilinear-interpolated height field. Flat areas
  keep the image unchanged; edges get visible highlight/shadow. Temp canvas
  rendering avoids DPR scaling bugs.
  Renderer: `src/lib/style-renderers-relief.ts` → `renderEmbossedPlate`
- **Impasto Painting** — 3D sculptural brush strokes following image gradients.
  Vein-based rendering with pigment, highlight, and shadow passes.
  Renderer: `src/lib/style-renderers-sculptural.ts` → `renderThreeDPainting`

### Branding
- **Animated Favicon** — Client-side Canvas 2D component that draws a spinning
  logo frame-by-frame to `data:image/png` URLs (Chrome-compatible animation).
  Component: `src/components/animated-favicon.tsx`
- **Spinning Logo** — Three.js planetary logo in footer (two rings, center dot,
  four stars orbiting the outer ring).
  Component: `src/components/spinning-logo.tsx`
- **OG Image** — Pre-generated animated GIF at `src/app/opengraph-image.gif`
  following Next.js file conventions. Removed redundant `/api/og` route.

### Performance
- **Image preload cache** — All artwork images preloaded on page mount;
  no loading flash on style switch.
- **Rendered canvas cache** — Per-(artwork, style, size, DPR) bitmap cache;
  instant tab re-switch after first render.
- **Staggered render queue** — Batches of 6 per `requestAnimationFrame` to
  keep UI responsive during heavy Canvas 2D rendering.

## [0.2.0] — 2026-07-02

### Salon — Artwork Styles (initial batch)
All styles use the shared `StyleCanvas` component (`src/components/style-canvas.tsx`)
and the `renderArtworkStyle` dispatcher (`src/lib/style-renderers.ts`).

**Raster** (`src/lib/style-renderers-raster.ts`):
- **ASCII Art** — Character ramp rendering with boot sequence animation.
- **Bayer Dither** — Ordered dithering with Bayer matrix.
- **Pixelate** — Big blocky squares with gaps. Pure CSS.
- **Neon Glow** — Additive blending with soft glow texture. Pure CSS.
- **Pointillism** — Visible brush dots in pointillist style.

**Graphic** (`src/lib/style-renderers-graphic.ts` + `style-renderers-bit.ts`):
- **1-Bit** — Binary threshold black/white rendering.
- **8-Bit** — Quantized 8-bit color palette.
- **16-Bit** — Quantized 16-bit color palette.
- **Halftone** — Dot-pattern halftone reproduction.
- **Pattern Fill** — Repeating pattern fill based on brightness.
- **Noise / Stippling** — Random stipple points weighted by brightness.
- **Clustered Noise** — Clustered noise dithering for organic texture.

**Handmade** (`src/lib/style-renderers-handmade.ts`):
- **Sketch** — Pencil-stroke LineSegments following image contours.
- **Cross-Stitch** — Cross-stitch pattern with quantized thread colors.

### Salon — Default Style
- **Classic Particles** — Three.js particle painting with cursor interaction,
  scatter, and cross-fade from image. The default exhibit style.
  Component: `src/components/particle-painting.tsx`

### West Wing — Interactive Effects
- **ParticleText** — Composite particle text with 50 hover GLSL effects.
  Component: `src/components/particle-text.tsx`
- **Effect Cards** — Mini cards with live WebGL preview, auto-play on scroll.
  Component: `src/components/effect-cards.tsx`
- **Effect Detail Pages** — Per-effect pages with code blocks, syntax
  highlighting, and copy-to-clipboard.
  Route: `src/app/effects/[slug]/page.tsx`

### East Wing — Cinematic Animations
- **Entrance Effects** — 75 entrance GLSL branches for particle text assembly.
  Registry: `src/lib/glsl-effects.ts`

### Colony
- **Ant Text** — 1,500 ants with detailed sprites (body, legs, antennae) that
  crawl, wander, and converge to form words. Auto-cycling.
  Component: `src/components/ant-text.tsx`

### Footer
- **Footer Ant Painting** — Ants painting the footer canvas in real time.
  Component: `src/components/footer-ant-painting.tsx`

### Navigation
- **Nav Rail** — Vertical navigation rail with section anchors.
  Component: `src/components/nav-rail.tsx`

### SEO
- `sitemap.ts`, `robots.ts`, `manifest.ts`, `apple-icon.tsx`, `icon.tsx`

## [0.1.0] — 2026-06-29

### Initial Release
- Next.js scaffold for particle effects gallery site.
- Local artwork images (19 masterpiece paintings).
- Gallery grid layout with particle hover overlay.
- Three.js GPU rendering with grid sampling.

---

## How to Add a New Painting Style

The style system is composable — each style is a pure function that takes a
canvas context, cached image, and frame, then draws. To add a new one:

### 1. Write the renderer

Create a file in `src/lib/` (or add to an existing `style-renderers-*.ts`):

```ts
import {
  getPixel,
  getBrightness,
  type CachedImage,
  type ContainFrame,
} from "@/lib/style-renderer-utils";

export function renderMyStyle(
  ctx: CanvasRenderingContext2D,
  image: CachedImage,
  frame: ContainFrame,
): void {
  // Draw to a temp canvas at frame resolution, then drawImage to ctx.
  // This avoids the DPR scaling bug with getImageData on the main canvas.
  const W = Math.floor(frame.width);
  const H = Math.floor(frame.height);
  const temp = document.createElement("canvas");
  temp.width = W;
  temp.height = H;
  const tctx = temp.getContext("2d");
  if (!tctx) return;

  // ... your rendering logic ...

  ctx.drawImage(temp, frame.x, frame.y, W, H);
}
```

**Key rules:**
- Signature: `(ctx, image, frame) => void`
- `image.pixels` is `Uint8ClampedArray` (RGBA), `image.width`/`image.height`
- `frame` is the contain-fit box `{ x, y, width, height }`
- Use a **temp canvas** if you need `getImageData` (the main canvas has a DPR
  scale transform that breaks `getImageData` coordinates)
- Use `drawImage` for final output (respects DPR transform)

### 2. Register in the dispatcher

`src/lib/style-renderers.ts`:

```ts
import { renderMyStyle } from "@/lib/style-renderers-my-style";

export type CanvasVisualStyle =
  | ...
  | "mystyle";  // add here

export function renderArtworkStyle(...) {
  switch (visualStyle) {
    ...
    case "mystyle":
      renderMyStyle(ctx, image, frame);
      return;
  }
}
```

### 3. Add the tab

`src/components/artwork-exhibit.tsx`:

```ts
const STYLES = [
  ...
  { value: "mystyle", label: "My Style" },
];
```

That's it — the style tab, caching, preloading, and copy-code all work
automatically.

### Shared utilities (`src/lib/style-renderer-utils.ts`)

| Helper | What it does |
|--------|-------------|
| `getPixel(image, x, y)` | Safe RGBA pixel lookup |
| `getBrightness(r, g, b)` | Luminance 0–1 |
| `getGradient(image, x, y)` | Sobel-ish edge gradient |
| `getDetailStrength(image, x, y)` | Normalized edge magnitude 0–1 |
| `createImageCanvas(image)` | Cached canvas from pixel data |
| `drawUnderpainting(ctx, src, frame, opts)` | Filtered base layer |
| `drawClarityOverlay(ctx, src, frame, opts)` | Soft-light detail pass |
| `getContainFrame(boxW, boxH, imgW, imgH)` | Contain-fit frame |
| `quantizeChannel(value, step)` | Color quantization |
| `clamp(value, min, max)` | Number clamp |
