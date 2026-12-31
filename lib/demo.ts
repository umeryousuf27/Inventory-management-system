// Demo mode: active when no Supabase project is configured, so the UI can be
// explored with a dummy admin + sample data. Writes are disabled (nothing to persist to).
import type { AppUser, Organization, Project, UnitWithProject, ActivityRow } from "@/lib/types";
import type { PropertyType, UnitStatus, ActivityAction } from "@/lib/constants";

export const isDemo = !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const DEMO_NOTICE = "Demo mode — connect Supabase to save changes.";

const ago = (mins: number) => new Date(Date.now() - mins * 60000).toISOString();

export const demoOrg: Organization = {
  id: "demo-org", name: "H&D Store", slug: "h-d-store", created_at: ago(60 * 24 * 90),
};

export const demoUser: AppUser = {
  id: "demo-admin", org_id: "demo-org", full_name: "Demo Admin",
  email: "admin@hd-store.app", phone: "+92 300 0000000", role: "owner",
  is_active: true, created_at: ago(60 * 24 * 90),
};

export const demoTeam: AppUser[] = [
  demoUser,
  { id: "u2", org_id: "demo-org", full_name: "Rashid Mehmood", email: "rashid@hd-store.app", phone: "+92 300 1112222", role: "manager", is_active: true, created_at: ago(60 * 24 * 60) },
  { id: "u3", org_id: "demo-org", full_name: "Sana Fatima", email: "sana@hd-store.app", phone: "+92 321 3334444", role: "member", is_active: true, created_at: ago(60 * 24 * 30) },
  { id: "u4", org_id: "demo-org", full_name: "Ahmed Khan", email: "ahmed@hd-store.app", phone: "+92 333 5556666", role: "member", is_active: true, created_at: ago(60 * 24 * 14) },
];

export const demoProjects: Project[] = [
  { id: "p1", org_id: "demo-org", name: "Metropolis Residency", location: "Scheme 33, Karachi", status: "active", created_at: ago(60 * 24 * 80) },
  { id: "p2", org_id: "demo-org", name: "DHA Phase 6", location: "Defence, Karachi", status: "active", created_at: ago(60 * 24 * 50) },
  { id: "p3", org_id: "demo-org", name: "Capital Society", location: "Scheme 33, Karachi", status: "active", created_at: ago(60 * 24 * 20) },
];

const projName = (id: string) => {
  const p = demoProjects.find((x) => x.id === id);
  return p ? { id: p.id, name: p.name } : null;
};

type U = {
  id: string; projectId: string; type: PropertyType; size: string; status: UnitStatus;
  tower?: string; floor?: string; unit?: string; street?: string; price: number;
  owner: string; phone: string; mins: number;
};

const SRC: U[] = [
  { id: "n1", projectId: "p1", type: "flat", size: "3 Bed D/D", status: "available", tower: "B", floor: "5", unit: "502", price: 25000000, owner: "Imran Sheikh", phone: "03001234567", mins: 60 * 2 },
  { id: "n2", projectId: "p1", type: "flat", size: "2 Bed D/D", status: "reserved", tower: "A", floor: "3", unit: "301", price: 18500000, owner: "Nadia Qureshi", phone: "03111234567", mins: 60 * 20 },
  { id: "n3", projectId: "p1", type: "flat", size: "3 Bed D/D", status: "available", tower: "C", floor: "8", unit: "805", price: 27500000, owner: "Bilal Ahmed", phone: "03211234567", mins: 60 * 30 },
  { id: "n4", projectId: "p2", type: "house", size: "500 sq.yd", status: "available", street: "Street 12", price: 120000000, owner: "Kamran Ali", phone: "03331234567", mins: 60 * 5 },
  { id: "n5", projectId: "p2", type: "house", size: "240 sq.yd", status: "sold", street: "Street 7", price: 65000000, owner: "Faisal Raza", phone: "03451234567", mins: 60 * 72 },
  { id: "n6", projectId: "p2", type: "plot", size: "500 sq.yd", status: "available", street: "Street 22", price: 48000000, owner: "Saad Malik", phone: "03011239876", mins: 60 * 10 },
  { id: "n7", projectId: "p3", type: "house", size: "120 sq.yd", status: "available", street: "Block A", price: 32000000, owner: "Hassan Javed", phone: "03221239876", mins: 60 * 8 },
  { id: "n8", projectId: "p3", type: "shop", size: "80 sq.ft", status: "reserved", street: "Main Boulevard", price: 15000000, owner: "Zainab Noor", phone: "03091239876", mins: 60 * 40 },
];

export const demoUnits: UnitWithProject[] = SRC.map((u) => ({
  id: u.id, org_id: "demo-org", project_id: u.projectId, type: u.type, size: u.size,
  tower: u.tower ?? null, floor: u.floor ?? null, unit_number: u.unit ?? null, street: u.street ?? null,
  price: u.price, owner_name: u.owner, owner_phone: u.phone, owner_email: null, owner_whatsapp: u.phone,
  status: u.status, notes: null, added_by: "u2", created_at: ago(u.mins), updated_at: ago(Math.floor(u.mins / 2)),
  project: projName(u.projectId),
}));

const performer = (id: string) => {
  const u = demoTeam.find((t) => t.id === id);
  return u ? { id: u.id, full_name: u.full_name } : null;
};
const unitRef = (id: string) => {
  const u = demoUnits.find((x) => x.id === id)!;
  return { id: u.id, type: u.type, unit_number: u.unit_number, size: u.size };
};

export const demoActivity: ActivityRow[] = [
  mk("a1", "n1", "listed", "u2", 60 * 2),
  mk("a2", "n2", "reserved", "u3", 60 * 3),
  mk("a3", "n4", "listed", "u2", 60 * 5),
  mk("a4", "n7", "listed", "u4", 60 * 8),
  mk("a5", "n6", "listed", "u3", 60 * 10),
  mk("a6", "n8", "reserved", "u4", 60 * 18),
  mk("a7", "n5", "sold", "u2", 60 * 72),
  mk("a8", "n3", "listed", "u3", 60 * 30),
];

function mk(id: string, unitId: string, action: ActivityAction, by: string, mins: number): ActivityRow {
  return {
    id, org_id: "demo-org", unit_id: unitId, action, performed_by: by, note: null,
    created_at: ago(mins), unit: unitRef(unitId), performer: performer(by),
  };
}
