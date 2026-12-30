import Link from "next/link";
import { getMovements, getProjects, getTeam } from "@/lib/data";
import { fmtQty, relTime } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { MovementFilters } from "@/components/movements/filters";
import { ExportButton } from "@/components/movements/export-button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function MovementsPage({
  searchParams,
}: {
  searchParams: { project?: string; person?: string; from?: string; to?: string };
}) {
  const [rows, projects, team] = await Promise.all([
    getMovements(searchParams),
    getProjects(),
    getTeam(),
  ]);

  return (
    <>
      <PageHeader title="Movements" sub={`${rows.length} logged`}>
        <ExportButton rows={rows} />
      </PageHeader>

      <div className="space-y-4 p-5 md:p-8">
        <MovementFilters projects={projects} team={team} />

        {rows.length === 0 ? (
          <p className="rounded-md border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
            No movements match these filters.
          </p>
        ) : (
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>When</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead>By</TableHead>
                  <TableHead>Note</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="whitespace-nowrap font-mono text-xs text-muted-foreground">{relTime(m.created_at)}</TableCell>
                    <TableCell><Badge variant={m.type === "out" ? "out" : "in"}>{m.type.toUpperCase()}</Badge></TableCell>
                    <TableCell>
                      {m.item ? (
                        <Link href={`/inventory/${m.item.id}`} className="font-medium hover:text-primary">{m.item.name}</Link>
                      ) : "—"}
                    </TableCell>
                    <TableCell className="text-right font-mono tnum">
                      {m.type === "out" ? "−" : "+"}{fmtQty(m.quantity)} <span className="text-muted-foreground">{m.item?.unit}</span>
                    </TableCell>
                    <TableCell>{m.performer?.full_name ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{m.notes ?? ""}</TableCell>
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
