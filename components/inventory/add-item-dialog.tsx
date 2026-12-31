"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Loader2 } from "lucide-react";
import type { Project } from "@/lib/types";
import { addUnit } from "@/lib/actions";
import { UnitFields, emptyUnitForm, toUnitInput, type UnitForm } from "@/components/inventory/unit-form";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function AddUnitDialog({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState<UnitForm>(emptyUnitForm);
  const set = (patch: Partial<UnitForm>) => setForm((f) => ({ ...f, ...patch }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await addUnit(toUnitInput(form));
    setSaving(false);
    if (!res.ok) { toast.error(res.error ?? "Could not add unit"); return; }
    toast.success("Property added");
    setForm(emptyUnitForm);
    setOpen(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm"><Plus className="h-4 w-4" /> Add property</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New property</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit}>
          <UnitFields value={form} set={set} projects={projects} />
          <DialogFooter className="mt-4">
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="animate-spin" />} Add property
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
