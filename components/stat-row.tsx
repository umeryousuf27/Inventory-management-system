import { cn } from "@/lib/utils";

export type Stat = { label: string; value: string | number; hint?: string; alert?: boolean };

export function StatRow({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="rounded-xl border border-border bg-card p-5">
          <div className="text-[13px] text-muted-foreground">{s.label}</div>
          <div className={cn("mt-1 font-mono text-2xl font-medium leading-none tnum", s.alert && "text-primary")}>
            {s.value}
          </div>
          {s.hint && <div className="mt-2 text-[12px] text-muted-foreground">{s.hint}</div>}
        </div>
      ))}
    </div>
  );
}
