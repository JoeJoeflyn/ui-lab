export function HomeSectionHeader({
  eyebrow,
  eyebrowClassName = "text-gold/40",
  title,
  description,
  badge,
  badgeLabel = "works",
  countClassName = "text-[9px]",
}: {
  eyebrow: string;
  eyebrowClassName?: string;
  title: string;
  description: string;
  badge?: number | string;
  badgeLabel?: string;
  countClassName?: string;
}) {
  return (
    <div className="mb-12">
      <div className="mb-4 flex items-center gap-4">
        <span
          className={`font-mono text-[10px] font-medium uppercase tracking-[0.3em] ${eyebrowClassName}`}
        >
          {eyebrow}
        </span>
        <div className="brushstroke-divider flex-1" />
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2
            className="text-3xl font-bold text-card-foreground sm:text-4xl"
            style={{ fontFamily: "var(--font-heading), serif" }}
          >
            {title}
          </h2>
          <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-muted-foreground/80">
            {description}
          </p>
        </div>
        {badge !== undefined ? (
          <span className={`gold-pill ${countClassName}`}>
            {badge}
            {badgeLabel ? ` ${badgeLabel}` : ""}
          </span>
        ) : null}
      </div>
    </div>
  );
}
