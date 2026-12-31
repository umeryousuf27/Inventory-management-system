import type { Unit } from "./types";

/** Short price label, e.g. 12,500,000 -> "1.25 Cr", 4,500,000 -> "45 Lac". Falls back to grouped number. */
export function fmtPrice(n: number | null): string {
  if (n == null) return "—";
  if (n >= 10000000) return `${(n / 10000000).toLocaleString(undefined, { maximumFractionDigits: 2 })} Cr`;
  if (n >= 100000) return `${(n / 100000).toLocaleString(undefined, { maximumFractionDigits: 2 })} Lac`;
  return n.toLocaleString();
}

/** One-line location from the parts a unit has. */
export function unitLocation(u: Pick<Unit, "tower" | "floor" | "unit_number" | "street">): string {
  const parts = [
    u.tower && `Tower ${u.tower}`,
    u.floor && `Floor ${u.floor}`,
    u.unit_number && `Unit ${u.unit_number}`,
    u.street,
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : "—";
}

export function relTime(iso: string): string {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const m = Math.round(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.round(h / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString();
}

export function toCsv(rows: Record<string, unknown>[], headers: string[]): string {
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const head = headers.join(",");
  const body = rows.map((r) => headers.map((h) => esc(r[h])).join(",")).join("\n");
  return `${head}\n${body}`;
}
