import { cn } from "@/lib/utils";
import { STATUS_LABEL, type UnitStatus } from "@/lib/constants";

const STYLE: Record<UnitStatus, string> = {
  available: "bg-emerald-50 text-emerald-700 border-emerald-200",
  reserved: "bg-primary/8 text-primary border-primary/20",
  sold: "bg-muted text-muted-foreground border-border",
};

export function StatusBadge({ status, className }: { status: UnitStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium", STYLE[status], className)}>
      {STATUS_LABEL[status]}
    </span>
  );
}
