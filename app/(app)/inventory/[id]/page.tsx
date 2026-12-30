import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getItem, getProjects } from "@/lib/data";
import { stockLevel, fmtQty, fillFraction, relTime } from "@/lib/format";
import { Swatch } from "@/components/swatch";
import { MoveForm } from "@/components/inventory/move-form";
import { EditItemDialog } from "@/components/inventory/edit-item-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function ItemDetailPage({ params }: { params: { id: string } }) {
  const [data, projects] = await Promise.all([getItem(params.id), getProjects()]);
  if (!data) notFound();
  const { item, movements } = data;
  const level = stockLevel(item);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 md:px-8">
        <Link href="/inventory" className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4" /> Inventory
        </Link>
        <EditItemDialog item={item} projects={projects} />
      </div>

      <div className="grid gap-6 p-5 md:grid-cols-[320px_1fr] md:p-8">
        {/* left: identity + move */}
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <Swatch
              category={item.category}
              fill={fillFraction(item)}
              percent={Math.round(fillFraction(item) * 100)}
              low={level !== "ok"}
              height={120}
            />
            <CardContent className="pt-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h1 className="text-xl font-bold leading-tight">{item.name}</h1>
                  <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground capitalize">
                    {item.category} · {item.project?.name ?? "No project"}
                  </p>
                </div>
                {level === "ok" ? <Badge variant="outline">OK</Badge> : <Badge variant="destructive">{level === "empty" ? "Empty" : "Low"}</Badge>}
              </div>
              <div className="mt-4 flex items-end gap-2">
                <span className="font-mono text-4xl font-semibold leading-none tnum">{fmtQty(item.quantity)}</span>
                <span className="mb-0.5 text-sm text-muted-foreground">{item.unit} on hand</span>
              </div>
              <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                Reorder at {fmtQty(item.min_threshold)} {item.unit}
              </p>
              {item.notes && <p className="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">{item.notes}</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border"><CardTitle className="text-base">Log movement</CardTitle></CardHeader>
            <CardContent className="pt-5">
              <MoveForm itemId={item.id} unit={item.unit} />
            </CardContent>
          </Card>
        </div>

        {/* right: history */}
        <Card>
          <CardHeader className="border-b border-border"><CardTitle className="text-base">Movement history</CardTitle></CardHeader>
          <CardContent className="p-0">
            {movements.length === 0 ? (
              <p className="p-6 text-center text-sm text-muted-foreground">No movements yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>When</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead>By</TableHead>
                    <TableHead>Note</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {movements.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="whitespace-nowrap font-mono text-xs text-muted-foreground">{relTime(m.created_at)}</TableCell>
                      <TableCell><Badge variant={m.type === "out" ? "out" : "in"}>{m.type.toUpperCase()}</Badge></TableCell>
                      <TableCell className="text-right font-mono tnum">{m.type === "out" ? "−" : "+"}{fmtQty(m.quantity)}</TableCell>
                      <TableCell>{m.performer?.full_name ?? "—"}</TableCell>
                      <TableCell className="text-muted-foreground">{m.notes ?? ""}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
