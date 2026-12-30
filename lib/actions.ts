"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Category, Unit, MovementType, Role } from "@/lib/constants";

type Result = { ok: boolean; error?: string };

export async function addItem(input: {
  name: string; category: Category; unit: Unit; project_id: string | null;
  quantity: number; min_threshold: number; notes?: string | null;
}): Promise<Result & { id?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = await supabase.from("users").select("org_id").eq("id", user?.id ?? "").single();
  if (!me) return { ok: false, error: "Not signed in" };

  const { data, error } = await supabase
    .from("inventory_items")
    .insert({
      org_id: me.org_id,
      name: input.name,
      category: input.category,
      unit: input.unit,
      project_id: input.project_id,
      quantity: input.quantity,
      min_threshold: input.min_threshold,
      notes: input.notes ?? null,
      added_by: user?.id,
    })
    .select("id")
    .single();
  if (error) return { ok: false, error: error.message };

  // seed the opening balance as an "in" movement for an auditable history
  if (input.quantity > 0) {
    await supabase.from("stock_movements").insert({
      org_id: me.org_id, item_id: data.id, type: "in" as MovementType,
      quantity: input.quantity, performed_by: user?.id, notes: "Opening stock",
    });
  }
  revalidatePath("/inventory");
  revalidatePath("/");
  return { ok: true, id: data.id };
}

export async function updateItem(id: string, patch: {
  name?: string; category?: Category; unit?: Unit; project_id?: string | null;
  min_threshold?: number; notes?: string | null;
}): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.from("inventory_items").update(patch).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/inventory/${id}`);
  revalidatePath("/inventory");
  return { ok: true };
}

export async function recordMovement(input: {
  item_id: string; type: MovementType; quantity: number; notes?: string | null;
}): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("record_movement", {
    p_item_id: input.item_id,
    p_type: input.type,
    p_quantity: input.quantity,
    p_notes: input.notes ?? null,
  });
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/inventory/${input.item_id}`);
  revalidatePath("/inventory");
  revalidatePath("/movements");
  revalidatePath("/");
  return { ok: true };
}

export async function createProject(input: { name: string; location?: string | null }): Promise<Result> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = await supabase.from("users").select("org_id").eq("id", user?.id ?? "").single();
  if (!me) return { ok: false, error: "Not signed in" };
  const { error } = await supabase.from("projects").insert({
    org_id: me.org_id, name: input.name, location: input.location ?? null,
  });
  if (error) return { ok: false, error: error.message };
  revalidatePath("/projects");
  return { ok: true };
}

export async function updateProject(id: string, patch: { name?: string; location?: string | null; status?: string }): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.from("projects").update(patch).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/projects");
  return { ok: true };
}

export async function updateMember(id: string, patch: { role?: Role; is_active?: boolean }): Promise<Result> {
  const supabase = await createClient();
  const { error } = await supabase.from("users").update(patch).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/team");
  return { ok: true };
}

export async function updateOrg(patch: { name?: string }): Promise<Result> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = await supabase.from("users").select("org_id").eq("id", user?.id ?? "").single();
  if (!me) return { ok: false, error: "Not signed in" };
  const { error } = await supabase.from("organizations").update(patch).eq("id", me.org_id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/settings");
  return { ok: true };
}
