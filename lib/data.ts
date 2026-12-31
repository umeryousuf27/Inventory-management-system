import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AppUser, Organization, Project, UnitWithProject, ActivityRow, Unit } from "@/lib/types";
import { isDemo, demoUser, demoOrg, demoProjects, demoUnits, demoActivity, demoTeam } from "@/lib/demo";

export type Session = { user: AppUser; org: Organization };

/** Authed user + org, or redirect. authed-but-no-org -> /signup to finish setup. */
export async function requireSession(): Promise<Session> {
  if (isDemo) return { user: demoUser, org: demoOrg };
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

type DashUnit = Pick<Unit, "id" | "status" | "project_id" | "type">;

export async function getDashboard() {
  if (isDemo) return buildDashboard(demoUnits, demoProjects, demoActivity.slice(0, 8), demoUnits.slice(0, 6));

  const supabase = await createClient();
  const [{ data: units }, { data: projects }, { data: recentUnits }, { data: recentActivity }] = await Promise.all([
    supabase.from("units").select("id,status,project_id,type"),
    supabase.from("projects").select("id, name"),
    supabase.from("units_view").select("*, project:projects(id,name)").order("created_at", { ascending: false }).limit(6),
    supabase
      .from("unit_activity")
      .select("*, unit:units(id,type,unit_number,size), performer:users!unit_activity_performed_by_fkey(id,full_name)")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);
  return buildDashboard(
    (units ?? []) as DashUnit[],
    (projects ?? []) as Pick<Project, "id" | "name">[],
    (recentActivity ?? []) as ActivityRow[],
    (recentUnits ?? []) as UnitWithProject[],
  );
}

function buildDashboard(
  units: DashUnit[], projects: Pick<Project, "id" | "name">[], recentActivity: ActivityRow[], recentUnits: UnitWithProject[],
) {
  const available = units.filter((u) => u.status === "available").length;
  const reserved = units.filter((u) => u.status === "reserved").length;
  const sold = units.filter((u) => u.status === "sold").length;
  const byProject = projects.map((p) => {
    const us = units.filter((u) => u.project_id === p.id);
    return { id: p.id, name: p.name, total: us.length, available: us.filter((u) => u.status === "available").length };
  });
  return {
    totalProjects: projects.length,
    totalUnits: units.length,
    available, reserved, sold,
    byProject, recentActivity, recentUnits,
  };
}

export async function getUnits(filters?: { project?: string; type?: string; status?: string; q?: string }) {
  if (isDemo) {
    return demoUnits.filter((u) =>
      (!filters?.project || u.project_id === filters.project) &&
      (!filters?.type || u.type === filters.type) &&
      (!filters?.status || u.status === filters.status) &&
      (!filters?.q || [u.size, u.unit_number, u.street, u.tower].some((f) => f?.toLowerCase().includes(filters.q!.toLowerCase()))),
    );
  }
  const supabase = await createClient();
  let query = supabase.from("units_view").select("*, project:projects(id,name)").order("created_at", { ascending: false });
  if (filters?.project) query = query.eq("project_id", filters.project);
  if (filters?.type) query = query.eq("type", filters.type);
  if (filters?.status) query = query.eq("status", filters.status);
  if (filters?.q) query = query.or(`size.ilike.%${filters.q}%,unit_number.ilike.%${filters.q}%,street.ilike.%${filters.q}%,tower.ilike.%${filters.q}%`);
  const { data } = await query;
  return (data ?? []) as UnitWithProject[];
}

export async function getUnit(id: string) {
  if (isDemo) {
    const unit = demoUnits.find((u) => u.id === id);
    if (!unit) return null;
    return { unit, activity: demoActivity.filter((a) => a.unit_id === id) };
  }
  const supabase = await createClient();
  const { data: unit } = await supabase.from("units_view").select("*, project:projects(id,name)").eq("id", id).single();
  if (!unit) return null;
  const { data: activity } = await supabase
    .from("unit_activity")
    .select("*, performer:users!unit_activity_performed_by_fkey(id,full_name)")
    .eq("unit_id", id)
    .order("created_at", { ascending: false });
  return { unit: unit as UnitWithProject, activity: (activity ?? []) as ActivityRow[] };
}

export async function getActivity(filters?: { project?: string; person?: string; from?: string; to?: string }) {
  if (isDemo) {
    return demoActivity.filter((a) =>
      (!filters?.person || a.performed_by === filters.person) &&
      (!filters?.project || demoUnits.find((u) => u.id === a.unit_id)?.project_id === filters.project),
    );
  }
  const supabase = await createClient();
  let query = supabase
    .from("unit_activity")
    .select("*, unit:units(id,type,unit_number,size,project_id), performer:users!unit_activity_performed_by_fkey(id,full_name)")
    .order("created_at", { ascending: false })
    .limit(500);
  if (filters?.person) query = query.eq("performed_by", filters.person);
  if (filters?.from) query = query.gte("created_at", filters.from);
  if (filters?.to) query = query.lte("created_at", filters.to);
  const { data } = await query;
  let rows = (data ?? []) as (ActivityRow & { unit: { project_id?: string | null } | null })[];
  if (filters?.project) rows = rows.filter((r) => r.unit?.project_id === filters.project);
  return rows as ActivityRow[];
}

export async function getProjects(): Promise<Project[]> {
  if (isDemo) return demoProjects;
  const supabase = await createClient();
  const { data } = await supabase.from("projects").select("*").order("name");
  return (data ?? []) as Project[];
}

export async function getTeam(): Promise<AppUser[]> {
  if (isDemo) return demoTeam;
  const supabase = await createClient();
  const { data } = await supabase.from("team_members").select("*").order("full_name");
  return (data ?? []) as AppUser[];
}
