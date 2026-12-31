import type { PropertyType, UnitStatus, Role, ActivityAction } from "./constants";

export type Organization = {
  id: string;
  name: string;
  slug: string;
  created_at: string;
};

export type AppUser = {
  id: string;
  org_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  role: Role;
  is_active: boolean;
  created_at: string;
};

export type Project = {
  id: string;
  org_id: string;
  name: string;
  location: string | null;
  status: string;
  created_at: string;
};

export type Unit = {
  id: string;
  org_id: string;
  project_id: string | null;
  type: PropertyType;
  size: string | null;
  tower: string | null;
  floor: string | null;
  unit_number: string | null;
  street: string | null;
  price: number | null;
  owner_name: string | null;
  owner_phone: string | null;
  owner_email: string | null;
  owner_whatsapp: string | null;
  status: UnitStatus;
  notes: string | null;
  added_by: string | null;
  created_at: string;
  updated_at: string;
};

export type UnitWithProject = Unit & { project: Pick<Project, "id" | "name"> | null };

export type ActivityRow = {
  id: string;
  org_id: string;
  unit_id: string;
  action: ActivityAction;
  performed_by: string | null;
  note: string | null;
  created_at: string;
  unit: Pick<Unit, "id" | "type" | "unit_number" | "size"> | null;
  performer: Pick<AppUser, "id" | "full_name"> | null;
};
