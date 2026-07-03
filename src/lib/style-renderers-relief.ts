import {
  clamp,
  getBrightness,
  getPixel,
  type CachedImage,
  type ContainFrame,
} from "@/lib/style-renderer-utils";

/* ---------- shared helpers ---------- */

interface HeightField {
  readonly cols: number;
  readonly rows: number;
  readonly data: Float32Array;
}

/**
 * Build a height field from the image. Height is driven by:
 *  - alpha (subject mask): opaque pixels can rise, transparent stay at 0
 *  - local detail (edge magnitude): structure rises more than flat areas
 *  - brightness: subtle surface modulation within the subject
 */
function buildSubjectHeightField(
  image: CachedImage,
  cols: number,
  rows: number,
  opts: { detailWeight: number; brightnessWeight: number; smooth: number },
): HeightField {
  const stepX = image.width / cols;
  const stepY = image.height / rows;
  const raw = new Float32Array(cols * rows);

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const sx = Math.floor((col + 0.5) * stepX);
      const sy = Math.floor((row + 0.5) * stepY);
      const [r, g, b, a] = getPixel(image, sx, sy);
      if (a < 20) {
        raw[row * cols + col] = 0;
        continue;
      }
      const brightness = getBrightness(r, g, b);
      const [lx] = getPixel(image, sx - 1, sy);
      const [rx] = getPixel(image, sx + 1, sy);
      const [uy] = getPixel(image, sx, sy - 1);
      const [dy] = getPixel(image, sx, sy + 1);
      const detail = clamp(Math.hypot(rx - lx, dy - uy) / 180, 0, 1);

      const h = 0.55 + detail * opts.detailWeight + (brightness - 0.5) * opts.brightnessWeight;
      raw[row * cols + col] = clamp(h, 0, 1.4);
    }
  }

  const blurred = boxBlur(raw, cols, rows, opts.smooth);
  return { cols, rows, data: blurred };
}

function boxBlur(src: Float32Array, cols: number, rows: number, radius: number): Float32Array {
  if (radius < 1) return src.slice();
  const tmp = new Float32Array(cols * rows);
  const out = new Float32Array(cols * rows);
  // horizontal
  for (let row = 0; row < rows; row += 1) {
    let sum = 0;
    const r = Math.floor(radius);
    for (let c = -r; c <= r; c += 1) {
      sum += src[row * cols + clamp(c, 0, cols - 1)];
    }
    const denom = 2 * r + 1;
    for (let col = 0; col < cols; col += 1) {
      tmp[row * cols + col] = sum / denom;
      const add = src[row * cols + clamp(col + r + 1, 0, cols - 1)];
      const sub = src[row * cols + clamp(col - r, 0, cols - 1)];
      sum += add - sub;
    }
  }
  // vertical
  for (let col = 0; col < cols; col += 1) {
    let sum = 0;
    const r = Math.floor(radius);
    for (let rr = -r; rr <= r; rr += 1) {
      sum += tmp[clamp(rr, 0, rows - 1) * cols + col];
    }
    const denom = 2 * r + 1;
    for (let row = 0; row < rows; row += 1) {
      out[row * cols + col] = sum / denom;
      const add = tmp[clamp(row + r + 1, 0, rows - 1) * cols + col];
      const sub = tmp[clamp(row - r, 0, rows - 1) * cols + col];
      sum += add - sub;
    }
  }
  return out;
}

function hmGet(hf: HeightField, c: number, r: number): number {
  const cc = clamp(c, 0, hf.cols - 1);
  const rr = clamp(r, 0, hf.rows - 1);
  return hf.data[rr * hf.cols + cc];
}

/** Bilinear interpolation for smooth height sampling — no blocky normals */
function hmSample(hf: HeightField, fx: number, fy: number): number {
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const x1 = x0 + 1;
  const y1 = y0 + 1;
  const tx = fx - x0;
  const ty = fy - y0;
  const h00 = hmGet(hf, x0, y0);
  const h10 = hmGet(hf, x1, y0);
  const h01 = hmGet(hf, x0, y1);
  const h11 = hmGet(hf, x1, y1);
  return (h00 * (1 - tx) + h10 * tx) * (1 - ty) + (h01 * (1 - tx) + h11 * tx) * ty;
}

interface Normal {
  readonly nx: number;
  readonly ny: number;
  readonly nz: number;
}

