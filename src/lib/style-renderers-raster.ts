import {
  clamp,
  createImageCanvas,
  drawUnderpainting,
  getBrightness,
  getPixel,
  quantizeChannel,
  type CachedImage,
  type ContainFrame,
} from "@/lib/style-renderer-utils";

const ASCII_RAMP =
  " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
const BAYER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
] as const;

export function renderAscii(ctx: CanvasRenderingContext2D, image: CachedImage, frame: ContainFrame) {
  const sourceCanvas = createImageCanvas(image);
  const charSize = 3.25;
  const cols = Math.max(1, Math.floor(frame.width / charSize));
  const rows = Math.max(1, Math.floor(frame.height / charSize));
  const stepX = image.width / cols;
  const stepY = image.height / rows;

  drawUnderpainting(ctx, sourceCanvas, frame, {
    alpha: 0.48,
    filter: "contrast(1.08) saturate(1.02) brightness(0.96)",
  });

  ctx.font = `bold ${charSize}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 0.55;

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const [r, g, b] = getPixel(image, Math.floor(col * stepX), Math.floor(row * stepY));
      const brightness = getBrightness(r, g, b);
      const glyph = ASCII_RAMP[Math.floor(brightness * (ASCII_RAMP.length - 1))] ?? " ";
      if (glyph === " " || glyph === ".") continue;

      ctx.fillStyle = `rgba(${Math.round(Math.min(255, r * 1.75))},${Math.round(
        Math.min(255, g * 1.72),
      )},${Math.round(Math.min(255, b * 1.82))},${0.28 + brightness * 0.28})`;
      ctx.fillText(glyph, frame.x + col * charSize + charSize / 2, frame.y + row * charSize + charSize / 2);
    }
  }

  ctx.shadowBlur = 0;
}

export function renderDither(ctx: CanvasRenderingContext2D, image: CachedImage, frame: ContainFrame) {
  const sourceCanvas = createImageCanvas(image);
  const pixelSize = 1.25;
  const cols = Math.max(1, Math.floor(frame.width / pixelSize));
  const rows = Math.max(1, Math.floor(frame.height / pixelSize));
  const stepX = image.width / cols;
  const stepY = image.height / rows;

  drawUnderpainting(ctx, sourceCanvas, frame, {
    alpha: 0.56,
    filter: "contrast(1.08) saturate(1.03) brightness(0.98)",
  });

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const [r, g, b] = getPixel(image, Math.floor(col * stepX), Math.floor(row * stepY));
      const threshold = BAYER_4X4[(row % 4) * 4 + (col % 4)] / 16;
      if (getBrightness(r, g, b) < threshold * 0.92) continue;

      ctx.fillStyle = `rgba(${r},${g},${b},0.58)`;
      ctx.fillRect(frame.x + col * pixelSize, frame.y + row * pixelSize, pixelSize, pixelSize);
    }
  }
}

export function renderPixelate(
  ctx: CanvasRenderingContext2D,
  image: CachedImage,
  frame: ContainFrame,
) {
  const sourceCanvas = createImageCanvas(image);
  const blockSize = Math.max(3, Math.round(Math.min(frame.width, frame.height) / 64));
  const cols = Math.max(1, Math.floor(frame.width / blockSize));
  const rows = Math.max(1, Math.floor(frame.height / blockSize));
  const stepX = image.width / cols;
  const stepY = image.height / rows;

  drawUnderpainting(ctx, sourceCanvas, frame, {
    alpha: 0.38,
    filter: "contrast(1.06) saturate(1.04) brightness(0.99)",
  });

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const [r, g, b] = getPixel(image, Math.floor(col * stepX), Math.floor(row * stepY));
      ctx.fillStyle = `rgba(${quantizeChannel(r, 12)},${quantizeChannel(g, 12)},${quantizeChannel(
        b,
        12,
      )},0.72)`;
      ctx.fillRect(frame.x + col * blockSize, frame.y + row * blockSize, blockSize, blockSize);
    }
  }

  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.lineWidth = 0.5;
  for (let col = 1; col < cols; col += 1) {
    const x = frame.x + col * blockSize;
    ctx.beginPath();
    ctx.moveTo(x, frame.y);
    ctx.lineTo(x, frame.y + frame.height);
    ctx.stroke();
  }
  for (let row = 1; row < rows; row += 1) {
    const y = frame.y + row * blockSize;
    ctx.beginPath();
    ctx.moveTo(frame.x, y);
    ctx.lineTo(frame.x + frame.width, y);
    ctx.stroke();
  }
}

export function renderNeon(ctx: CanvasRenderingContext2D, image: CachedImage, frame: ContainFrame) {
  const sourceCanvas = createImageCanvas(image);

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = 0.32;
  ctx.filter = "blur(18px) brightness(1.65) saturate(2.5) hue-rotate(-10deg)";
  ctx.drawImage(sourceCanvas, frame.x, frame.y, frame.width, frame.height);
  ctx.globalAlpha = 0.55;
  ctx.filter = "blur(8px) brightness(1.85) saturate(2)";
  ctx.drawImage(sourceCanvas, frame.x, frame.y, frame.width, frame.height);
  ctx.restore();

  ctx.save();
  ctx.shadowColor = "rgba(96,210,255,0.7)";
  ctx.shadowBlur = 18;
  ctx.filter = "brightness(1.18) contrast(1.08) saturate(1.65)";
  ctx.drawImage(sourceCanvas, frame.x, frame.y, frame.width, frame.height);
  ctx.restore();
}

export function renderPointillism(
  ctx: CanvasRenderingContext2D,
  image: CachedImage,
  frame: ContainFrame,
) {
  const sourceCanvas = createImageCanvas(image);
  const dotSpacing = 1.55;
  const cols = Math.max(1, Math.floor(frame.width / dotSpacing));
  const rows = Math.max(1, Math.floor(frame.height / dotSpacing));
  const stepX = image.width / cols;
  const stepY = image.height / rows;

  drawUnderpainting(ctx, sourceCanvas, frame, {
    alpha: 0.44,
    filter: "contrast(1.08) saturate(1.04) brightness(1)",
  });

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const [r, g, b, a] = getPixel(image, Math.floor(col * stepX), Math.floor(row * stepY));
      if (a < 30) continue;

      const px = frame.x + col * dotSpacing + (Math.random() - 0.5) * 0.8;
      const py = frame.y + row * dotSpacing + (Math.random() - 0.5) * 0.8;
      const radius = 0.6 + Math.random() * 0.28;
      ctx.fillStyle = `rgba(${Math.round(clamp(r + (Math.random() - 0.5) * 30, 0, 255))},${Math.round(
        clamp(g + (Math.random() - 0.5) * 30, 0, 255),
      )},${Math.round(clamp(b + (Math.random() - 0.5) * 30, 0, 255))},0.6)`;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
