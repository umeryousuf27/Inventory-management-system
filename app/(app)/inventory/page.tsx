import Link from "next/link";
import { getItems, getProjects } from "@/lib/data";
import { stockLevel, fmtQty, fillFraction } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { InventoryFilters } from "@/components/inventory/filters";
import { AddItemDialog } from "@/components/inventory/add-item-dialog";
import { Swatch } from "@/components/swatch";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: { project?: string; category?: string; q?: string; level?: string };
}) {
  const [items, projects] = await Promise.all([
    getItems({ project: searchParams.project, category: searchParams.category, q: searchParams.q }),
    getProjects(),
  ]);
  const rows = searchParams.level === "low" ? items.filter((i) => stockLevel(i) !== "ok") : items;

  return (
    <>
      <PageHeader title="Inventory" sub={`${rows.length} items`}>
        <AddItemDialog projects={projects} />
      </PageHeader>

      <div className="space-y-4 p-5 md:p-8">
        <InventoryFilters projects={projects} />

        {rows.length === 0 ? (
          <p className="rounded-md border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
            No items match. Add one, or use the mic to log stock by voice.
          </p>
        ) : (
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-14"></TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Project</TableHead>
                  <TableHead className="text-right">On hand</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((i) => {
                  const level = stockLevel(i);
                  return (
                    <TableRow key={i.id} className="cursor-pointer">
                      <TableCell className="py-2">
                        <Link href={`/inventory/${i.id}`} className="block">
                          <div className="w-10 overflow-hidden rounded-sm">
                            <Swatch category={i.category} fill={fillFraction(i)} height={34} />
                          </div>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/inventory/${i.id}`} className="font-medium hover:text-primary">{i.name}</Link>
                      </TableCell>
                      <TableCell className="capitalize text-muted-foreground">{i.category}</TableCell>
                      <TableCell className="text-muted-foreground">{i.project?.name ?? "—"}</TableCell>
                      <TableCell className="text-right font-mono tnum">{fmtQty(i.quantity)} <span className="text-muted-foreground">{i.unit}</span></TableCell>
                      <TableCell className="text-right">
                        {level === "empty" ? <Badge variant="destructive">Empty</Badge>
                          : level === "low" ? <Badge variant="destructive">Low</Badge>
                          : <Badge variant="outline">OK</Badge>}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </>
  );
}
