# UI Lab Design System

## 1. Product Surface

`UI Lab` is presented as a digital gallery. The surface should feel like a museum room lit by nocturnal color: dark indigo atmosphere, warm gold framing, and luminous cyan accents that make interactive work feel exhibited rather than merely listed.

The memorable moment is contrast between the quiet gallery shell and the vivid artwork/effect inside each frame. Preview styles should always preserve the artwork's proportions and read clearly at card size.

## 2. Tokens

### Color

- `--background`: deep indigo gallery wall
- `--card`: slightly lifted indigo panel
- `--gold`: plaque and frame accent
- `--starry-blue`: secondary cool atmosphere
- `--starry-cyan`: active glow and motion accent
- `--muted-foreground`: explanatory copy

Raw values live in `src/app/globals.css` and should continue to be sourced from the existing CSS variables there.

### Typography

- Display/headings: `var(--font-heading), serif`
- Body: `var(--font-serif), Georgia, serif`
- Metadata/code/plaque labels: monospace

### Spacing

- Base rhythm: 4px
- Card internals: 8px, 12px, 16px, 20px
- Section spacing: 24px, 48px, 64px+

## 3. Materials

- Frames use dark surfaces with a thin gold border and soft top glow.
- Backgrounds use layered radial gradients, never a flat fill alone.
- Neon treatments should glow around the contained artwork, not crop or stretch it.
- Analogue treatments like `Sketch` and `Cross-Stitch` may switch to light paper/cloth within the frame when that improves legibility.
- Sculptural treatments like `Impasto Painting` and `3D Print Model` may lean on raised brush relief, image-derived depth, and print-layer striations when that keeps the source artwork readable.

## 4. Motion

- Motion is slow, atmospheric, and GPU-friendly.
- Hover states reveal interactivity through glow, color lift, or particle activation.
- Avoid decorative motion that does not communicate state.

## 5. Reusable Primitives

### `painting-frame`

- Use for exhibit cards and hero canvases.
- States:
  - Rest: dark framed panel with subtle gold edge
  - Hover: slightly brighter frame/glow, but content remains primary

### `painting-glow`

- Soft overhead spotlight for framed artwork.
- Should support stronger variants for hero surfaces and lighter variants for grid cards.

### Artwork preview canvas

- All non-default preview styles should render inside a contain-fit image frame.
- The preview must keep the artwork's native aspect ratio.
- Stylization should stay legible on the default card size around `h-56` to `h-64`.
- New sculptural styles should preserve the painting's face/subject read first, then add material cues after.

## 6. Accessibility

- Maintain readable contrast for labels and controls against dark cards.
- Decorative preview layers must not replace artwork `alt` text on the default image path.
- Motion should remain subtle and compatible with reduced-motion preferences where applicable.

## 7. Accepted Constraints

- The gallery already mixes CSS image rendering and canvas-driven treatments; prefer consolidating preview styles into shared canvas infrastructure when adjusting clarity.
- Existing palette and layout remain the visual contract unless a task explicitly requests a redesign.
