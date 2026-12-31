# H&D Store — Real-Estate Inventory

A standalone, multi-tenant web app for a real estate agency to manage its **property inventory** —
available units (flats, houses, plots, shops) across projects/societies/schemes (Metropolis, DHA,
Scheme 33, Johar…). Track how many projects and units are available right now, add new listings with
full location and owner details, and move each unit through Available → Reserved → Sold.

Built with **Next.js 14** (App Router, TypeScript), **Supabase** (Postgres + Auth + RLS),
**Tailwind CSS + shadcn/ui**, and a bespoke "Spec Board" theme. PWA-installable.

## Features
- **Voice entry** — floating mic parses spoken listings ("Add a 240 sq.yd house in Metropolis, owner
  Ali 0300…") into a confirmation form, with a manual fallback.
- **Dashboard** — projects, available / reserved / sold counts, recently added units, available-by-project,
  recent activity.
- **Inventory** — filter/search by project, type, status; unit detail with owner contact, status control,
  and full activity history.
- **Properties** carry: type, size/category (sq.yd, Marla, Bed D/D), tower/floor/unit no., street/block,
  price, owner name + phone + email + WhatsApp, status, notes.
- **Activity log** — who listed / reserved / sold what, when; filter by project/person/date; CSV export.
- **Projects / Team / Settings** — manage societies/schemes; team roster; org settings.
- **Privacy** — a unit's **owner contact** (name/phone/email/WhatsApp) is visible to **owners & managers
  only**; members see the unit but not the owner. Team contacts are gated the same way.

## Setup
1. Create a Supabase project at supabase.com.
2. Run `supabase/migrations/0001_init.sql` in the SQL editor.
3. (Optional) Run `supabase/seed_admin.sql` to create an admin you can sign in with.
4. Copy `.env.local.example` → `.env.local` and fill in your project URL + anon key.
5. `npm install && npm run dev`, then open http://localhost:3000.

**Demo mode:** with no `.env.local`, the app runs on built-in sample data with a dummy admin so you can
explore the UI (writes are disabled until Supabase is connected).

## Roles & privacy (RLS)
All tables are row-level-secured by `org_id`. `units_view` nulls owner contact for non-privileged
members; `team_members` does the same for teammate contacts. Activity is logged on listing and status change.

## Tests
```bash
npx tsx lib/voice.test.ts   # property voice-command parser checks
```
