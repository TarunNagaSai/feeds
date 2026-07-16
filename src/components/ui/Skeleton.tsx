import { cn } from "@/lib/cn";

/**
 * Placeholder block. The pulse is decorative, so it's motion-safe only; the
 * layout it reserves is the part that matters and stays put either way.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "motion-safe:animate-pulse rounded-sm bg-surface-2",
        className
      )}
    />
  );
}

/**
 * Stand-in for a FeedCard. Mirrors the real card's structure — same aspect-video
 * media box, same body padding — so the feed doesn't reflow when items land.
 */
export function FeedCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-sm border border-border bg-surface">
      <Skeleton className="aspect-video w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="mt-1 h-3 w-1/2" />
      </div>
    </div>
  );
}

/** A grid of card skeletons matching FeedGrid's columns. */
export function FeedGridSkeleton({
  count = 6,
  columns = 3,
}: {
  count?: number;
  columns?: 2 | 3;
}) {
  return (
    <div
      className={
        columns === 2
          ? "grid grid-cols-1 gap-4 sm:grid-cols-2"
          : "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      }
      aria-hidden
    >
      {Array.from({ length: count }, (_, i) => (
        <FeedCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** Stand-in for a compact list row. */
function CompactRowSkeleton() {
  return (
    <div className="flex items-start gap-3 border-b border-border py-3">
      <Skeleton className="mt-1.5 h-9 w-[3px] rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
  );
}

/**
 * Holds the exact shape of the home feed's lead layout (hero + 2 features + 6
 * compact rows) so nothing shifts when the real items arrive.
 */
export function TopPicksSkeleton() {
  return (
    <div aria-hidden>
      <div className="flex flex-col overflow-hidden rounded-sm border border-border bg-surface sm:flex-row">
        <Skeleton className="aspect-video w-full rounded-none sm:aspect-auto sm:w-1/2" />
        <div className="flex flex-1 flex-col justify-center gap-3 p-5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-7 w-full" />
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <div className="mt-4">
        <FeedGridSkeleton count={2} columns={2} />
      </div>
      <div className="mt-8 border-t border-border sm:grid sm:grid-cols-2 sm:gap-x-8">
        {Array.from({ length: 6 }, (_, i) => (
          <CompactRowSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
