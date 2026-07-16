import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 px-6 py-16 text-center",
        className
      )}
    >
      {Icon && (
        <div className="flex size-14 items-center justify-center rounded-sm border border-border bg-surface-2 text-muted">
          <Icon className="size-7" aria-hidden="true" />
        </div>
      )}
      <div className="space-y-1">
        <h3 className="font-display text-lead font-semibold tracking-[-0.02em] text-foreground">
          {title}
        </h3>
        {description && (
          <p className="text-sm text-muted max-w-sm mx-auto">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}
