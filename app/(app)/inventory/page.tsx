import Link from "next/link";
import { getUnits, getProjects } from "@/lib/data";
import { fmtPrice, unitLocation } from "@/lib/format";
import { TYPE_SWATCH } from "@/lib/constants";
import { PageHeader } from "@/components/page-header";
import { InventoryFilters } from "@/components/inventory/filters";
import { AddUnitDialog } from "@/components/inventory/add-item-dialog";
import { Swatch } from "@/components/swatch";
import { StatusBadge } from "@/components/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: { project?: string; type?: string; status?: string; q?: string };
}) {
  const [units, projects] = await Promise.all([getUnits(searchParams), getProjects()]);

  return (
    <>
      <PageHeader title="Inventory" sub={`${units.length} properties`}>
        <AddUnitDialog projects={projects} />
      </PageHeader>

      <div className="space-y-4 p-5 md:p-8">
        <InventoryFilters projects={projects} />

        {units.length === 0 ? (
          <p className="rounded-md border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
            No properties match. Add one, or use the mic to list by voice.
          </p>
        ) : (
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-14"></TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Project</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {units.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="py-2">
                      <Link href={`/inventory/${u.id}`} className="block">
                        <div className="w-10 overflow-hidden rounded-sm"><Swatch type={u.type} label="" height={34} /></div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/inventory/${u.id}`} className="font-medium hover:text-primary">
                        {u.size ?? TYPE_SWATCH[u.type].label}
                      </Link>
                      <div className="text-[12px] text-muted-foreground">{TYPE_SWATCH[u.type].label}</div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{u.project?.name ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">{unitLocation(u)}</TableCell>
                    <TableCell className="text-right font-mono tnum">{fmtPrice(u.price)}</TableCell>
                    <TableCell className="text-muted-foreground">{u.owner_name ?? <span className="font-mono text-xs">hidden</span>}</TableCell>
                    <TableCell className="text-right"><StatusBadge status={u.status} /></TableCell>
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
