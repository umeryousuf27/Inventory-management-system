# PRODUCT.md — Inventory Management System

> Product truth only. Visual decisions live in DESIGN.md / surface briefs.

## What it is
A standalone, multi-tenant web app for a real estate agency to track physical inventory (construction, electrical, plumbing, office, marketing, furniture) across its real estate projects. Separate from the agency's CRM.

## Unique mechanism
Stock is added and removed by **speaking** — a field worker taps a floating mic and says "Add 5 bags cement to Chapal Courtyard 3"; the app parses action, quantity, unit, item, and project, then shows a confirmation card before committing. Every movement is logged with who/what/when.

## Audience & scene
- **Field staff / members** — on site, on a phone, hands often dirty or full; voice-first, glances not reads. Need to log a movement in seconds and see low-stock at a glance.
- **Managers / owners** — in the office, on desktop; need the full movement ledger, low-stock alerts, per-project rollups, team roster, and settings.

## Roles
- `owner` — creates the org, full access incl. all contact details.
- `manager` — full access incl. all contact details.
- `member` — sees all inventory, movements, and teammates' names, but NOT other members' contact details (phone/email/WhatsApp); sees only their own.

## Core jobs
1. Log a stock movement fast (voice primary, manual fallback).
2. Know what's running low, per project.
3. Audit who moved what, when (filterable, CSV export).
4. Manage projects, team, and org settings.

## Key screens
Dashboard (totals, low-stock alerts, recent activity, items-by-project) · Inventory list (filter/search + voice add) · Item detail (level + movement history) · Stock movement log (filters + CSV) · Projects · Team (contacts gated by role) · Settings · Login/Signup (creates org + owner).

## Constraints / truth
- Categories: construction, electrical, plumbing, office, marketing, furniture, other.
- Units: bags, pieces, boxes, kg, sqft, meters, liters, sets.
- Multi-tenant, org-scoped (Supabase RLS on `org_id`).
- Mobile-first, PWA-installable, bottom nav on mobile.
- Privacy rule (contact gating) is a hard requirement, enforced server-side.

## Assumptions (labeled; from the explicit brief, unconfirmed)
- Example projects: Chapal Courtyard 3, Arabian Park View, Double A Avenue (from brief's voice examples).
- English-language voice commands (Web Speech API default).
- No existing brand/theme — user will apply a custom theme later; this build picks a trustworthy, utilitarian default world.
