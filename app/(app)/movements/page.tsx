import Link from "next/link";
import { getActivity, getProjects, getTeam } from "@/lib/data";
import { relTime } from "@/lib/format";
import { TYPE_SWATCH } from "@/lib/constants";
import { PageHeader } from "@/components/page-header";
import { MovementFilters } from "@/components/movements/filters";
import { ExportButton } from "@/components/movements/export-button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const ACTION_LABEL: Record<string, string> = {
  listed: "Listed", reserved: "Reserved", sold: "Sold", available: "Available", updated: "Updated",
};

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: { project?: string; person?: string; from?: string; to?: string };
}) {
  const [rows, projects, team] = await Promise.all([getActivity(searchParams), getProjects(), getTeam()]);

  return (
    <>
      <PageHeader title="Activity" sub={`${rows.length} logged`}>
        <ExportButton rows={rows} />
      </PageHeader>

      <div className="space-y-4 p-5 md:p-8">
        <MovementFilters projects={projects} team={team} />

        {rows.length === 0 ? (
          <p className="rounded-md border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
            No activity matches these filters.
          </p>
        ) : (
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>When</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>By</TableHead>
                  <TableHead>Note</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="whitespace-nowrap font-mono text-xs text-muted-foreground">{relTime(a.created_at)}</TableCell>
                    <TableCell><Badge variant={a.action === "sold" ? "out" : a.action === "reserved" ? "default" : "in"}>{ACTION_LABEL[a.action] ?? a.action}</Badge></TableCell>
                    <TableCell>
                      {a.unit ? (
                        <Link href={`/inventory/${a.unit.id}`} className="font-medium hover:text-primary">
                          {a.unit.size ?? TYPE_SWATCH[a.unit.type].label}{a.unit.unit_number ? ` · ${a.unit.unit_number}` : ""}
                        </Link>
                      ) : "—"}
                    </TableCell>
                    <TableCell>{a.performer?.full_name ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{a.note ?? ""}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </>
  );
}
