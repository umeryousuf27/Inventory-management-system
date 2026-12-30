# Pruvia Store — Inventory Management System

A standalone, multi-tenant inventory app for a real estate agency. Track construction/electrical/
plumbing/office/marketing/furniture stock across projects, logged **by voice** from the field.

Built with **Next.js 14** (App Router, TypeScript), **Supabase** (Postgres + Auth + RLS),
**Tailwind CSS + shadcn/ui**, and a bespoke "Spec Board" theme. PWA-installable.

## Features
- **Voice entry** — floating mic on every page uses the Web Speech API to parse spoken commands
  ("Add 5 bags cement to Chapal Courtyard 3"), pre-fills a confirmation card, with a manual fallback.
- **Dashboard** — totals, low-stock alerts (material swatches), stock-by-project, recent movements.
- **Inventory** — filter/search by project, category, stock level; item detail with full movement history.
- **Movements log** — filter by project, person, date range; CSV export.
- **Projects / Team / Settings** — manage projects; team roster with role-gated contact details.
- **Roles** — owner / manager / member. Members see teammates' names but not their phone/email.

## Setup

1. **Create a Supabase project** at supabase.com.
2. **Run the schema**: open the SQL Editor and run [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql).
3. **Auth**: for quick local testing, disable email confirmation (Auth → Providers → Email), or use the
   confirm-email flow the signup page supports.
4. **Env**: copy `.env.local.example` to `.env.local` and fill in your project URL and anon key.
5. **Install & run**:
   ```bash
   npm install
   npm run dev
   ```
6. Open http://localhost:3000, sign up (creates your organization + owner account), and start adding stock.

## Privacy / RLS
All tables are row-level-secured by `org_id`. The `team_members` view strips `phone`/`email` unless the
viewer is an owner/manager or the row is their own. Stock movements are written through the
`record_movement` RPC so quantity and audit log stay consistent.

## Tests
```bash
npx tsx lib/voice.test.ts   # voice-command parser checks
```
