export function HomeSectionHeader({
  eyebrow,
  eyebrowClassName = "text-starry-cyan/60",
  title,
  description,
  badge,
  badgeLabel = "EXHIBITS",
  countClassName = "text-[8px] text-white/40",
}: {
  eyebrow?: string;
  eyebrowClassName?: string;
  title: string;
  description: string;
  badge?: number | string;
  badgeLabel?: string;
  countClassName?: string;
}) {
  return (
    <div className="mb-14">
      {eyebrow ? (
        <div className="mb-4 flex items-center gap-4">
          <span
            className={`font-mono text-[9px] font-medium uppercase tracking-[0.25em] ${eyebrowClassName}`}
          >
            // {eyebrow}
          </span>
          <div className="h-[1px] bg-gradient-to-r from-white/15 to-transparent flex-1" />
        </div>
      ) : (
        <div className="mb-4 flex items-center gap-4">
          <div className="h-[1px] w-12 bg-white/15" />
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex-1 min-w-[280px]">
          <h2
            className="text-2xl sm:text-3xl font-bold tracking-wider text-white uppercase font-mono"
          >
            {title}
          </h2>
          <p className="mt-2.5 max-w-2xl text-xs sm:text-sm leading-relaxed text-white/60 font-mono">
            {description}
          </p>
        </div>

        {badge !== undefined && (
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[9px] uppercase tracking-wider text-white/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
            <span className="text-starry-cyan font-bold">{badge}</span>
            <span className={countClassName}>{badgeLabel}</span>
          </div>
        )}
      </div>
    </div>
  );
}
