import {
  getContainFrame,
  type CachedImage,
  type ContainFrame,
} from "@/lib/style-renderer-utils";
import {
  renderClusteredNoise,
  renderEightBit,
  renderHalftone,
  renderOneBit,
  renderPatternFill,
  renderSixteenBit,
  renderStippling,
} from "@/lib/style-renderers-graphic";
import {
  renderAscii,
  renderDither,
  renderNeon,
  renderPixelate,
  renderPointillism,
} from "@/lib/style-renderers-raster";
import {
  renderCrossStitch,
  renderSketch,
} from "@/lib/style-renderers-handmade";

export type CanvasVisualStyle =
  | "ascii"
  | "onebit"
  | "eightbit"
  | "sixteenbit"
  | "dither"
  | "halftone"
  | "patternfill"
  | "stippling"
  | "clusterednoise"
  | "pixelate"
  | "neon"
  | "pointillism"
  | "sketch"
  | "crossstitch";

export { getContainFrame };
export type { CachedImage, ContainFrame };

export function renderArtworkStyle(
  ctx: CanvasRenderingContext2D,
  image: CachedImage,
  visualStyle: CanvasVisualStyle,
  frame: ContainFrame,
): void {
  switch (visualStyle) {
    case "ascii":
      renderAscii(ctx, image, frame);
      return;
    case "onebit":
      renderOneBit(ctx, image, frame);
      return;
    case "eightbit":
      renderEightBit(ctx, image, frame);
      return;
    case "sixteenbit":
      renderSixteenBit(ctx, image, frame);
      return;
    case "dither":
      renderDither(ctx, image, frame);
      return;
    case "halftone":
      renderHalftone(ctx, image, frame);
      return;
    case "patternfill":
      renderPatternFill(ctx, image, frame);
      return;
    case "stippling":
      renderStippling(ctx, image, frame);
      return;
    case "clusterednoise":
      renderClusteredNoise(ctx, image, frame);
      return;
    case "pixelate":
      renderPixelate(ctx, image, frame);
      return;
    case "neon":
      renderNeon(ctx, image, frame);
      return;
    case "pointillism":
      renderPointillism(ctx, image, frame);
      return;
    case "sketch":
      renderSketch(ctx, image, frame);
      return;
    case "crossstitch":
      renderCrossStitch(ctx, image, frame);
      return;
  }
}
