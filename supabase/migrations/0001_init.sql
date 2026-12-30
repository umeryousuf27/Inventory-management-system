-- Pruvia Store — Inventory Management System
-- Schema, RLS, and server-side RPCs for a multi-tenant real-estate inventory app.

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
create type user_role as enum ('owner', 'manager', 'member');
create type movement_type as enum ('in', 'out', 'adjustment');

-- ----------------------------------------------------------------------------
-- Tables
-- ----------------------------------------------------------------------------
create table organizations (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  slug       text not null unique,
  created_at timestamptz not null default now()
);

create table users (
  id         uuid primary key references auth.users (id) on delete cascade,
  org_id     uuid not null references organizations (id) on delete cascade,
  full_name  text not null,
  email      text,
  phone      text,
  role       user_role not null default 'member',
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);
create index users_org_idx on users (org_id);

create table projects (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references organizations (id) on delete cascade,
  name       text not null,
  location   text,
  status     text not null default 'active',
  created_at timestamptz not null default now()
);
create index projects_org_idx on projects (org_id);

create table inventory_items (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organizations (id) on delete cascade,
  project_id    uuid references projects (id) on delete set null,
  name          text not null,
  category      text not null default 'other',
  quantity      numeric not null default 0,
  unit          text not null default 'pieces',
  min_threshold numeric not null default 0,
  added_by      uuid references users (id) on delete set null,
  notes         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index inventory_org_idx on inventory_items (org_id);
create index inventory_project_idx on inventory_items (project_id);

create table stock_movements (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references organizations (id) on delete cascade,
  item_id      uuid not null references inventory_items (id) on delete cascade,
  type         movement_type not null,
  quantity     numeric not null,
  performed_by uuid references users (id) on delete set null,
  notes        text,
  created_at   timestamptz not null default now()
);
create index movements_org_idx on stock_movements (org_id);
create index movements_item_idx on stock_movements (item_id);

-- ----------------------------------------------------------------------------
-- Helpers (SECURITY DEFINER bypasses RLS, so no policy recursion)
-- ----------------------------------------------------------------------------
create or replace function current_org_id()
returns uuid language sql stable security definer set search_path = public as $$
  select org_id from users where id = auth.uid();
$$;

create or replace function current_role_name()
returns text language sql stable security definer set search_path = public as $$
  select role::text from users where id = auth.uid();
$$;

create or replace function is_privileged()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select role in ('owner','manager') from users where id = auth.uid()), false);
$$;

-- updated_at maintenance
create or replace function touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger inventory_touch before update on inventory_items
  for each row execute function touch_updated_at();

-- ----------------------------------------------------------------------------
-- Row Level Security
-- ----------------------------------------------------------------------------
alter table organizations   enable row level security;
alter table users           enable row level security;
alter table projects        enable row level security;
alter table inventory_items enable row level security;
alter table stock_movements enable row level security;

-- organizations: members read their own org; updates restricted to owners/managers
create policy org_read on organizations for select using (id = current_org_id());
create policy org_update on organizations for update using (id = current_org_id() and is_privileged());

-- users: everyone in the org can read every teammate row (names visible);
-- contact gating happens at the column level via the team_members view below.
create policy users_read on users for select using (org_id = current_org_id());
create policy users_update_self on users for update using (id = auth.uid());
create policy users_update_priv on users for update using (org_id = current_org_id() and is_privileged());

-- projects / inventory / movements: full access within the org
create policy projects_all on projects for all
  using (org_id = current_org_id()) with check (org_id = current_org_id());
create policy inventory_all on inventory_items for all
  using (org_id = current_org_id()) with check (org_id = current_org_id());
create policy movements_all on stock_movements for all
  using (org_id = current_org_id()) with check (org_id = current_org_id());

-- ----------------------------------------------------------------------------
-- Team view: strips phone/email unless the viewer is privileged or it's their row
-- ----------------------------------------------------------------------------
create view team_members with (security_invoker = true) as
  select
    u.id, u.org_id, u.full_name, u.role, u.is_active, u.created_at,
    case when is_privileged() or u.id = auth.uid() then u.email else null end as email,
    case when is_privileged() or u.id = auth.uid() then u.phone else null end as phone
  from users u;

-- ----------------------------------------------------------------------------
-- RPC: sign-up creates the org and the owner user atomically
-- ----------------------------------------------------------------------------
create or replace function create_org_and_owner(org_name text, full_name text, phone text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  new_org_id uuid;
  base_slug  text;
  final_slug text;
  n          int := 0;
begin
  if (select 1 from users where id = auth.uid()) is not null then
    raise exception 'User already belongs to an organization';
  end if;

  base_slug := regexp_replace(lower(org_name), '[^a-z0-9]+', '-', 'g');
  base_slug := trim(both '-' from base_slug);
  if base_slug = '' then base_slug := 'org'; end if;
  final_slug := base_slug;
  while exists (select 1 from organizations where slug = final_slug) loop
    n := n + 1;
    final_slug := base_slug || '-' || n;
  end loop;

  insert into organizations (name, slug) values (org_name, final_slug)
    returning id into new_org_id;

  insert into users (id, org_id, full_name, email, phone, role)
    values (auth.uid(), new_org_id, full_name, auth.email(), phone, 'owner');

  return new_org_id;
end;
$$;

-- ----------------------------------------------------------------------------
-- RPC: record a stock movement and adjust quantity in one transaction
-- ----------------------------------------------------------------------------
create or replace function record_movement(
  p_item_id uuid, p_type movement_type, p_quantity numeric, p_notes text default null
)
returns stock_movements language plpgsql security definer set search_path = public as $$
declare
  v_org uuid := current_org_id();
  v_item inventory_items;
  v_delta numeric;
  v_row stock_movements;
begin
  select * into v_item from inventory_items where id = p_item_id and org_id = v_org;
  if not found then raise exception 'Item not found in your organization'; end if;
  if p_quantity <= 0 then raise exception 'Quantity must be positive'; end if;

  v_delta := case p_type
    when 'in' then p_quantity
    when 'out' then -p_quantity
    else p_quantity  -- adjustment: p_quantity is the signed-by-caller delta; see note
  end;

  update inventory_items
    set quantity = greatest(0, quantity + v_delta)
    where id = p_item_id
    returning * into v_item;

  insert into stock_movements (org_id, item_id, type, quantity, performed_by, notes)
    values (v_org, p_item_id, p_type, p_quantity, auth.uid(), p_notes)
    returning * into v_row;

  return v_row;
end;
$$;
