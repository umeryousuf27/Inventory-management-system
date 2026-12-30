"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toCsv } from "@/lib/format";
import type { MovementRow } from "@/lib/types";

export function ExportButton({ rows }: { rows: MovementRow[] }) {
  function onExport() {
    const data = rows.map((m) => ({
      date: new Date(m.created_at).toISOString(),
      type: m.type,
      item: m.item?.name ?? "",
      quantity: (m.type === "out" ? -m.quantity : m.quantity).toString(),
      unit: m.item?.unit ?? "",
      person: m.performer?.full_name ?? "",
      note: m.notes ?? "",
    }));
    const csv = toCsv(data, ["date", "type", "item", "quantity", "unit", "person", "note"]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `movements-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Button size="sm" variant="outline" onClick={onExport} disabled={rows.length === 0}>
      <Download className="h-4 w-4" /> Export CSV
    </Button>
  );
}
