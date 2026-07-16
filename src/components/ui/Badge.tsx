import { cn } from "@/lib/cn";

/** Small label. Pass inline `style` for category-colored variants. */
export function Badge({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-label font-medium",
        className
      )}
      {...props}
    />
  );
}
