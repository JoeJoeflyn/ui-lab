export interface CachedImage {
  readonly pixels: Uint8ClampedArray;
  readonly width: number;
  readonly height: number;
}

export interface ContainFrame {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

interface UnderpaintingOptions {
  readonly alpha: number;
  readonly filter: string;
}

export function getContainFrame(
  boxWidth: number,
  boxHeight: number,
  imageWidth: number,
  imageHeight: number,
): ContainFrame {
  const imageAspect = imageWidth / imageHeight;
  const boxAspect = boxWidth / boxHeight;
  if (imageAspect > boxAspect) {
    const width = boxWidth;
    const height = boxWidth / imageAspect;
    return { x: 0, y: (boxHeight - height) / 2, width, height };
  }

  const height = boxHeight;
  const width = boxHeight * imageAspect;
  return { x: (boxWidth - width) / 2, y: 0, width, height };
}

export function createImageCanvas(image: CachedImage): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  context.putImageData(new ImageData(new Uint8ClampedArray(image.pixels), image.width, image.height), 0, 0);
  return canvas;
}

export function drawUnderpainting(
  ctx: CanvasRenderingContext2D,
  sourceCanvas: HTMLCanvasElement,
  frame: ContainFrame,
  options: UnderpaintingOptions,
) {
  ctx.save();
  ctx.globalAlpha = options.alpha;
  ctx.filter = options.filter;
  ctx.drawImage(sourceCanvas, frame.x, frame.y, frame.width, frame.height);
  ctx.restore();
}

export function drawClarityOverlay(
  ctx: CanvasRenderingContext2D,
  sourceCanvas: HTMLCanvasElement,
  frame: ContainFrame,
  options: UnderpaintingOptions,
) {
  ctx.save();
  ctx.globalAlpha = options.alpha;
  ctx.globalCompositeOperation = "soft-light";
  ctx.filter = options.filter;
  ctx.drawImage(sourceCanvas, frame.x, frame.y, frame.width, frame.height);
  ctx.restore();
}

export function getPixel(image: CachedImage, x: number, y: number): [number, number, number, number] {
  const clampedX = clamp(Math.floor(x), 0, image.width - 1);
  const clampedY = clamp(Math.floor(y), 0, image.height - 1);
  const index = (clampedY * image.width + clampedX) * 4;
  return [
    image.pixels[index] ?? 0,
    image.pixels[index + 1] ?? 0,
    image.pixels[index + 2] ?? 0,
    image.pixels[index + 3] ?? 0,
  ];
}

export function getGradient(image: CachedImage, x: number, y: number): [number, number] {
  const [left] = getPixel(image, x - 1, y);
  const [right] = getPixel(image, x + 1, y);
  const [up] = getPixel(image, x, y - 1);
  const [down] = getPixel(image, x, y + 1);
  return [right - left, down - up];
}

export function getDetailStrength(image: CachedImage, x: number, y: number): number {
  const [gx, gy] = getGradient(image, x, y);
  return clamp(Math.hypot(gx, gy) / 120, 0, 1);
}

export function getBrightness(r: number, g: number, b: number): number {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export function drawStroke(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  angle: number,
  length: number,
) {
  ctx.beginPath();
  ctx.moveTo(centerX - Math.cos(angle) * length, centerY - Math.sin(angle) * length);
  ctx.lineTo(centerX + Math.cos(angle) * length, centerY + Math.sin(angle) * length);
  ctx.stroke();
}

export function drawStitch(ctx: CanvasRenderingContext2D, centerX: number, centerY: number, half: number) {
  ctx.beginPath();
  ctx.moveTo(centerX - half, centerY - half);
  ctx.lineTo(centerX + half, centerY + half);
  ctx.moveTo(centerX - half, centerY + half);
  ctx.lineTo(centerX + half, centerY - half);
  ctx.stroke();
}

export function quantizeThread(value: number): number {
  return Math.round(value / 24) * 24;
}

export function quantizeChannel(value: number, step: number): number {
  return Math.round(value / step) * step;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
