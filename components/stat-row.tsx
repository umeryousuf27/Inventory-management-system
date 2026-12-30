import { cn } from "@/lib/utils";

export type Stat = { label: string; value: string | number; hint?: string; alert?: boolean };

export function StatRow({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="rounded-lg border border-border bg-rail p-4 text-rail-foreground">
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-rail-muted">{s.label}</div>
          <div className={cn("mt-2 font-mono text-3xl font-semibold leading-none tnum", s.alert && "text-primary")}>
            {s.value}
          </div>
          {s.hint && <div className="mt-2 font-mono text-[11px] text-rail-muted">{s.hint}</div>}
        </div>
      ))}
    </div>
  );
}
