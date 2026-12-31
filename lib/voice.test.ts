// Run: npx tsx lib/voice.test.ts   (asserts; exits non-zero on failure)
import assert from "node:assert";
import { parseVoiceCommand } from "./voice";

let n = 0;
const check = (_label: string, fn: () => void) => { fn(); n++; };

check("house, sq.yd, project, owner + phone", () => {
  const r = parseVoiceCommand("Add a 240 square yard home in Metropolis, owner Ali 0300 1234567");
  assert.equal(r.type, "house");
  assert.equal(r.size, "240 sq.yd");
  assert.equal(r.project, "Metropolis");
  assert.equal(r.owner_name, "Ali");
  assert.equal(r.owner_phone, "03001234567");
  assert.equal(r.ok, true);
});

check("flat, bed D/D, tower + unit, project", () => {
  const r = parseVoiceCommand("3 bed DD flat in Arabian Park View tower B unit 502 owner Sana 0321 7654321");
  assert.equal(r.type, "flat");
  assert.equal(r.size, "3 Bed D/D");
  assert.equal(r.project, "Arabian Park View");
  assert.equal(r.tower, "B");
  assert.equal(r.unit_number, "502");
  assert.equal(r.owner_name, "Sana");
});

check("marla house", () => {
  const r = parseVoiceCommand("5 marla house in DHA Phase 6");
  assert.equal(r.type, "house");
  assert.equal(r.size, "5 Marla");
  assert.equal(r.project, "DHA Phase 6");
});

check("plot with kanal", () => {
  const r = parseVoiceCommand("1 kanal plot in Bahria Town");
  assert.equal(r.type, "plot");
  assert.equal(r.size, "1 Kanal");
});

check("unparseable -> not ok", () => {
  const r = parseVoiceCommand("hello there");
  assert.equal(r.ok, false);
});

console.log(`property voice parser: ${n} checks passed`);
