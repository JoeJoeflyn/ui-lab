"use client";

import { EffectMiniCard } from "@/components/effect-cards";
import { ArtworkExhibit } from "@/components/artwork-exhibit";
import { ArtworkHero } from "@/components/artwork-hero";
import { AntText } from "@/components/ant-text";
import { FooterAntPainting } from "@/components/footer-ant-painting";
import { HomeSectionHeader } from "@/components/home-section-header";
import {
  ENTRANCE_CATEGORIES,
  HOVER_CATEGORIES,
  type Effect,
} from "@/lib/effects";

function CategorySection({
  title,
  effects,
  startIndex,
  variant = "grid",
}: {
  title: string;
  effects: readonly Effect[];
  startIndex: number;
  variant?: "grid" | "bento" | "scroll";
}) {
  if (effects.length === 0) return null;

  return (
    <div className="mb-14 last:mb-0">
      <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-3">
          <span className="h-1.5 w-1.5 rounded-full bg-starry-cyan" />
          <h3
            className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80 font-mono"
          >
            {title}
          </h3>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[8px] uppercase tracking-widest text-white/40">
          {effects.length} exhibits
        </span>
      </div>

      {variant === "scroll" ? (
        <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth no-scrollbar">
          {effects.map((effect, index) => (
            <EffectMiniCard
              key={effect.slug}
              effect={effect}
              index={startIndex + index}
              className="flex-none w-[280px] sm:w-[320px] snap-start"
            />
          ))}
        </div>
      ) : variant === "bento" ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {effects.map((effect, index) => {
            const isFeatured = index === 0 && effect.implemented;
            return (
              <EffectMiniCard
                key={effect.slug}
                effect={effect}
                index={startIndex + index}
                className={isFeatured ? "sm:col-span-2" : ""}
              />
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {effects.map((effect, index) => (
            <EffectMiniCard
              key={effect.slug}
              effect={effect}
              index={startIndex + index}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function HomeSections({
  hoverGrouped,
  hoverCategories,
  entranceGrouped,
  entranceCategories,
}: {
  hoverGrouped: Record<string, readonly Effect[]>;
  hoverCategories: readonly (keyof typeof HOVER_CATEGORIES)[];
  entranceGrouped: Record<string, readonly Effect[]>;
  entranceCategories: readonly (keyof typeof ENTRANCE_CATEGORIES)[];
}) {
  let cardIndex = 0;

  return (
    <>
      <ArtworkHero />

      <section id="west-wing" className="mb-28">
        <HomeSectionHeader
          eyebrow="West Wing"
          title="Interactive Effects"
          description="Move your cursor over each painting to reveal the particle effect. Each piece responds to your touch like a living canvas."
          badge={Object.values(hoverGrouped).flat().length}
        />

        {hoverCategories.map((cat, idx) => {
          const effects = hoverGrouped[cat] ?? [];
          const start = cardIndex;
          cardIndex += effects.length;
          // Alternate layout variants: grid, bento, scroll
          const variant = idx % 3 === 0 ? "grid" : idx % 3 === 1 ? "bento" : "scroll";
          return (
            <CategorySection
              key={cat}
              title={HOVER_CATEGORIES[cat]}
              effects={effects}
              startIndex={start}
              variant={variant}
            />
          );
        })}
      </section>

      <section id="east-wing" className="mb-28">
        <HomeSectionHeader
          eyebrow="East Wing"
          eyebrowClassName="text-starry-cyan/50"
          title="Cinematic Animations"
          description="Watch particles assemble into text through carefully choreographed entrance animations. Each transition tells a story."
          badge={Object.values(entranceGrouped).flat().length}
        />

        {entranceCategories.map((cat, idx) => {
          const effects = entranceGrouped[cat] ?? [];
          const start = cardIndex;
          cardIndex += effects.length;
          // Alternate differently: bento, scroll, grid
          const variant = idx % 3 === 0 ? "bento" : idx % 3 === 1 ? "scroll" : "grid";
          return (
            <CategorySection
              key={cat}
              title={ENTRANCE_CATEGORIES[cat]}
              effects={effects}
              startIndex={start}
              variant={variant}
            />
          );
        })}
      </section>

      <div id="salon" className="mb-28">
        <HomeSectionHeader
          title="Paintings"
          description="Masterworks rendered as thousands of GPU particles. Hover to scatter — watch them reform into the painting."
        />
        <ArtworkExhibit />
      </div>

      <section id="colony" className="mb-28 scroll-mt-8">
        <HomeSectionHeader
          title="Ant Text"
          description="1,500 ants with detailed sprites — body, legs, antennae — crawl across the canvas, wandering and stopping like a real colony. They converge to form words, scatter, and reform."
          badge="auto-cycling"
          badgeLabel=""
          countClassName="text-[9px]"
        />

        <AntText />
      </section>

      <section className="relative mt-8 overflow-hidden rounded-xl border border-gold/25 bg-card">
        <div className="relative h-[360px] w-full bg-black">
          <FooterAntPainting />
        </div>
      </section>
    </>
  );
}
