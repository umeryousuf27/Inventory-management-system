"use client";

import * as React from "react";
import {
  PROPERTY_TYPES, UNIT_STATUSES, SIZE_SUGGESTIONS, STATUS_LABEL, TYPE_SWATCH,
  type PropertyType, type UnitStatus,
} from "@/lib/constants";
import type { Project } from "@/lib/types";
import type { UnitInput } from "@/lib/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export type UnitForm = {
  type: PropertyType; size: string; project: string; tower: string; floor: string;
  unit_number: string; street: string; price: string;
  owner_name: string; owner_phone: string; owner_email: string; owner_whatsapp: string;
  status: UnitStatus; notes: string;
};

export const emptyUnitForm: UnitForm = {
  type: "house", size: "", project: "none", tower: "", floor: "", unit_number: "", street: "",
  price: "", owner_name: "", owner_phone: "", owner_email: "", owner_whatsapp: "", status: "available", notes: "",
};

export function toUnitInput(f: UnitForm): UnitInput {
  const t = (s: string) => (s.trim() ? s.trim() : null);
  return {
    type: f.type, size: t(f.size), project_id: f.project === "none" ? null : f.project,
    tower: t(f.tower), floor: t(f.floor), unit_number: t(f.unit_number), street: t(f.street),
    price: f.price.trim() ? Number(f.price) : null,
    owner_name: t(f.owner_name), owner_phone: t(f.owner_phone),
    owner_email: t(f.owner_email), owner_whatsapp: t(f.owner_whatsapp),
    status: f.status, notes: t(f.notes),
  };
}

export function UnitFields({
  value, set, projects,
}: {
  value: UnitForm; set: (patch: Partial<UnitForm>) => void; projects: Project[];
}) {
  return (
    <div className="grid gap-4">
      <datalist id="size-suggestions">
        {SIZE_SUGGESTIONS.map((s) => <option key={s} value={s} />)}
      </datalist>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Type">
          <Select value={value.type} onValueChange={(v) => set({ type: v as PropertyType })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{PROPERTY_TYPES.map((t) => <SelectItem key={t} value={t}>{TYPE_SWATCH[t].label}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="Size / category">
          <Input list="size-suggestions" value={value.size} onChange={(e) => set({ size: e.target.value })} placeholder="e.g. 240 sq.yd" />
        </Field>
      </div>

      <Field label="Project / society">
        <Select value={value.project} onValueChange={(v) => set({ project: v })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="none">No project</SelectItem>
            {projects.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </Field>

      <div className="grid grid-cols-3 gap-3">
        <Field label="Tower"><Input value={value.tower} onChange={(e) => set({ tower: e.target.value })} placeholder="B" /></Field>
        <Field label="Floor"><Input value={value.floor} onChange={(e) => set({ floor: e.target.value })} placeholder="5" /></Field>
        <Field label="Unit no."><Input value={value.unit_number} onChange={(e) => set({ unit_number: e.target.value })} placeholder="502" /></Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Street / block"><Input value={value.street} onChange={(e) => set({ street: e.target.value })} placeholder="Street 12" /></Field>
        <Field label="Price / demand"><Input type="number" min={0} value={value.price} onChange={(e) => set({ price: e.target.value })} placeholder="25000000" /></Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Owner name"><Input value={value.owner_name} onChange={(e) => set({ owner_name: e.target.value })} /></Field>
        <Field label="Owner phone"><Input value={value.owner_phone} onChange={(e) => set({ owner_phone: e.target.value })} placeholder="0300 1234567" /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Owner email"><Input type="email" value={value.owner_email} onChange={(e) => set({ owner_email: e.target.value })} /></Field>
        <Field label="Owner WhatsApp"><Input value={value.owner_whatsapp} onChange={(e) => set({ owner_whatsapp: e.target.value })} /></Field>
      </div>

      <Field label="Status">
        <Select value={value.status} onValueChange={(v) => set({ status: v as UnitStatus })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>{UNIT_STATUSES.map((s) => <SelectItem key={s} value={s}>{STATUS_LABEL[s]}</SelectItem>)}</SelectContent>
        </Select>
      </Field>

      <Field label="Notes"><Textarea value={value.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="optional" /></Field>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="grid gap-1.5"><Label>{label}</Label>{children}</div>;
}
