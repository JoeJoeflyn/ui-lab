import {
  clamp,
  createImageCanvas,
  drawUnderpainting,
  drawStitch,
  drawStroke,
  getBrightness,
  getGradient,
  getPixel,
  quantizeThread,
  type CachedImage,
  type ContainFrame,
} from "@/lib/style-renderer-utils";

export function renderSketch(ctx: CanvasRenderingContext2D, image: CachedImage, frame: ContainFrame) {
  const sourceCanvas = createImageCanvas(image);
  const cellSize = 2.25;
  const cols = Math.max(1, Math.floor(frame.width / cellSize));
  const rows = Math.max(1, Math.floor(frame.height / cellSize));
  const stepX = image.width / cols;
  const stepY = image.height / rows;

  ctx.fillStyle = "rgba(242, 233, 215, 0.98)";
  ctx.fillRect(frame.x, frame.y, frame.width, frame.height);
  drawUnderpainting(ctx, sourceCanvas, frame, {
    alpha: 0.6,
    filter: "grayscale(1) contrast(1.16) brightness(1.08)",
  });
  ctx.lineCap = "round";

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const sx = Math.floor(col * stepX);
      const sy = Math.floor(row * stepY);
      const [r, g, b] = getPixel(image, sx, sy);
      const darkness = 1 - getBrightness(r, g, b);
      const [gx, gy] = getGradient(image, sx, sy);
      const edge = Math.min(1, Math.hypot(gx, gy) / 140);
      if (darkness < 0.06 && edge < 0.1) continue;

      const angle = (edge > 0.16 ? Math.atan2(gy, gx) + Math.PI / 2 : Math.PI / 4) + (Math.random() - 0.5) * 0.35;
      const length = cellSize * (0.95 + darkness * 0.85 + edge * 0.75);
      const alpha = Math.min(0.72, 0.1 + darkness * 0.26 + edge * 0.3);
      const shade = Math.round(92 - darkness * 38 - edge * 8);
      const centerX = frame.x + col * cellSize + cellSize / 2;
      const centerY = frame.y + row * cellSize + cellSize / 2;

      ctx.strokeStyle = `rgba(${shade},${shade},${shade},${alpha})`;
      ctx.lineWidth = 0.55 + darkness * 0.35 + edge * 0.45;
      drawStroke(ctx, centerX, centerY, angle, length);
      if (darkness > 0.58) drawStroke(ctx, centerX, centerY, angle + Math.PI / 2.8, length * 0.55);
      if (edge > 0.54) drawStroke(ctx, centerX, centerY, angle + Math.PI / 2, length * 0.32);
    }
  }
}

export function renderCrossStitch(
  ctx: CanvasRenderingContext2D,
  image: CachedImage,
  frame: ContainFrame,
) {
  const sourceCanvas = createImageCanvas(image);
  const stitchSize = 4;
  const cols = Math.max(1, Math.floor(frame.width / stitchSize));
  const rows = Math.max(1, Math.floor(frame.height / stitchSize));
  const stepX = image.width / cols;
  const stepY = image.height / rows;

  ctx.fillStyle = "rgba(230, 221, 205, 0.98)";
  ctx.fillRect(frame.x, frame.y, frame.width, frame.height);
  drawUnderpainting(ctx, sourceCanvas, frame, {
    alpha: 0.66,
    filter: "contrast(1.04) saturate(0.98) brightness(1.02)",
  });
  ctx.strokeStyle = "rgba(108,92,76,0.08)";
  ctx.lineWidth = 0.28;
  for (let row = 0; row <= rows; row += 1) {
    const y = frame.y + row * stitchSize;
    ctx.beginPath();
    ctx.moveTo(frame.x, y);
    ctx.lineTo(frame.x + cols * stitchSize, y);
    ctx.stroke();
  }
  for (let col = 0; col <= cols; col += 1) {
    const x = frame.x + col * stitchSize;
    ctx.beginPath();
    ctx.moveTo(x, frame.y);
    ctx.lineTo(x, frame.y + rows * stitchSize);
    ctx.stroke();
  }

  const half = stitchSize / 2 - 1;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const [r, g, b, a] = getPixel(image, Math.floor(col * stepX), Math.floor(row * stepY));
      if (a < 30 || getBrightness(r, g, b) < 0.08) continue;

      const centerX = frame.x + col * stitchSize + stitchSize / 2;
      const centerY = frame.y + row * stitchSize + stitchSize / 2;
      const brightness = getBrightness(r, g, b);
      const thread = {
        r: quantizeThread(r),
        g: quantizeThread(g),
        b: quantizeThread(b),
      };
      const threadOpacity = 0.16 + (1 - brightness) * 0.22;
      const highlightOpacity = 0.08 + (1 - brightness) * 0.1;

      ctx.fillStyle = `rgba(${thread.r},${thread.g},${thread.b},0.05)`;
      ctx.fillRect(frame.x + col * stitchSize + 0.35, frame.y + row * stitchSize + 0.35, stitchSize - 0.7, stitchSize - 0.7);
      ctx.lineWidth = 0.95;
      ctx.strokeStyle = "rgba(70,58,44,0.09)";
      drawStitch(ctx, centerX + 0.18, centerY + 0.18, half);
      ctx.strokeStyle = `rgba(${thread.r},${thread.g},${thread.b},${threadOpacity})`;
      drawStitch(ctx, centerX, centerY, half);
      ctx.strokeStyle = `rgba(${Math.round(clamp(thread.r * 1.08, 0, 255))},${Math.round(
        clamp(thread.g * 1.12, 0, 255),
      )},${Math.round(clamp(thread.b * 1.12, 0, 255))},${highlightOpacity})`;
      ctx.beginPath();
      ctx.moveTo(centerX - half, centerY - half);
      ctx.lineTo(centerX + half, centerY + half);
      ctx.stroke();
    }
  }
}
