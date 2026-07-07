import { SpinningLogo } from "@/components/spinning-logo";
import { HOVER_EFFECTS, ENTRANCE_EFFECTS } from "@/lib/effects";

export function SiteFooter() {
  const total = HOVER_EFFECTS.length + ENTRANCE_EFFECTS.length;
  const liveHover = HOVER_EFFECTS.filter((e) => e.implemented).length;
  const liveEntrance = ENTRANCE_EFFECTS.filter((e) => e.implemented).length;

  return (
    <footer className="relative mt-8 overflow-hidden rounded-xl border border-gold/25 bg-card">
      <div className="border-t border-gold/20 bg-background px-8 py-10">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-5 flex items-center justify-center gap-3">
            <SpinningLogo size={36} />
            <span
              className="text-lg font-semibold text-gold"
              style={{ fontFamily: "var(--font-heading), serif" }}
            >
              UI Lab
            </span>
          </div>

          <div className="mx-auto mb-5 w-16 brushstroke-divider" />

          <p
            className="text-sm text-card-foreground"
            style={{ fontFamily: "var(--font-heading), serif" }}
          >
            {total} works in the collection · {liveHover + liveEntrance} live
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground/40">
            <a href="https://github.com/JoeJoeflyn/ui-lab" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-gold/60">
              GitHub
            </a>
            <span className="text-muted-foreground/20">·</span>
            <span>GLSL · Three.js · Next.js</span>
            <span className="text-muted-foreground/20">·</span>
            <span>Open Source</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
