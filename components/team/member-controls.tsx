"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ROLES, type Role } from "@/lib/constants";
import { updateMember } from "@/lib/actions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export function MemberControls({ id, role, isActive }: { id: string; role: Role; isActive: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);

  async function change(patch: { role?: Role; is_active?: boolean }) {
    setBusy(true);
    const res = await updateMember(id, patch);
    setBusy(false);
    if (!res.ok) { toast.error(res.error ?? "Could not update"); return; }
    toast.success("Updated");
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      <Select value={role} onValueChange={(v) => change({ role: v as Role })} disabled={busy}>
        <SelectTrigger className="h-8 w-[120px] text-xs"><SelectValue /></SelectTrigger>
        <SelectContent>
          {ROLES.map((r) => <SelectItem key={r} value={r} className="capitalize">{r}</SelectItem>)}
        </SelectContent>
      </Select>
      <Button size="sm" variant={isActive ? "outline" : "secondary"} disabled={busy} onClick={() => change({ is_active: !isActive })}>
        {isActive ? "Deactivate" : "Activate"}
      </Button>
    </div>
  );
}
