"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { UNIT_STATUSES, STATUS_LABEL, type UnitStatus } from "@/lib/constants";
import { setUnitStatus } from "@/lib/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function StatusControl({ unitId, current }: { unitId: string; current: UnitStatus }) {
  const router = useRouter();
  const [note, setNote] = React.useState("");
  const [busy, setBusy] = React.useState<UnitStatus | null>(null);

  async function change(status: UnitStatus) {
    if (status === current) return;
    setBusy(status);
    const res = await setUnitStatus(unitId, status, note || null);
    setBusy(null);
    if (!res.ok) { toast.error(res.error ?? "Could not update"); return; }
    toast.success(`Marked ${STATUS_LABEL[status]}`);
    setNote("");
    router.refresh();
  }

  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-3 gap-2">
        {UNIT_STATUSES.map((s) => (
          <Button
            key={s}
            variant={s === current ? "default" : "outline"}
            disabled={busy !== null || s === current}
            onClick={() => change(s)}
          >
            {busy === s ? <Loader2 className="animate-spin" /> : STATUS_LABEL[s]}
          </Button>
        ))}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="status-note">Note</Label>
        <Input id="status-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="optional — e.g. token received" />
      </div>
    </div>
  );
}
