import {
  getContainFrame,
  type CachedImage,
  type ContainFrame,
} from "@/lib/style-renderer-utils";
import {
  renderEightBit,
  renderOneBit,
  renderSixteenBit,
} from "@/lib/style-renderers-bit";
import {
  renderClusteredNoise,
  renderHalftone,
  renderPatternFill,
  renderStippling,
} from "@/lib/style-renderers-print";
import { renderEmbossedPlate } from "@/lib/style-renderers-relief";
import { renderThreeDPainting } from "@/lib/style-renderers-sculptural";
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
  | "threedpainting"
  | "embossedplate"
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
    case "threedpainting":
      renderThreeDPainting(ctx, image, frame);
      return;
    case "embossedplate":
      renderEmbossedPlate(ctx, image, frame);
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
