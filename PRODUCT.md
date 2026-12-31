# PRODUCT.md — Real-Estate Inventory

> Product truth only. Visual decisions live in DESIGN.md / surface briefs.

## What it is
A standalone, multi-tenant web app for a real estate agency to manage its **property inventory**: the
available units (flats, houses, plots, shops) it holds across projects/societies/schemes. The headline
question is "how many projects and how many units are available right now." Separate from the agency's CRM.

## Unique mechanism
New listings can be added by **voice** — "Add a 240 sq.yd house in Metropolis, owner Ali 0300…" — parsed
into type, size, project, location and owner, shown as a confirmation form before saving. Manual forms too.

## Audience & scene
- **Agents / members** — on phone and desktop; add listings, browse available units, update status.
- **Managers / owners** — full access including owner contact details and team management.

## Core entities
- **Projects** = societies / schemes / developments (Metropolis, DHA Phase 6, Scheme 33, Capital Society).
- **Units** = individual properties in a project: type, size/category (sq.yd, Marla, Bed D/D), tower, floor,
  unit number, street/block, price/demand, owner (name/phone/email/WhatsApp), status, notes.
- **Activity** = log of listing and status changes (who, when).

## Roles & privacy
- `owner` / `manager` — full access incl. each unit's owner contact.
- `member` — sees units and all details EXCEPT owner contact (name/phone/email/WhatsApp), and teammates'
  contact details. Enforced server-side via `units_view` and `team_members` views.

## Statuses
Available → Reserved → Sold.

## Key screens
Dashboard (projects, available/reserved/sold, recent) · Inventory (filter/search + add + voice) ·
Unit detail (owner contact + status control + activity) · Activity log (+ CSV) · Projects · Team · Settings ·
Login/Signup (creates org + owner).

## Constraints
- Property types: flat, house, plot, shop, office, other.
- Sizes are free text (suggestions provided): Marla/Kanal, sq.yd, sq.ft, Bed D/D.
- Multi-tenant, org-scoped (Supabase RLS on `org_id`). Mobile-first, PWA-installable.
