import {
  clamp,
  createImageCanvas,
  drawClarityOverlay,
  drawUnderpainting,
  getDetailStrength,
  getBrightness,
  getPixel,
  quantizeChannel,
  type CachedImage,
  type ContainFrame,
} from "@/lib/style-renderer-utils";

const CLUSTER_ORDER = [
  [1, 1],
  [1, 0],
  [0, 1],
  [2, 1],
  [1, 2],
  [0, 0],
  [2, 0],
  [0, 2],
  [2, 2],
] as const;

function drawPaper(ctx: CanvasRenderingContext2D, frame: ContainFrame, fill: string) {
  ctx.fillStyle = fill;
  ctx.fillRect(frame.x, frame.y, frame.width, frame.height);
}

function hashNoise(x: number, y: number, offset: number) {
  const value = Math.sin(x * 127.1 + y * 311.7 + offset * 19.19) * 43758.5453123;
  return value - Math.floor(value);
}

export function renderHalftone(
  ctx: CanvasRenderingContext2D,
  image: CachedImage,
  frame: ContainFrame,
) {
  const sourceCanvas = createImageCanvas(image);
  const dotSpacing = 3;
  const cols = Math.max(1, Math.floor(frame.width / dotSpacing));
  const rows = Math.max(1, Math.floor(frame.height / dotSpacing));
  const stepX = image.width / cols;
  const stepY = image.height / rows;

  drawPaper(ctx, frame, "rgba(241, 235, 223, 0.98)");
  drawUnderpainting(ctx, sourceCanvas, frame, {
    alpha: 0.42,
    filter: "contrast(1.08) saturate(0.94) brightness(1.07)",
  });

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const sx = Math.floor(col * stepX);
      const sy = Math.floor(row * stepY);
      const [r, g, b, a] = getPixel(image, sx, sy);
      if (a < 30) continue;

      const darkness = 1 - getBrightness(r, g, b);
      const detail = getDetailStrength(image, sx, sy);
      const radius = Math.max(0.18, (darkness * 0.72 + detail * 0.28) * dotSpacing * 0.44);
      const cx = frame.x + col * dotSpacing + dotSpacing / 2;
      const cy = frame.y + row * dotSpacing + dotSpacing / 2;
      ctx.fillStyle = `rgba(${quantizeChannel(r, 18)},${quantizeChannel(g, 18)},${quantizeChannel(
        b,
        18,
      )},${0.62 + detail * 0.14})`;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawClarityOverlay(ctx, sourceCanvas, frame, {
    alpha: 0.12,
    filter: "contrast(1.06) saturate(0.96) brightness(1.04)",
  });
}

export function renderPatternFill(
  ctx: CanvasRenderingContext2D,
  image: CachedImage,
  frame: ContainFrame,
) {
  const sourceCanvas = createImageCanvas(image);
  const cellSize = 4.5;
  const cols = Math.max(1, Math.floor(frame.width / cellSize));
  const rows = Math.max(1, Math.floor(frame.height / cellSize));
  const stepX = image.width / cols;
  const stepY = image.height / rows;

  drawPaper(ctx, frame, "rgba(236, 229, 214, 0.98)");
  drawUnderpainting(ctx, sourceCanvas, frame, {
    alpha: 0.5,
    filter: "contrast(1.1) saturate(0.9) brightness(1.08)",
  });
  ctx.lineCap = "round";

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const sx = Math.floor(col * stepX);
      const sy = Math.floor(row * stepY);
      const [r, g, b, a] = getPixel(image, sx, sy);
      if (a < 30) continue;

      const detail = getDetailStrength(image, sx, sy);
      const x = frame.x + col * cellSize;
      const y = frame.y + row * cellSize;
      const brightness = getBrightness(r, g, b);
      const threadR = quantizeChannel(r, 24);
      const threadG = quantizeChannel(g, 24);
      const threadB = quantizeChannel(b, 24);
      ctx.fillStyle = `rgba(${threadR},${threadG},${threadB},${0.08 + detail * 0.05})`;
      ctx.fillRect(x, y, cellSize, cellSize);
      ctx.strokeStyle = `rgba(${Math.round(threadR * 0.6)},${Math.round(threadG * 0.58)},${Math.round(
        threadB * 0.56,
      )},${0.34 + detail * 0.14})`;
      ctx.lineWidth = 0.72 + detail * 0.22;

      if (brightness < 0.8) {
        ctx.beginPath();
        ctx.moveTo(x + 1, y + cellSize - 1);
        ctx.lineTo(x + cellSize - 1, y + 1);
        ctx.stroke();
      }
      if (brightness < 0.62) {
        ctx.beginPath();
        ctx.moveTo(x + 1, y + 1);
        ctx.lineTo(x + cellSize - 1, y + cellSize - 1);
        ctx.stroke();
      }
      if (brightness < 0.44) {
        ctx.beginPath();
        ctx.moveTo(x + 1, y + cellSize / 2);
        ctx.lineTo(x + cellSize - 1, y + cellSize / 2);
        ctx.stroke();
      }
      if (brightness < 0.28) {
        ctx.beginPath();
        ctx.moveTo(x + cellSize / 2, y + 1);
        ctx.lineTo(x + cellSize / 2, y + cellSize - 1);
        ctx.stroke();
      }
      if (detail > 0.56 && brightness < 0.72) {
        ctx.beginPath();
        ctx.moveTo(x + 1, y + cellSize * 0.25);
        ctx.lineTo(x + cellSize - 1, y + cellSize * 0.25);
        ctx.stroke();
      }
    }
  }
  drawClarityOverlay(ctx, sourceCanvas, frame, {
    alpha: 0.14,
    filter: "contrast(1.05) saturate(0.98) brightness(1.04)",
  });
}

