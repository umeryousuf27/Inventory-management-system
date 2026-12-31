"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toCsv } from "@/lib/format";
import type { ActivityRow } from "@/lib/types";

export function ExportButton({ rows }: { rows: ActivityRow[] }) {
  function onExport() {
    const data = rows.map((a) => ({
      date: new Date(a.created_at).toISOString(),
      action: a.action,
      type: a.unit?.type ?? "",
      size: a.unit?.size ?? "",
      unit_no: a.unit?.unit_number ?? "",
      person: a.performer?.full_name ?? "",
      note: a.note ?? "",
    }));
    const csv = toCsv(data, ["date", "action", "type", "size", "unit_no", "person", "note"]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `activity-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Button size="sm" variant="outline" onClick={onExport} disabled={rows.length === 0}>
      <Download className="h-4 w-4" /> Export CSV
    </Button>
  );
}
