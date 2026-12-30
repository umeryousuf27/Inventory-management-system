// Run: npx tsx lib/voice.test.ts   (asserts; exits non-zero on failure)
import assert from "node:assert";
import { parseVoiceCommand } from "./voice";

let n = 0;
const check = (label: string, fn: () => void) => { fn(); n++; };

check("add with unit + project (to)", () => {
  const r = parseVoiceCommand("Add 5 bags cement to Chapal Courtyard 3");
  assert.equal(r.action, "in");
  assert.equal(r.quantity, 5);
  assert.equal(r.unit, "bags");
  assert.equal(r.item?.toLowerCase(), "cement");
  assert.equal(r.project, "Chapal Courtyard 3");
  assert.equal(r.ok, true);
});

check("remove with project (from)", () => {
  const r = parseVoiceCommand("Remove 2 pipes from Arabian Park View");
  assert.equal(r.action, "out");
  assert.equal(r.quantity, 2);
  assert.equal(r.item?.toLowerCase(), "pipes");
  assert.equal(r.project, "Arabian Park View");
});

check("no action, comma project", () => {
  const r = parseVoiceCommand("10 boxes tiles, Double A Avenue");
  assert.equal(r.action, null);
  assert.equal(r.quantity, 10);
  assert.equal(r.unit, "boxes");
  assert.equal(r.item?.toLowerCase(), "tiles");
  assert.equal(r.project, "Double A Avenue");
  assert.equal(r.ok, true);
});

check("number word + multi-word item", () => {
  const r = parseVoiceCommand("add five sets door fittings to AA Avenue");
  assert.equal(r.quantity, 5);
  assert.equal(r.unit, "sets");
  assert.equal(r.item?.toLowerCase(), "door fittings");
});

check("unparseable -> not ok", () => {
  const r = parseVoiceCommand("hello there");
  assert.equal(r.ok, false);
});

console.log(`voice parser: ${n} checks passed`);