/** Smooth normal via bilinear-sampled height field */
function surfaceNormal(hf: HeightField, fx: number, fy: number, strength: number): Normal {
  const gx = (hmSample(hf, fx + 1, fy) - hmSample(hf, fx - 1, fy)) * 0.5;
  const gy = (hmSample(hf, fx, fy + 1) - hmSample(hf, fx, fy - 1)) * 0.5;
  const nx = -gx * strength;
  const ny = -gy * strength;
  const nz = 1;
  const len = Math.hypot(nx, ny, nz) || 1;
  return { nx: nx / len, ny: ny / len, nz: nz / len };
}

/* ---------- Embossed plate ---------- */
/* Classic emboss: draw image to a temp canvas at frame resolution, read pixels,
   apply per-pixel emboss shading (height gradient × light direction), then
   drawImage the result onto the main canvas. Working on the temp canvas avoids
   the DPR scaling bug with getImageData on the main canvas. */

export function renderEmbossedPlate(
  ctx: CanvasRenderingContext2D,
  image: CachedImage,
  frame: ContainFrame,
): void {
  const W = Math.floor(frame.width);
  const H = Math.floor(frame.height);
  // Higher-res height field for finer emboss detail
  const cols = Math.min(500, Math.max(200, Math.floor(W)));
  const rows = Math.min(500, Math.max(200, Math.floor(H)));

  const hf = buildSubjectHeightField(image, cols, rows, {
    detailWeight: 0.5,
    brightnessWeight: 0.15,
    smooth: 2,
  });

  // 1. Render the image onto a temp canvas at frame resolution
  const temp = document.createElement("canvas");
  temp.width = W;
  temp.height = H;
  const tctx = temp.getContext("2d");
  if (!tctx) return;

  const sourceCanvas = document.createElement("canvas");
  sourceCanvas.width = image.width;
  sourceCanvas.height = image.height;
  const sctx = sourceCanvas.getContext("2d");
  if (sctx) {
    sctx.putImageData(
      new ImageData(new Uint8ClampedArray(image.pixels), image.width, image.height),
      0,
      0,
    );
  }
  tctx.drawImage(sourceCanvas, 0, 0, W, H);

  // 2. Read pixels from the temp canvas (correct resolution, no DPR issue)
  const base = tctx.getImageData(0, 0, W, H);
  const bp = base.data;

  // 3. Apply emboss shading per-pixel
  const Lx = -0.6;
  const Ly = -0.6;
  const Lz = 0.53;

  for (let y = 0; y < H; y += 1) {
    const fy = (y / H) * rows;
    for (let x = 0; x < W; x += 1) {
      const fx = (x / W) * cols;
      const h = hmSample(hf, fx, fy);
      const idx = (y * W + x) * 4;

      const baseR = bp[idx] / 255;
      const baseG = bp[idx + 1] / 255;
      const baseB = bp[idx + 2] / 255;

      if (h < 0.02) {
        // Plate surface: slightly muted
        const flat = 0.55 + (baseR + baseG + baseB) / 3 * 0.25;
        bp[idx] = baseR * flat * 255;
        bp[idx + 1] = baseG * flat * 255;
        bp[idx + 2] = baseB * flat * 255;
        continue;
      }

      const { nx, ny, nz } = surfaceNormal(hf, fx, fy, 10);

      // Emboss: flat areas stay at 1.0 (image unchanged).
      // Only slopes get highlighted/shadowed.
      const ndotl = nx * Lx + ny * Ly + nz * Lz;
      const flatNdotL = Lz;
      const emboss = (ndotl - flatNdotL) * 2.5;

      // Bevel shadow at edges
      const grad = Math.hypot(
        hmSample(hf, fx + 1, fy) - hmSample(hf, fx - 1, fy),
        hmSample(hf, fx, fy + 1) - hmSample(hf, fx, fy - 1),
      );
      const bevel = clamp(1 - grad * 3, 0.6, 1);

      // Wider range for visible emboss, but cap highlights to avoid blowout
      const shade = clamp(1.0 + emboss, 0.45, 1.25) * bevel;
      bp[idx] = clamp(baseR * shade, 0, 1) * 255;
      bp[idx + 1] = clamp(baseG * shade, 0, 1) * 255;
      bp[idx + 2] = clamp(baseB * shade, 0, 1) * 255;
    }
  }

  // 4. Put shaded pixels back on temp, then drawImage to main canvas (respects DPR)
  tctx.putImageData(base, 0, 0);
  ctx.drawImage(temp, frame.x, frame.y, W, H);
}
