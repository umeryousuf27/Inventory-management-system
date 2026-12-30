"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { updateOrg } from "@/lib/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function OrgForm({ name, canEdit }: { name: string; canEdit: boolean }) {
  const router = useRouter();
  const [saving, setSaving] = React.useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const next = String(form.get("name") || "").trim();
    if (!next) { toast.error("Name can't be empty"); return; }
    setSaving(true);
    const res = await updateOrg({ name: next });
    setSaving(false);
    if (!res.ok) { toast.error(res.error ?? "Could not save"); return; }
    toast.success("Saved");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-sm gap-4">
      <div className="grid gap-1.5">
        <Label htmlFor="name">Organization name</Label>
        <Input id="name" name="name" defaultValue={name} disabled={!canEdit} />
      </div>
      {canEdit && <Button type="submit" disabled={saving} className="w-fit">{saving && <Loader2 className="animate-spin" />} Save</Button>}
    </form>
  );
}
