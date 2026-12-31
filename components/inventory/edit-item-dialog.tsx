"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Pencil, Loader2 } from "lucide-react";
import type { Project, UnitWithProject } from "@/lib/types";
import { updateUnit } from "@/lib/actions";
import { UnitFields, toUnitInput, type UnitForm } from "@/components/inventory/unit-form";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

function unitToForm(u: UnitWithProject): UnitForm {
  return {
    type: u.type, size: u.size ?? "", project: u.project_id ?? "none",
    tower: u.tower ?? "", floor: u.floor ?? "", unit_number: u.unit_number ?? "", street: u.street ?? "",
    price: u.price != null ? String(u.price) : "",
    owner_name: u.owner_name ?? "", owner_phone: u.owner_phone ?? "",
    owner_email: u.owner_email ?? "", owner_whatsapp: u.owner_whatsapp ?? "",
    status: u.status, notes: u.notes ?? "",
  };
}

export function EditUnitDialog({ unit, projects }: { unit: UnitWithProject; projects: Project[] }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState<UnitForm>(() => unitToForm(unit));
  const set = (patch: Partial<UnitForm>) => setForm((f) => ({ ...f, ...patch }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await updateUnit(unit.id, toUnitInput(form));
    setSaving(false);
    if (!res.ok) { toast.error(res.error ?? "Could not save"); return; }
    toast.success("Property updated");
    setOpen(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm"><Pencil className="h-4 w-4" /> Edit</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit property</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit}>
          <UnitFields value={form} set={set} projects={projects} />
          <DialogFooter className="mt-4">
            <Button type="submit" disabled={saving}>{saving && <Loader2 className="animate-spin" />} Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
