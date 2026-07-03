import {
  ENTRANCE_EFFECTS,
  HOVER_EFFECTS,
  ENTRANCE_CATEGORIES,
  HOVER_CATEGORIES,
  groupByCategory,
} from "@/lib/effects";
import { HomeSections } from "@/components/home-sections";

export default function HomePage() {
  const hoverGrouped = groupByCategory(HOVER_EFFECTS);
  const entranceGrouped = groupByCategory(ENTRANCE_EFFECTS);
  const hoverCategories = Object.keys(HOVER_CATEGORIES) as Array<
    keyof typeof HOVER_CATEGORIES
  >;
  const entranceCategories = Object.keys(ENTRANCE_CATEGORIES) as Array<
    keyof typeof ENTRANCE_CATEGORIES
  >;

  return (
    <main className="relative overflow-clip brushstroke-bg">
      <div className="grain-overlay" aria-hidden="true" />
      <div className="swirl-orb swirl-orb--cyan" aria-hidden="true" />
      <div className="swirl-orb swirl-orb--gold" aria-hidden="true" />
      <div className="swirl-orb swirl-orb--blue" aria-hidden="true" />
      <div className="swirl-orb swirl-orb--indigo" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-6 py-16 sm:py-20">
        <section className="mb-12 text-center sm:mb-16">
          <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.35em] text-gold/55">
            Gallery of GPU Shader Art
          </p>

          <h1
            className="gold-shimmer text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl"
            style={{ fontFamily: "var(--font-heading), serif" }}
          >
            UI Lab
          </h1>

          <div className="mx-auto mt-6 mb-6 h-px w-28 brushstroke-divider" />

          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            An exhibition of{" "}
            <span className="text-gold">{HOVER_EFFECTS.length} interactive</span>{" "}
            and{" "}
            <span className="text-starry-cyan">
              {ENTRANCE_EFFECTS.length} cinematic
            </span>{" "}
            particle text effects — each rendered in real-time with GLSL
            shaders. Hover to interact. Click to enter.
          </p>
        </section>

        {/* Promo video — cinematic showcase of the gallery */}
        <section className="mb-16">
          <div className="painting-frame relative overflow-hidden rounded-xl">
            <div className="painting-glow" />
            <video
              className="block w-full"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster="/promo-poster.jpg"
            >
              <source src="/promo.mp4" type="video/mp4" />
            </video>
          </div>
        </section>

        <HomeSections
          hoverGrouped={hoverGrouped}
          hoverCategories={hoverCategories}
          entranceGrouped={entranceGrouped}
          entranceCategories={entranceCategories}
        />
      </div>
    </main>
  );
}
