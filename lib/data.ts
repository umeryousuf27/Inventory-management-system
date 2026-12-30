import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type {
  AppUser, Organization, Project, ItemWithProject, MovementRow, InventoryItem,
} from "@/lib/types";
import { stockLevel } from "@/lib/format";

export type Session = { user: AppUser; org: Organization };

/** Authed user + org, or redirect. authed-but-no-org -> /signup to finish setup. */
export async function requireSession(): Promise<Session> {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) redirect("/login");

  const { data: me } = await supabase
    .from("users")
    .select("*, org:organizations(*)")
    .eq("id", authUser.id)
    .single();

  if (!me) redirect("/signup");
  const { org, ...user } = me as AppUser & { org: Organization };
  return { user: user as AppUser, org };
}

export async function getDashboard() {
  const supabase = await createClient();

  const [{ data: items }, { data: recent }, { data: projects }, { count: crew }] = await Promise.all([
    supabase.from("inventory_items").select("id, name, quantity, unit, min_threshold, category, project_id"),
    supabase
      .from("stock_movements")
      .select("*, item:inventory_items(id,name,unit), performer:users!stock_movements_performed_by_fkey(id,full_name)")
      .order("created_at", { ascending: false })
      .limit(8),
    supabase.from("projects").select("id, name"),
    supabase.from("users").select("id", { count: "exact", head: true }).eq("is_active", true),
  ]);

  const list = (items ?? []) as Pick<InventoryItem, "id" | "name" | "quantity" | "unit" | "min_threshold" | "category" | "project_id">[];
  const lowStock = list.filter((i) => stockLevel(i) !== "ok");

  const since = new Date();
  since.setHours(0, 0, 0, 0);
  const { data: todays } = await supabase
    .from("stock_movements")
    .select("type")
    .gte("created_at", since.toISOString());
  const movedToday = todays ?? [];

  const byProject = (projects ?? []).map((p) => {
    const its = list.filter((i) => i.project_id === p.id);
    return {
      id: p.id,
      name: p.name,
      count: its.length,
      low: its.filter((i) => stockLevel(i) !== "ok").length,
    };
  });

  return {
    totalItems: list.length,
    lowStock,
    movedToday: movedToday.length,
    movedIn: movedToday.filter((m) => m.type === "in").length,
    movedOut: movedToday.filter((m) => m.type === "out").length,
    crew: crew ?? 0,
    recent: (recent ?? []) as MovementRow[],
    byProject,
  };
}

export async function getItems(filters?: { project?: string; category?: string; q?: string }) {
  const supabase = await createClient();
  let query = supabase
    .from("inventory_items")
    .select("*, project:projects(id,name)")
    .order("name");
  if (filters?.project) query = query.eq("project_id", filters.project);
  if (filters?.category) query = query.eq("category", filters.category);
  if (filters?.q) query = query.ilike("name", `%${filters.q}%`);
  const { data } = await query;
  return (data ?? []) as ItemWithProject[];
}

export async function getItem(id: string) {
  const supabase = await createClient();
  const { data: item } = await supabase
    .from("inventory_items")
    .select("*, project:projects(id,name)")
    .eq("id", id)
    .single();
  if (!item) return null;
  const { data: movements } = await supabase
    .from("stock_movements")
    .select("*, performer:users!stock_movements_performed_by_fkey(id,full_name)")
    .eq("item_id", id)
    .order("created_at", { ascending: false });
  return { item: item as ItemWithProject, movements: (movements ?? []) as MovementRow[] };
}

export async function getMovements(filters?: {
  project?: string; item?: string; person?: string; from?: string; to?: string;
}) {
  const supabase = await createClient();
  let query = supabase
    .from("stock_movements")
    .select("*, item:inventory_items(id,name,unit,project_id), performer:users!stock_movements_performed_by_fkey(id,full_name)")
    .order("created_at", { ascending: false })
    .limit(500);
  if (filters?.item) query = query.eq("item_id", filters.item);
  if (filters?.person) query = query.eq("performed_by", filters.person);
  if (filters?.from) query = query.gte("created_at", filters.from);
  if (filters?.to) query = query.lte("created_at", filters.to);
  const { data } = await query;
  let rows = (data ?? []) as (MovementRow & { item: { project_id?: string | null } | null })[];
  if (filters?.project) rows = rows.filter((r) => r.item?.project_id === filters.project);
  return rows as MovementRow[];
}

export async function getProjects(): Promise<Project[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("projects").select("*").order("name");
  return (data ?? []) as Project[];
}

export async function getTeam(): Promise<AppUser[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("team_members").select("*").order("full_name");
  return (data ?? []) as AppUser[];
}
