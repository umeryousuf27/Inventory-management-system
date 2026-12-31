import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Phone, Mail, MessageCircle, Lock } from "lucide-react";
import { getUnit, getProjects } from "@/lib/data";
import { fmtPrice, unitLocation, relTime } from "@/lib/format";
import { TYPE_SWATCH, STATUS_LABEL } from "@/lib/constants";
import { Swatch } from "@/components/swatch";
import { StatusBadge } from "@/components/status-badge";
import { StatusControl } from "@/components/inventory/move-form";
import { EditUnitDialog } from "@/components/inventory/edit-item-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function UnitDetailPage({ params }: { params: { id: string } }) {
  const [data, projects] = await Promise.all([getUnit(params.id), getProjects()]);
  if (!data) notFound();
  const { unit, activity } = data;
  const hasOwner = unit.owner_name || unit.owner_phone;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 md:px-8">
        <Link href="/inventory" className="inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4" /> Inventory
        </Link>
        <EditUnitDialog unit={unit} projects={projects} />
      </div>

      <div className="grid gap-6 p-5 md:grid-cols-[340px_1fr] md:p-8">
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <Swatch type={unit.type} height={120} />
            <CardContent className="pt-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h1 className="text-xl font-medium leading-tight">{unit.size ?? TYPE_SWATCH[unit.type].label}</h1>
                  <p className="mt-0.5 text-[12px] text-muted-foreground">
                    {TYPE_SWATCH[unit.type].label} · {unit.project?.name ?? "No project"}
                  </p>
                </div>
                <StatusBadge status={unit.status} />
              </div>
              <div className="mt-4 font-mono text-2xl font-medium tnum">{fmtPrice(unit.price)}</div>
              <p className="mt-2 text-sm text-muted-foreground">{unitLocation(unit)}</p>
              {unit.notes && <p className="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">{unit.notes}</p>}
            </CardContent>
          </Card>

          {/* owner contact — gated server-side (null for members) */}
          <Card>
            <CardHeader className="border-b border-border"><CardTitle className="text-base">Owner</CardTitle></CardHeader>
            <CardContent className="pt-5">
              {hasOwner ? (
                <div className="space-y-2 text-sm">
                  {unit.owner_name && <div className="font-medium">{unit.owner_name}</div>}
                  {unit.owner_phone && <a href={`tel:${unit.owner_phone}`} className="flex items-center gap-2 text-muted-foreground hover:text-foreground"><Phone className="h-3.5 w-3.5" />{unit.owner_phone}</a>}
                  {unit.owner_whatsapp && <a href={`https://wa.me/${unit.owner_whatsapp.replace(/[^0-9]/g, "")}`} className="flex items-center gap-2 text-muted-foreground hover:text-foreground"><MessageCircle className="h-3.5 w-3.5" />{unit.owner_whatsapp}</a>}
                  {unit.owner_email && <a href={`mailto:${unit.owner_email}`} className="flex items-center gap-2 text-muted-foreground hover:text-foreground"><Mail className="h-3.5 w-3.5" />{unit.owner_email}</a>}
                </div>
              ) : (
                <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground"><Lock className="h-3.5 w-3.5" /> Owner contact is visible to owners & managers.</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border"><CardTitle className="text-base">Status</CardTitle></CardHeader>
            <CardContent className="pt-5"><StatusControl unitId={unit.id} current={unit.status} /></CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="border-b border-border"><CardTitle className="text-base">Activity</CardTitle></CardHeader>
          <CardContent className="p-0">
            {activity.length === 0 ? (
              <p className="p-6 text-center text-sm text-muted-foreground">No activity yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>When</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>By</TableHead>
                    <TableHead>Note</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activity.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell className="whitespace-nowrap font-mono text-xs text-muted-foreground">{relTime(a.created_at)}</TableCell>
                      <TableCell><Badge variant={a.action === "sold" ? "out" : a.action === "reserved" ? "default" : "in"}>{(STATUS_LABEL as Record<string, string>)[a.action] ?? a.action}</Badge></TableCell>
                      <TableCell>{a.performer?.full_name ?? "—"}</TableCell>
                      <TableCell className="text-muted-foreground">{a.note ?? ""}</TableCell>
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