export function renderStippling(
  ctx: CanvasRenderingContext2D,
  image: CachedImage,
  frame: ContainFrame,
) {
  const sourceCanvas = createImageCanvas(image);
  const cellSize = 3.3;
  const cols = Math.max(1, Math.floor(frame.width / cellSize));
  const rows = Math.max(1, Math.floor(frame.height / cellSize));
  const stepX = image.width / cols;
  const stepY = image.height / rows;

  drawPaper(ctx, frame, "rgba(240, 233, 220, 0.98)");
  drawUnderpainting(ctx, sourceCanvas, frame, {
    alpha: 0.5,
    filter: "grayscale(0.18) contrast(1.12) saturate(0.96) brightness(1.06)",
  });

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const sx = Math.floor(col * stepX);
      const sy = Math.floor(row * stepY);
      const [r, g, b, a] = getPixel(image, sx, sy);
      if (a < 30) continue;

      const darkness = 1 - getBrightness(r, g, b);
      const detail = getDetailStrength(image, sx, sy);
      const dots = 1 + Math.round((darkness * 0.5 + detail * 0.32) * 4);
      const toneR = Math.round(clamp(r * 0.58, 18, 170));
      const toneG = Math.round(clamp(g * 0.56, 18, 160));
      const toneB = Math.round(clamp(b * 0.54, 18, 150));
      ctx.fillStyle = `rgba(${toneR},${toneG},${toneB},${0.46 + detail * 0.12})`;

      for (let dot = 0; dot < dots; dot += 1) {
        const offsetX = hashNoise(col, row, dot + 1) * (cellSize - 1.2) + 0.6;
        const offsetY = hashNoise(row, col, dot + 7) * (cellSize - 1.2) + 0.6;
        const radius = 0.18 + darkness * 0.16 + detail * 0.12 + hashNoise(col, row, dot + 13) * 0.06;
        ctx.beginPath();
        ctx.arc(frame.x + col * cellSize + offsetX, frame.y + row * cellSize + offsetY, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  drawClarityOverlay(ctx, sourceCanvas, frame, {
    alpha: 0.16,
    filter: "contrast(1.04) saturate(1) brightness(1.05)",
  });
}

export function renderClusteredNoise(
  ctx: CanvasRenderingContext2D,
  image: CachedImage,
  frame: ContainFrame,
) {
  const sourceCanvas = createImageCanvas(image);
  const cellSize = 4;
  const subCell = cellSize / 3;
  const cols = Math.max(1, Math.floor(frame.width / cellSize));
  const rows = Math.max(1, Math.floor(frame.height / cellSize));
  const stepX = image.width / cols;
  const stepY = image.height / rows;

  drawUnderpainting(ctx, sourceCanvas, frame, {
    alpha: 0.42,
    filter: "contrast(1.08) saturate(1.04) brightness(1.03)",
  });

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const sx = Math.floor(col * stepX);
      const sy = Math.floor(row * stepY);
      const [r, g, b, a] = getPixel(image, sx, sy);
      if (a < 30) continue;

      const darkness = 1 - getBrightness(r, g, b);
      const detail = getDetailStrength(image, sx, sy);
      const fillCount = Math.round((darkness * 0.54 + detail * 0.22) * CLUSTER_ORDER.length);
      ctx.fillStyle = `rgba(${quantizeChannel(r, 24)},${quantizeChannel(g, 24)},${quantizeChannel(
        b,
        24,
      )},${0.64 + detail * 0.12})`;

      for (let index = 0; index < fillCount; index += 1) {
        const [dx, dy] = CLUSTER_ORDER[index] ?? CLUSTER_ORDER[0];
        ctx.fillRect(
          frame.x + col * cellSize + dx * subCell,
          frame.y + row * cellSize + dy * subCell,
          subCell,
          subCell,
        );
      }
    }
  }
  drawClarityOverlay(ctx, sourceCanvas, frame, {
    alpha: 0.16,
    filter: "contrast(1.04) saturate(1.01) brightness(1.04)",
  });
}
