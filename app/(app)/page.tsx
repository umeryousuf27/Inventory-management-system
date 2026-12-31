import Link from "next/link";
import { ArrowUpRight, Building2 } from "lucide-react";
import { getDashboard } from "@/lib/data";
import { PageHeader } from "@/components/page-header";
import { StatRow } from "@/components/stat-row";
import { Swatch } from "@/components/swatch";
import { StatusBadge } from "@/components/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fmtPrice, relTime } from "@/lib/format";
import { TYPE_SWATCH } from "@/lib/constants";

const ACTION_LABEL: Record<string, string> = {
  listed: "Listed", reserved: "Reserved", sold: "Sold", available: "Available", updated: "Updated",
};

export default async function DashboardPage() {
  const d = await getDashboard();
  const maxAvail = Math.max(1, ...d.byProject.map((p) => p.available));

  return (
    <>
      <PageHeader title="Dashboard" sub="Property inventory" />
      <div className="space-y-6 p-5 md:p-8">
        <StatRow
          stats={[
            { label: "Projects", value: d.totalProjects, hint: "societies / schemes" },
            { label: "Available", value: d.available, alert: d.available > 0, hint: "ready to sell" },
            { label: "Reserved", value: d.reserved },
            { label: "Sold", value: d.sold },
          ]}
        />

        <section>
          <SectionTitle title="Recently added" href="/inventory" />
          {d.recentUnits.length === 0 ? (
            <Empty>No properties yet. Add one, or use the mic.</Empty>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {d.recentUnits.map((u) => (
                <Link key={u.id} href={`/inventory/${u.id}`} className="group overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/40">
                  <Swatch type={u.type} />
                  <div className="p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="truncate text-sm font-medium">{u.size ?? TYPE_SWATCH[u.type].label}</div>
                      <StatusBadge status={u.status} />
                    </div>
                    <div className="mt-1 truncate text-[12px] text-muted-foreground">{u.project?.name ?? "—"}</div>
                    <div className="mt-1 font-mono text-xs tnum">{fmtPrice(u.price)}</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
          <Card>
            <CardHeader className="flex-row items-center justify-between border-b border-border">
              <CardTitle>Available by project</CardTitle>
              <Link href="/projects" className="text-[12px] font-medium text-primary hover:underline">Projects</Link>
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              {d.byProject.length === 0 ? (
                <Empty>No projects yet.</Empty>
              ) : d.byProject.map((p) => (
                <div key={p.id}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium">{p.name}</span>
                    <span className="font-mono text-xs text-muted-foreground tnum">{p.available} of {p.total}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary">
                    <div className="h-full rounded-full bg-primary/70" style={{ width: `${(p.available / maxAvail) * 100}%` }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between border-b border-border">
              <CardTitle>Recent activity</CardTitle>
              <Link href="/movements" className="text-[12px] font-medium text-primary hover:underline">Activity</Link>
            </CardHeader>
            <CardContent className="p-0">
              {d.recentActivity.length === 0 ? (
                <div className="p-5"><Empty>No activity yet.</Empty></div>
              ) : (
                <ul className="divide-y divide-border">
                  {d.recentActivity.map((a) => (
                    <li key={a.id} className="flex items-center gap-3 px-5 py-3">
                      <Badge variant={a.action === "sold" ? "out" : a.action === "reserved" ? "default" : "in"} className="w-18 justify-center">
                        {ACTION_LABEL[a.action] ?? a.action}
                      </Badge>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">
                          {a.unit?.size ?? ""} {a.unit ? TYPE_SWATCH[a.unit.type].label : ""} {a.unit?.unit_number ? `· ${a.unit.unit_number}` : ""}
                        </div>
                        <div className="text-[11px] text-muted-foreground">{a.performer?.full_name ?? "—"} · {relTime(a.created_at)}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {d.totalUnits === 0 && (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
              <Building2 className="h-7 w-7 text-muted-foreground" />
              <p className="text-sm font-medium">No properties yet</p>
              <p className="max-w-xs text-sm text-muted-foreground">
                Tap the mic and say &ldquo;Add a 240 sq.yd house in Metropolis, owner Ali 0300…&rdquo;, or add from the Inventory page.
              </p>
              <Link href="/inventory" className="mt-1 inline-flex items-center gap-1 text-[13px] font-medium text-primary hover:underline">
                Go to inventory <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}

function SectionTitle({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-[13px] font-medium text-muted-foreground">{title}</h2>
      {href && <Link href={href} className="text-[12px] font-medium text-primary hover:underline">View all</Link>}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">{children}</p>;
}
