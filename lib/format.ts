import type { InventoryItem } from "./types";

export function fmtQty(n: number): string {
  // whole numbers plain, fractions to 2dp
  return Number.isInteger(n) ? n.toLocaleString() : n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export function stockLevel(item: Pick<InventoryItem, "quantity" | "min_threshold">): "low" | "ok" | "empty" {
  if (item.quantity <= 0) return "empty";
  if (item.min_threshold > 0 && item.quantity < item.min_threshold) return "low";
  return "ok";
}

/** Fill fraction 0..1 for a swatch, relative to 2x the threshold (or qty if no threshold). */
export function fillFraction(item: Pick<InventoryItem, "quantity" | "min_threshold">): number {
  const ceiling = item.min_threshold > 0 ? item.min_threshold * 2 : Math.max(item.quantity, 1);
  return Math.max(0, Math.min(1, item.quantity / ceiling));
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
