import type { PropertyType } from "./constants";

export type ParsedUnit = {
  type: PropertyType | null;
  size: string | null;
  project: string | null;
  tower: string | null;
  floor: string | null;
  unit_number: string | null;
  owner_name: string | null;
  owner_phone: string | null;
  raw: string;
  ok: boolean; // enough to show a confirmation card
};

const TYPE_WORDS: [RegExp, PropertyType][] = [
  [/\b(flat|apartment|apt)\b/i, "flat"],
  [/\b(house|home|bungalow|villa)\b/i, "house"],
  [/\b(plot|file|land)\b/i, "plot"],
  [/\b(shop|showroom)\b/i, "shop"],
  [/\b(office|commercial)\b/i, "office"],
];

function parseSize(s: string): string | null {
  let m;
  if ((m = s.match(/(\d+(?:\.\d+)?)\s*marla/i))) return `${m[1]} Marla`;
  if ((m = s.match(/(\d+(?:\.\d+)?)\s*kanal/i))) return `${m[1]} Kanal`;
  if ((m = s.match(/(\d+)\s*(?:sq\.?\s*yards?|square\s*yards?|yards?|gaz)/i))) return `${m[1]} sq.yd`;
  if ((m = s.match(/(\d+)\s*(?:sq\.?\s*(?:ft|feet)|square\s*feet)/i))) return `${m[1]} sq.ft`;
  if ((m = s.match(/(\d+)\s*bed(?:room)?s?\s*(d\/?d|dd|double)?/i)))
    return `${m[1]} Bed${m[2] ? " D/D" : ""}`;
  return null;
}

function capture(s: string, re: RegExp): string | null {
  const m = s.match(re);
  return m ? m[1].trim() : null;
}

/**
 * Parse a spoken property-listing command, e.g.
 *   "Add a 240 square yard home in Metropolis, owner Ali 0300 1234567"
 *   "3 bed DD flat in Arabian Park View tower B unit 502 owner Sana 0321 7654321"
 */
export function parseVoiceCommand(input: string): ParsedUnit {
  const raw = input.trim();
  const r: ParsedUnit = {
    type: null, size: null, project: null, tower: null, floor: null,
    unit_number: null, owner_name: null, owner_phone: null, raw, ok: false,
  };
  if (!raw) return r;

  for (const [re, t] of TYPE_WORDS) if (re.test(raw)) { r.type = t; break; }
  r.size = parseSize(raw);

  // phone: first run of 7+ digits (allowing spaces/dashes)
  const phone = raw.match(/(\+?\d[\d\s-]{6,}\d)/);
  if (phone) r.owner_phone = phone[1].replace(/[\s-]/g, "");

  r.project = capture(raw, /\bin\s+(.+?)(?=\s*,|\s+(?:owner|owned|tower|unit|floor|street|price)\b|$)/i)?.replace(/[.,]+$/, "").trim() || null;
  r.tower = capture(raw, /\btower\s+([A-Za-z0-9]+)/i);
  r.floor = capture(raw, /\bfloor\s+([A-Za-z0-9]+)/i);
  r.unit_number = capture(raw, /\bunit\s+(?:no\.?\s*)?([A-Za-z0-9-]+)/i);

  // owner name: words after "owner"/"owned by", before a digit or comma
  const name = capture(raw, /\bowner(?:ed by|'s|:)?\s+([A-Za-z][A-Za-z .]*?)(?=\s*(?:\d|,|$))/i);
  if (name && !/^by$/i.test(name)) r.owner_name = name.replace(/\s+by$/i, "").trim() || null;

  r.ok = !!(r.type || r.size);
  return r;
}
