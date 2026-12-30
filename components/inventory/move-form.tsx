"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowDownToLine, ArrowUpFromLine, Loader2 } from "lucide-react";
import { recordMovement } from "@/lib/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function MoveForm({ itemId, unit }: { itemId: string; unit: string }) {
  const router = useRouter();
  const [qty, setQty] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [busy, setBusy] = React.useState<"in" | "out" | null>(null);

  async function submit(type: "in" | "out") {
    const quantity = Number(qty);
    if (!quantity || quantity <= 0) { toast.error("Enter a quantity"); return; }
    setBusy(type);
    const res = await recordMovement({ item_id: itemId, type, quantity, notes: notes || null });
    setBusy(null);
    if (!res.ok) { toast.error(res.error ?? "Could not record"); return; }
    toast.success(`${type === "in" ? "Added" : "Removed"} ${quantity} ${unit}`);
    setQty(""); setNotes("");
    router.refresh();
  }

  return (
    <div className="grid gap-3">
      <div className="grid gap-1.5">
        <Label htmlFor="move-qty">Quantity ({unit})</Label>
        <Input id="move-qty" type="number" min={0} value={qty} onChange={(e) => setQty(e.target.value)} placeholder="0" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="move-notes">Note</Label>
        <Input id="move-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="optional" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button onClick={() => submit("in")} disabled={busy !== null}>
          {busy === "in" ? <Loader2 className="animate-spin" /> : <ArrowDownToLine />} Stock in
        </Button>
        <Button variant="destructive" onClick={() => submit("out")} disabled={busy !== null}>
          {busy === "out" ? <Loader2 className="animate-spin" /> : <ArrowUpFromLine />} Stock out
        </Button>
      </div>
    </div>
  );
}
