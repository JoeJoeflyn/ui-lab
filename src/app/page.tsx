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
    <main className="relative overflow-clip">
      <div className="grain-overlay" aria-hidden="true" />
      <div className="swirl-orb swirl-orb--cyan" aria-hidden="true" />
      <div className="swirl-orb swirl-orb--gold" aria-hidden="true" />
      <div className="swirl-orb swirl-orb--blue" aria-hidden="true" />
      <div className="swirl-orb swirl-orb--indigo" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-6 py-16 sm:py-20">
        <section className="mb-14 text-center sm:mb-20">
          <div className="mx-auto mb-4 w-fit rounded-full border border-gold/20 bg-gold/5 px-3.5 py-1 text-center font-mono text-[9px] uppercase tracking-[0.25em] text-gold/80">
            Gallery of GPU Shader Art
          </div>

          <h1
            className="gold-shimmer text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl"
            style={{ fontFamily: "var(--font-heading), serif" }}
          >
            UI Lab
          </h1>

          <div className="mx-auto mt-6 mb-6 w-24 brushstroke-divider" />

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
        <section className="mb-20">
          <div className="rounded-2xl border border-gold/15 bg-black/30 p-2 shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
            <div className="relative overflow-hidden rounded-[calc(1rem-0.5rem)]">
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
