-- Seed one admin (owner) you can sign in with.
-- Run AFTER 0001_init.sql, in the Supabase SQL editor.
-- Edit the email and password below first, then run. Change the password after first sign-in.

do $$
declare
  v_email    text := 'admin@hd-store.app';   -- <-- your login email
  v_password text := 'Admin123!';            -- <-- your login password (change me)
  v_name     text := 'Admin';
  v_org_name text := 'H&D Store';
  v_uid uuid := gen_random_uuid();
  v_org uuid;
  v_slug text := 'h-d-store';
begin
  if exists (select 1 from auth.users where email = v_email) then
    raise notice 'User % already exists — skipping', v_email;
    return;
  end if;

  -- auth user (email confirmed so no verification step is needed)
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change, is_sso_user
  ) values (
    '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
    v_email, crypt(v_password, gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}',
    jsonb_build_object('full_name', v_name),
    now(), now(),
    '', '', '', '', false
  );

  -- identity row (email column is generated from identity_data, do not insert it)
  insert into auth.identities (
    id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) values (
    gen_random_uuid(), v_uid, v_uid::text,
    jsonb_build_object('sub', v_uid::text, 'email', v_email, 'email_verified', true, 'phone_verified', false),
    'email', now(), now(), now()
  );

  -- org + owner profile
  if exists (select 1 from organizations where slug = v_slug) then
    v_slug := v_slug || '-' || substr(v_uid::text, 1, 4);
  end if;
  insert into organizations (name, slug) values (v_org_name, v_slug) returning id into v_org;
  insert into public.users (id, org_id, full_name, email, role)
    values (v_uid, v_org, v_name, v_email, 'owner');

  raise notice 'Admin ready: % (password as set above)', v_email;
end $$;
