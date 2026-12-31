"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { PropertyType, UnitStatus, Role, ActivityAction } from "@/lib/constants";
import { isDemo, DEMO_NOTICE } from "@/lib/demo";

type Result = { ok: boolean; error?: string };

export type UnitInput = {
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
};

async function orgFor(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = await supabase.from("users").select("org_id").eq("id", user?.id ?? "").single();
  return { userId: user?.id, orgId: me?.org_id as string | undefined };
}

export async function addUnit(input: UnitInput): Promise<Result & { id?: string }> {
  if (isDemo) return { ok: false, error: DEMO_NOTICE };
  const supabase = await createClient();
  const { userId, orgId } = await orgFor(supabase);
  if (!orgId) return { ok: false, error: "Not signed in" };

  const { data, error } = await supabase
    .from("units")
    .insert({ ...input, org_id: orgId, added_by: userId })
    .select("id")
    .single();
  if (error) return { ok: false, error: error.message };

  await supabase.from("unit_activity").insert({
    org_id: orgId, unit_id: data.id, action: "listed" as ActivityAction, performed_by: userId, note: "Listed",
  });
  revalidatePath("/inventory");
  revalidatePath("/");
  return { ok: true, id: data.id };
}

export async function updateUnit(id: string, patch: Partial<UnitInput>): Promise<Result> {
  if (isDemo) return { ok: false, error: DEMO_NOTICE };
  const supabase = await createClient();
  const { error } = await supabase.from("units").update(patch).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/inventory/${id}`);
  revalidatePath("/inventory");
  return { ok: true };
}

export async function setUnitStatus(id: string, status: UnitStatus, note?: string | null): Promise<Result> {
  if (isDemo) return { ok: false, error: DEMO_NOTICE };
  const supabase = await createClient();
  const { userId, orgId } = await orgFor(supabase);
  if (!orgId) return { ok: false, error: "Not signed in" };

  const { error } = await supabase.from("units").update({ status }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  // activity action mirrors the new status (available/reserved/sold)
  await supabase.from("unit_activity").insert({
    org_id: orgId, unit_id: id, action: status as ActivityAction, performed_by: userId, note: note ?? null,
  });
  revalidatePath(`/inventory/${id}`);
  revalidatePath("/inventory");
  revalidatePath("/movements");
  revalidatePath("/");
  return { ok: true };
}

export async function createProject(input: { name: string; location?: string | null }): Promise<Result> {
  if (isDemo) return { ok: false, error: DEMO_NOTICE };
  const supabase = await createClient();
  const { orgId } = await orgFor(supabase);
  if (!orgId) return { ok: false, error: "Not signed in" };
  const { error } = await supabase.from("projects").insert({ org_id: orgId, name: input.name, location: input.location ?? null });
  if (error) return { ok: false, error: error.message };
  revalidatePath("/projects");
  return { ok: true };
}

export async function updateProject(id: string, patch: { name?: string; location?: string | null; status?: string }): Promise<Result> {
  if (isDemo) return { ok: false, error: DEMO_NOTICE };
  const supabase = await createClient();
  const { error } = await supabase.from("projects").update(patch).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/projects");
  return { ok: true };
}

export async function updateMember(id: string, patch: { role?: Role; is_active?: boolean }): Promise<Result> {
  if (isDemo) return { ok: false, error: DEMO_NOTICE };
  const supabase = await createClient();
  const { error } = await supabase.from("users").update(patch).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/team");
  return { ok: true };
}

export async function updateOrg(patch: { name?: string }): Promise<Result> {
  if (isDemo) return { ok: false, error: DEMO_NOTICE };
  const supabase = await createClient();
  const { orgId } = await orgFor(supabase);
  if (!orgId) return { ok: false, error: "Not signed in" };
  const { error } = await supabase.from("organizations").update(patch).eq("id", orgId);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/settings");
  return { ok: true };
}
