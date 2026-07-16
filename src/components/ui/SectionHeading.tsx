import { cn } from "@/lib/cn";

/**
 * Masthead for a run of content: a small uppercase kicker over a serif title,
 * closed with a hairline rule. Shared by the home feed and every category
 * section so section breaks read consistently — and so the heading is identical
 * between the loading and loaded states, which keeps it from jumping when items
 * land.
 *
 * `spine` takes a category colour; it's the only place category colour appears
 * at section level, and it's decorative (the name is always spelled out).
 */
export function SectionHeading({
  title,
  kicker,
  spine,
  action,
  as: Tag = "h2",
  className,
}: {
  title: string;
  kicker?: string;
  spine?: string;
  action?: React.ReactNode;
  /** `h1` for page-level headings, so each page keeps a single top-level heading. */
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div className={cn("mb-4", className)}>
      <div className="flex items-end justify-between gap-4">
        <div className="flex min-w-0 items-stretch gap-3">
          {spine && (
            <span
              className="w-[3px] shrink-0 rounded-full"
              style={{ background: spine }}
              aria-hidden
            />
          )}
          <div className="min-w-0">
            {/* Kickers are set in caps, so they stay on one line — a wrapped
                block of uppercase reads as shouting. */}
            {kicker && <p className="kicker truncate text-muted">{kicker}</p>}
            <Tag
              className={cn(
                "font-display truncate font-bold tracking-[-0.02em]",
                Tag === "h1" ? "text-hero" : "text-section"
              )}
            >
              {title}
            </Tag>
          </div>
        </div>
        {action}
      </div>
      <hr className="rule-fade mt-3" />
    </div>
  );
}
