import { TYPE_SWATCH } from "@/lib/constants";
import type { PropertyType } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** Property type tile — the signature: a pressed material swatch per type. */
export function Swatch({
  type, label, className, height = 72,
}: {
  type: PropertyType; label?: string; className?: string; height?: number;
}) {
  const sw = TYPE_SWATCH[type] ?? TYPE_SWATCH.other;
  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{ height, background: sw.css }}
    >
      <span className="absolute left-2 bottom-2 rounded-md bg-rail/75 px-1.5 py-0.5 text-[10px] font-medium text-rail-foreground backdrop-blur-sm">
        {label ?? sw.label}
      </span>
    </div>
  );
}
