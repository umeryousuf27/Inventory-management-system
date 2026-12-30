"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Pencil, Loader2 } from "lucide-react";
import type { Project } from "@/lib/types";
import { createProject, updateProject } from "@/lib/actions";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function ProjectDialog({ project }: { project?: Project }) {
  const router = useRouter();
  const editing = !!project;
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [status, setStatus] = React.useState(project?.status ?? "active");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") || "").trim();
    const location = String(form.get("location") || "") || null;
    if (!name) { toast.error("Name the project"); return; }
    setSaving(true);
    const res = editing
      ? await updateProject(project.id, { name, location, status })
      : await createProject({ name, location });
    setSaving(false);
    if (!res.ok) { toast.error(res.error ?? "Could not save"); return; }
    toast.success(editing ? "Project updated" : "Project created");
    setOpen(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {editing
          ? <Button variant="outline" size="sm"><Pencil className="h-4 w-4" /> Edit</Button>
          : <Button size="sm"><Plus className="h-4 w-4" /> New project</Button>}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle className="font-mono text-sm uppercase tracking-wider">{editing ? "Edit project" : "New project"}</DialogTitle></DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" defaultValue={project?.name} placeholder="e.g. Chapal Courtyard 3" required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="location">Location</Label>
            <Input id="location" name="location" defaultValue={project?.location ?? ""} placeholder="e.g. Deira, Dubai" />
          </div>
          {editing && (
            <div className="grid gap-1.5">
              <Label>Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="on_hold">On hold</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <DialogFooter>
            <Button type="submit" disabled={saving}>{saving && <Loader2 className="animate-spin" />} {editing ? "Save" : "Create"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
