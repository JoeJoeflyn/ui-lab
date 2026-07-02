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
}: {
  title: string;
  effects: readonly Effect[];
  startIndex: number;
}) {
  if (effects.length === 0) return null;

  return (
    <div className="mb-10 last:mb-0">
      <div className="mb-5 flex items-center gap-3">
        <span className="inline-block h-px w-5 bg-gold/40" />
        <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-gold/65">
          {title}
        </h3>
        <span className="gold-pill text-[8px]">{effects.length} works</span>
        <div className="brushstroke-divider flex-1" />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {effects.map((effect, index) => (
          <EffectMiniCard
            key={effect.slug}
            effect={effect}
            index={startIndex + index}
          />
        ))}
      </div>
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

        {hoverCategories.map((cat) => {
          const effects = hoverGrouped[cat] ?? [];
          const start = cardIndex;
          cardIndex += effects.length;
          return (
            <CategorySection
              key={cat}
              title={HOVER_CATEGORIES[cat]}
              effects={effects}
              startIndex={start}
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

        {entranceCategories.map((cat) => {
          const effects = entranceGrouped[cat] ?? [];
          const start = cardIndex;
          cardIndex += effects.length;
          return (
            <CategorySection
              key={cat}
              title={ENTRANCE_CATEGORIES[cat]}
              effects={effects}
              startIndex={start}
            />
          );
        })}
      </section>

      <div id="salon" className="mb-28">
        <HomeSectionHeader
          eyebrow="Salon"
          title="Paintings"
          description="Masterworks rendered as thousands of GPU particles. Hover to scatter — watch them reform into the painting."
        />
        <ArtworkExhibit />
      </div>

      <section id="colony" className="mb-28 scroll-mt-8">
        <HomeSectionHeader
          eyebrow="Colony"
          title="Ant Text"
          description="1,500 ants with detailed sprites — body, legs, antennae — crawl across the canvas, wandering and stopping like a real colony. They converge to form words, scatter, and reform."
          badge="auto-cycling"
          badgeLabel=""
          countClassName="text-[9px]"
        />

        <AntText />
      </section>

      <footer className="relative mt-8 overflow-hidden rounded-xl border border-gold/25 bg-card">
        <div className="relative h-[360px] w-full bg-black">
          <FooterAntPainting />
        </div>

        <div className="border-t border-gold/20 bg-background px-8 py-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-4 flex items-center justify-center gap-3">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="text-gold">
                <circle cx="14" cy="14" r="12" stroke="currentColor" strokeWidth="1" opacity="0.4" />
                <circle cx="14" cy="14" r="7" stroke="currentColor" strokeWidth="1" opacity="0.6" />
                <circle cx="14" cy="14" r="2.5" fill="currentColor" />
              </svg>
              <span
                className="text-lg font-semibold text-gold"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                UI Lab
              </span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
