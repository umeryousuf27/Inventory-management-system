"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { Project, AppUser } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function MovementFilters({ projects, team }: { projects: Project[]; team: AppUser[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (!value || value === "all") next.delete(key);
    else next.set(key, value);
    router.push(`${pathname}?${next.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="grid gap-1.5">
        <Label>Project</Label>
        <Select value={params.get("project") ?? "all"} onValueChange={(v) => setParam("project", v)}>
          <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All projects</SelectItem>
            {projects.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-1.5">
        <Label>Person</Label>
        <Select value={params.get("person") ?? "all"} onValueChange={(v) => setParam("person", v)}>
          <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Everyone</SelectItem>
            {team.map((u) => <SelectItem key={u.id} value={u.id}>{u.full_name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-1.5">
        <Label>From</Label>
        <Input type="date" className="w-[150px]" defaultValue={params.get("from")?.slice(0, 10) ?? ""}
          onChange={(e) => setParam("from", e.target.value ? new Date(e.target.value).toISOString() : null)} />
      </div>
      <div className="grid gap-1.5">
        <Label>To</Label>
        <Input type="date" className="w-[150px]" defaultValue={params.get("to")?.slice(0, 10) ?? ""}
          onChange={(e) => {
            if (!e.target.value) { setParam("to", null); return; }
            const d = new Date(e.target.value); d.setHours(23, 59, 59, 999);
            setParam("to", d.toISOString());
          }} />
      </div>
      {(params.get("project") || params.get("person") || params.get("from") || params.get("to")) && (
        <Button variant="ghost" size="sm" onClick={() => router.push(pathname)}>Clear</Button>
      )}
    </div>
  );
}
