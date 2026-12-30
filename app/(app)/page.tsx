import Link from "next/link";
import { ArrowUpRight, PackagePlus } from "lucide-react";
import { getDashboard } from "@/lib/data";
import { PageHeader } from "@/components/page-header";
import { StatRow } from "@/components/stat-row";
import { Swatch } from "@/components/swatch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fmtQty, relTime, fillFraction } from "@/lib/format";

export default async function DashboardPage() {
  const d = await getDashboard();
  const maxCount = Math.max(1, ...d.byProject.map((p) => p.count));

  return (
    <>
      <PageHeader title="Dashboard" sub="Material Control" />
      <div className="space-y-6 p-5 md:p-8">
        <StatRow
          stats={[
            { label: "Total Items", value: d.totalItems },
            { label: "Low Stock", value: d.lowStock.length, alert: d.lowStock.length > 0, hint: "below threshold" },
            { label: "Moved Today", value: d.movedToday, hint: `${d.movedIn} in · ${d.movedOut} out` },
            { label: "Active Crew", value: d.crew, hint: "logging stock" },
          ]}
        />

        {/* Low stock — the swatch signature */}
        <section>
          <SectionTitle title="Needs reorder" hint={`${d.lowStock.length} items`} href="/inventory?level=low" />
          {d.lowStock.length === 0 ? (
            <Empty>Everything is above its threshold.</Empty>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {d.lowStock.slice(0, 8).map((i) => (
                <Link key={i.id} href={`/inventory/${i.id}`} className="group overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary">
                  <Swatch category={i.category} fill={fillFraction(i)} percent={Math.round(fillFraction(i) * 100)} low />
                  <div className="p-3">
                    <div className="truncate text-sm font-semibold">{i.name}</div>
                    <div className="mt-1 flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                      <span className="capitalize">{i.category}</span>
                      <span className="tnum">{fmtQty(i.quantity)} {i.unit}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          {/* Stock by project — fixed-scale bars */}
          <Card>
            <CardHeader className="flex-row items-center justify-between border-b border-border">
              <CardTitle className="text-base">Stock by project</CardTitle>
              <Link href="/projects" className="font-mono text-[10px] uppercase tracking-wider text-primary hover:underline">Projects</Link>
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              {d.byProject.length === 0 ? (
                <Empty>No projects yet.</Empty>
              ) : d.byProject.map((p) => (
                <div key={p.id}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium">{p.name}</span>
                    <span className="font-mono text-xs text-muted-foreground tnum">
                      {p.count} items{p.low > 0 && <span className="text-destructive"> · {p.low} low</span>}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-sm border border-border bg-background">
                    <div className="h-full bg-rail" style={{ width: `${(p.count / maxCount) * 100}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recent movements — ledger */}
          <Card>
            <CardHeader className="flex-row items-center justify-between border-b border-border">
              <CardTitle className="text-base">Recent movements</CardTitle>
              <Link href="/movements" className="font-mono text-[10px] uppercase tracking-wider text-primary hover:underline">Ledger</Link>
            </CardHeader>
            <CardContent className="p-0">
              {d.recent.length === 0 ? (
                <div className="p-5"><Empty>No movements logged yet.</Empty></div>
              ) : (
                <ul className="divide-y divide-border">
                  {d.recent.map((m) => (
                    <li key={m.id} className="flex items-center gap-3 px-5 py-3">
                      <Badge variant={m.type === "out" ? "out" : "in"} className="w-11 justify-center">
                        {m.type === "out" ? "OUT" : m.type === "in" ? "IN" : "ADJ"}
                      </Badge>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">
                          {m.type === "out" ? "−" : "+"}{fmtQty(m.quantity)} {m.item?.unit} {m.item?.name}
                        </div>
                        <div className="font-mono text-[11px] text-muted-foreground">
                          {m.performer?.full_name ?? "—"} · {relTime(m.created_at)}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {d.totalItems === 0 && (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
              <PackagePlus className="h-7 w-7 text-muted-foreground" />
              <p className="text-sm font-medium">No stock yet</p>
              <p className="max-w-xs text-sm text-muted-foreground">
                Tap the mic and say &ldquo;Add 5 bags cement to Chapal Courtyard 3&rdquo;, or add items from the Inventory page.
              </p>
              <Link href="/inventory" className="mt-1 inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-primary hover:underline">
                Go to inventory <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}

function SectionTitle({ title, hint, href }: { title: string; hint?: string; href?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{title}{hint && <span className="ml-2 text-muted-foreground/70">{hint}</span>}</h2>
      {href && <Link href={href} className="font-mono text-[10px] uppercase tracking-wider text-primary hover:underline">View all</Link>}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-md border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">{children}</p>;
}
