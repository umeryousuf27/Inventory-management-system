import type { Category, Unit, Role, MovementType } from "./constants";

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

export type InventoryItem = {
  id: string;
  org_id: string;
  project_id: string | null;
  name: string;
  category: Category;
  quantity: number;
  unit: Unit;
  min_threshold: number;
  added_by: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type StockMovement = {
  id: string;
  org_id: string;
  item_id: string;
  type: MovementType;
  quantity: number;
  performed_by: string | null;
  notes: string | null;
  created_at: string;
};

export type ItemWithProject = InventoryItem & { project: Pick<Project, "id" | "name"> | null };
export type MovementRow = StockMovement & {
  item: Pick<InventoryItem, "id" | "name" | "unit"> | null;
  performer: Pick<AppUser, "id" | "full_name"> | null;
};
