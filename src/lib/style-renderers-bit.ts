import {
  createImageCanvas,
  drawClarityOverlay,
  drawUnderpainting,
  getDetailStrength,
  getBrightness,
  getPixel,
  type CachedImage,
  type ContainFrame,
} from "@/lib/style-renderer-utils";

function drawPaper(ctx: CanvasRenderingContext2D, frame: ContainFrame, fill: string) {
  ctx.fillStyle = fill;
  ctx.fillRect(frame.x, frame.y, frame.width, frame.height);
}

function quantizeRgb332(r: number, g: number, b: number) {
  return {
    r: Math.round((r / 255) * 7) * 36,
    g: Math.round((g / 255) * 7) * 36,
    b: Math.round((b / 255) * 3) * 85,
  };
}

function quantizeRgb565(r: number, g: number, b: number) {
  return {
    r: Math.round((r / 255) * 31) * (255 / 31),
    g: Math.round((g / 255) * 63) * (255 / 63),
    b: Math.round((b / 255) * 31) * (255 / 31),
  };
}

function drawPixelBlocks(
  ctx: CanvasRenderingContext2D,
  image: CachedImage,
  frame: ContainFrame,
  blockSize: number,
  pickColor: (r: number, g: number, b: number) => { r: number; g: number; b: number },
  baseAlpha: number,
) {
  const cols = Math.max(1, Math.floor(frame.width / blockSize));
  const rows = Math.max(1, Math.floor(frame.height / blockSize));
  const stepX = image.width / cols;
  const stepY = image.height / rows;

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const sx = Math.floor(col * stepX);
      const sy = Math.floor(row * stepY);
      const [r, g, b, a] = getPixel(image, sx, sy);
      if (a < 30) continue;

      const color = pickColor(r, g, b);
      const detail = getDetailStrength(image, sx, sy);
      ctx.fillStyle = `rgba(${Math.round(color.r)},${Math.round(color.g)},${Math.round(color.b)},${Math.min(
        0.98,
        baseAlpha + detail * 0.14,
      )})`;
      ctx.fillRect(frame.x + col * blockSize, frame.y + row * blockSize, blockSize, blockSize);
    }
  }
}

export function renderOneBit(
  ctx: CanvasRenderingContext2D,
  image: CachedImage,
  frame: ContainFrame,
) {
  const sourceCanvas = createImageCanvas(image);
  const pixelSize = 1.2;
  const cols = Math.max(1, Math.floor(frame.width / pixelSize));
  const rows = Math.max(1, Math.floor(frame.height / pixelSize));
  const stepX = image.width / cols;
  const stepY = image.height / rows;

  drawPaper(ctx, frame, "rgba(240, 234, 219, 0.98)");
  drawUnderpainting(ctx, sourceCanvas, frame, {
    alpha: 0.46,
    filter: "grayscale(1) contrast(1.18) brightness(1.11)",
  });

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const sx = Math.floor(col * stepX);
      const sy = Math.floor(row * stepY);
      const [r, g, b, a] = getPixel(image, sx, sy);
      if (a < 30) continue;

      const brightness = getBrightness(r, g, b);
      const detail = getDetailStrength(image, sx, sy);
      const threshold = 0.24 + (((row & 3) * 4 + (col & 3)) / 15) * 0.34 - detail * 0.18;
      const keepsMidtoneDetail = detail > 0.24 && brightness < 0.76;
      if (brightness > threshold && !keepsMidtoneDetail) continue;

      const ink = Math.round(20 + brightness * 38);
      ctx.fillStyle = `rgba(${ink},${ink},${ink},${0.78 - brightness * 0.1 + detail * 0.14})`;
      ctx.fillRect(frame.x + col * pixelSize, frame.y + row * pixelSize, pixelSize, pixelSize);
    }
  }
}

export function renderEightBit(
  ctx: CanvasRenderingContext2D,
  image: CachedImage,
  frame: ContainFrame,
) {
  const sourceCanvas = createImageCanvas(image);
  const blockSize = Math.max(2, Math.round(Math.min(frame.width, frame.height) / 78));

  drawUnderpainting(ctx, sourceCanvas, frame, {
    alpha: 0.38,
    filter: "contrast(1.08) saturate(1.06) brightness(1.04)",
  });
  drawPixelBlocks(ctx, image, frame, blockSize, quantizeRgb332, 0.76);
  drawClarityOverlay(ctx, sourceCanvas, frame, {
    alpha: 0.14,
    filter: "contrast(1.08) saturate(1.04) brightness(1.03)",
  });
}

export function renderSixteenBit(
  ctx: CanvasRenderingContext2D,
  image: CachedImage,
  frame: ContainFrame,
) {
  const sourceCanvas = createImageCanvas(image);
  const blockSize = Math.max(2, Math.round(Math.min(frame.width, frame.height) / 104));

  drawUnderpainting(ctx, sourceCanvas, frame, {
    alpha: 0.34,
    filter: "contrast(1.06) saturate(1.06) brightness(1.04)",
  });
  drawPixelBlocks(ctx, image, frame, blockSize, quantizeRgb565, 0.72);
  drawClarityOverlay(ctx, sourceCanvas, frame, {
    alpha: 0.12,
    filter: "contrast(1.06) saturate(1.02) brightness(1.03)",
  });
}
