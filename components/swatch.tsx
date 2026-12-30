import { CATEGORY_SWATCH } from "@/lib/constants";
import type { Category } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** Material sample swatch — the Spec Board signature. Fill height encodes stock level. */
export function Swatch({
  category, fill, percent, low, className, height = 76,
}: {
  category: Category; fill: number; percent?: number; low?: boolean; className?: string; height?: number;
}) {
  const sw = CATEGORY_SWATCH[category] ?? CATEGORY_SWATCH.other;
  const emptyPct = Math.round((1 - Math.max(0, Math.min(1, fill))) * 100);
  return (
    <div
      className={cn("relative overflow-hidden border-b border-border", low && "animate-flash-alert", className)}
      style={{ height, background: sw.css }}
    >
      <div className="swatch-fill" style={{ height: `${emptyPct}%` }} />
      {low && (
        <span className="absolute left-2 top-2 rounded-sm bg-destructive px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-destructive-foreground">
          Low
        </span>
      )}
      {percent != null && (
        <span className="absolute right-2 top-2 rounded-sm bg-rail/90 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-rail-foreground">
          {percent}%
        </span>
      )}
    </div>
  );
}
