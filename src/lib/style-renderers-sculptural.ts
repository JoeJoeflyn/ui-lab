import {
  createImageCanvas,
  drawClarityOverlay,
  drawUnderpainting,
  getBrightness,
  getDetailStrength,
  getGradient,
  getPixel,
  type CachedImage,
  type ContainFrame,
} from "@/lib/style-renderer-utils";

function paintFrame(ctx: CanvasRenderingContext2D, frame: ContainFrame, fill: string) {
  ctx.fillStyle = fill;
  ctx.fillRect(frame.x, frame.y, frame.width, frame.height);
}

function drawVein(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  angle: number,
  color: string,
  width: number,
  bend = 0.18,
) {
  const dx = Math.cos(angle) * length;
  const dy = Math.sin(angle) * length;
  const bendX = Math.cos(angle + Math.PI / 2) * length * bend;
  const bendY = Math.sin(angle + Math.PI / 2) * length * bend;

  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - dx, y - dy);
  ctx.quadraticCurveTo(x + bendX, y + bendY, x + dx, y + dy);
  ctx.stroke();
}

export function renderThreeDPainting(
  ctx: CanvasRenderingContext2D,
  image: CachedImage,
  frame: ContainFrame,
) {
  const sourceCanvas = createImageCanvas(image);
  const brushSize = Math.max(7, Math.round(Math.min(frame.width, frame.height) / 22));
  const cols = Math.max(1, Math.ceil(frame.width / brushSize));
  const rows = Math.max(1, Math.ceil(frame.height / brushSize));
  const stepX = image.width / cols;
  const stepY = image.height / rows;

  paintFrame(ctx, frame, "rgba(14, 12, 20, 0.98)");
  drawUnderpainting(ctx, sourceCanvas, frame, {
    alpha: 0.72,
    filter: "contrast(1.12) saturate(1.18) brightness(1.02)",
  });

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const sx = Math.floor((col + 0.5) * stepX);
      const sy = Math.floor((row + 0.5) * stepY);
      const [r, g, b, a] = getPixel(image, sx, sy);
      if (a < 30) continue;

      const detail = getDetailStrength(image, sx, sy);
      const brightness = getBrightness(r, g, b);
      const [gx, gy] = getGradient(image, sx, sy);
      const angle = Math.atan2(gy, gx) + Math.PI / 2;
      const length = brushSize * (0.7 + detail * 0.7 + brightness * 0.25);
      const width = 1.6 + detail * 1.2;
      const x = frame.x + col * brushSize + brushSize / 2;
      const y = frame.y + row * brushSize + brushSize / 2;
      const pigment = `rgba(${Math.round(r * 0.88)},${Math.round(g * 0.9)},${Math.round(
        b * 0.94,
      )},${0.4 + detail * 0.26})`;
      const highlight = `rgba(${Math.min(255, Math.round(r * 1.16 + 38))},${Math.min(
        255,
        Math.round(g * 1.15 + 32),
      )},${Math.min(255, Math.round(b * 1.1 + 26))},${0.12 + brightness * 0.16})`;
      const shadow = `rgba(${Math.round(r * 0.42)},${Math.round(g * 0.4)},${Math.round(
        b * 0.46,
      )},${0.18 + (1 - brightness) * 0.18})`;

      drawVein(ctx, x, y, length, angle, pigment, width);
      drawVein(ctx, x + 0.4, y - 0.4, length * 0.68, angle + Math.PI / 3.2, highlight, Math.max(1, width * 0.55), 0.12);
      drawVein(ctx, x - 0.5, y + 0.4, length * 0.7, angle - Math.PI / 4.5, shadow, Math.max(1, width * 0.48), 0.1);
    }
  }

  ctx.save();
  ctx.globalCompositeOperation = "soft-light";
  ctx.globalAlpha = 0.22;
  ctx.filter = "blur(1px) contrast(1.04) saturate(1.08)";
  ctx.drawImage(sourceCanvas, frame.x, frame.y, frame.width, frame.height);
  ctx.restore();

  drawClarityOverlay(ctx, sourceCanvas, frame, {
    alpha: 0.16,
    filter: "contrast(1.08) saturate(1.08) brightness(1.04)",
  });
}


