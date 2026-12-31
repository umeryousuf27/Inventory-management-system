-- H&D Store — Real-Estate Inventory
-- Multi-tenant property listings: projects/societies hold available units (flats, houses, plots),
-- each with location, size, price, owner contact and an availability status.

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
create type user_role as enum ('owner', 'manager', 'member');
create type property_type as enum ('flat', 'house', 'plot', 'shop', 'office', 'other');
create type unit_status as enum ('available', 'reserved', 'sold');
create type activity_action as enum ('listed', 'reserved', 'sold', 'available', 'updated');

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

-- projects = societies / schemes / developments (e.g. Metropolis, DHA Phase 6, Scheme 33)
create table projects (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references organizations (id) on delete cascade,
  name       text not null,
  location   text,
  status     text not null default 'active',
  created_at timestamptz not null default now()
);
create index projects_org_idx on projects (org_id);

-- units = individual properties available in a project
create table units (
  id             uuid primary key default gen_random_uuid(),
  org_id         uuid not null references organizations (id) on delete cascade,
  project_id     uuid references projects (id) on delete set null,
  type           property_type not null default 'house',
  size           text,                       -- free text: "240 sq.yd", "5 Marla", "3 Bed D/D"
  tower          text,
  floor          text,
  unit_number    text,
  street         text,                       -- street / block
  price          numeric,                    -- asking price / demand
  owner_name     text,
  owner_phone    text,
  owner_email    text,
  owner_whatsapp text,
  status         unit_status not null default 'available',
  notes          text,
  added_by       uuid references users (id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index units_org_idx on units (org_id);
create index units_project_idx on units (project_id);
create index units_status_idx on units (status);

-- activity = who listed / changed status / sold a unit, and when
create table unit_activity (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references organizations (id) on delete cascade,
  unit_id      uuid not null references units (id) on delete cascade,
  action       activity_action not null,
  performed_by uuid references users (id) on delete set null,
  note         text,
  created_at   timestamptz not null default now()
);
create index activity_org_idx on unit_activity (org_id);
create index activity_unit_idx on unit_activity (unit_id);

-- ----------------------------------------------------------------------------
-- Helpers (SECURITY DEFINER bypasses RLS, so no policy recursion)
-- ----------------------------------------------------------------------------
create or replace function current_org_id()
returns uuid language sql stable security definer set search_path = public as $$
  select org_id from users where id = auth.uid();
$$;

create or replace function is_privileged()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select role in ('owner','manager') from users where id = auth.uid()), false);
$$;

create or replace function touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger units_touch before update on units
  for each row execute function touch_updated_at();

-- ----------------------------------------------------------------------------
-- Row Level Security
-- ----------------------------------------------------------------------------
alter table organizations enable row level security;
alter table users         enable row level security;
alter table projects      enable row level security;
alter table units         enable row level security;
alter table unit_activity enable row level security;

create policy org_read on organizations for select using (id = current_org_id());
create policy org_update on organizations for update using (id = current_org_id() and is_privileged());

create policy users_read on users for select using (org_id = current_org_id());
create policy users_update_self on users for update using (id = auth.uid());
create policy users_update_priv on users for update using (org_id = current_org_id() and is_privileged());

create policy projects_all on projects for all
  using (org_id = current_org_id()) with check (org_id = current_org_id());
create policy units_all on units for all
  using (org_id = current_org_id()) with check (org_id = current_org_id());
create policy activity_all on unit_activity for all
  using (org_id = current_org_id()) with check (org_id = current_org_id());

-- ----------------------------------------------------------------------------
-- Views
-- ----------------------------------------------------------------------------
-- team roster: strips teammate phone/email unless the viewer is privileged or it's their row
create view team_members with (security_invoker = true) as
  select
    u.id, u.org_id, u.full_name, u.role, u.is_active, u.created_at,
    case when is_privileged() or u.id = auth.uid() then u.email else null end as email,
    case when is_privileged() or u.id = auth.uid() then u.phone else null end as phone
  from users u;

-- units with owner contact gated to owners/managers (members see the unit, not the owner)
create view units_view with (security_invoker = true) as
  select
    u.id, u.org_id, u.project_id, u.type, u.size, u.tower, u.floor, u.unit_number,
    u.street, u.price, u.status, u.notes, u.added_by, u.created_at, u.updated_at,
    case when is_privileged() then u.owner_name     else null end as owner_name,
    case when is_privileged() then u.owner_phone    else null end as owner_phone,
    case when is_privileged() then u.owner_email    else null end as owner_email,
    case when is_privileged() then u.owner_whatsapp else null end as owner_whatsapp
  from units u;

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
