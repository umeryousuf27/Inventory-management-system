import { UNITS, type Unit } from "./constants";

export type ParsedCommand = {
  action: "in" | "out" | null;
  quantity: number | null;
  unit: Unit | null;
  item: string | null;
  project: string | null;
  raw: string;
  ok: boolean; // enough to show a confirmation card
};

const ADD_WORDS = ["add", "added", "adding", "put", "receive", "received", "stock", "restock", "in"];
const REMOVE_WORDS = ["remove", "removed", "take", "took", "taken", "use", "used", "issue", "issued", "out", "deduct"];

// Map spoken/synonym unit tokens to a canonical unit.
const UNIT_ALIASES: Record<string, Unit> = {
  bag: "bags", bags: "bags",
  piece: "pieces", pieces: "pieces", pcs: "pieces", pc: "pieces", unit: "pieces", units: "pieces",
  box: "boxes", boxes: "boxes",
  kg: "kg", kgs: "kg", kilo: "kg", kilos: "kg", kilogram: "kg", kilograms: "kg",
  sqft: "sqft", sqf: "sqft",
  meter: "meters", meters: "meters", metre: "meters", metres: "meters", m: "meters",
  liter: "liters", liters: "liters", litre: "liters", litres: "liters", l: "liters",
  set: "sets", sets: "sets",
};

const NUMBER_WORDS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100,
};

const STOP = new Set(["of", "the", "a", "an"]);

/**
 * Parse a spoken stock command, e.g.
 *   "Add 5 bags cement to Chapal Courtyard 3"
 *   "Remove 2 pipes from Arabian Park View"
 *   "10 boxes tiles, Double A Avenue"
 */
export function parseVoiceCommand(input: string): ParsedCommand {
  const raw = input.trim();
  const result: ParsedCommand = { action: null, quantity: null, unit: null, item: null, project: null, raw, ok: false };
  if (!raw) return result;

  // Split off the project after a delimiter: "to/from/at/for <project>" or ", <project>".
  let body = raw;
  let project: string | null = null;
  const delim = raw.match(/(?:\s+(?:to|from|at|for)\s+|\s*,\s*)(.+)$/i);
  if (delim) {
    project = delim[1].trim();
    body = raw.slice(0, raw.length - delim[0].length).trim();
  }
  result.project = project || null;

  const tokens = body.split(/\s+/).filter(Boolean);
  const itemWords: string[] = [];

  for (const tok of tokens) {
    const w = tok.toLowerCase().replace(/[.,!?]+$/, "");
    if (!w) continue;

    if (result.action === null && ADD_WORDS.includes(w)) { result.action = "in"; continue; }
    if (result.action === null && REMOVE_WORDS.includes(w)) { result.action = "out"; continue; }

    if (result.quantity === null) {
      const digit = w.replace(/[^0-9.]/g, "");
      if (digit && !isNaN(Number(digit))) { result.quantity = Number(digit); continue; }
      if (w in NUMBER_WORDS) { result.quantity = NUMBER_WORDS[w]; continue; }
    }

    if (result.unit === null && w in UNIT_ALIASES) { result.unit = UNIT_ALIASES[w]; continue; }

    if (STOP.has(w)) continue;
    itemWords.push(tok.replace(/[.,!?]+$/, ""));
  }

  result.item = itemWords.length ? itemWords.join(" ") : null;
  result.ok = result.quantity !== null && !!result.item;
  return result;
}

// Treat the canonical units as exported for callers that need the set.
export { UNITS };
