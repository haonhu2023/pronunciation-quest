import { test } from "node:test";
import assert from "node:assert/strict";
import { englishVoices, pickVariant, RATES } from "../../src/engine/voices.js";

const V = (name, lang) => ({ name, lang });
const voices = [V("Google US English", "en-US"), V("Google UK English Female", "en-GB"), V("Karen", "en_AU"), V("Linh", "vi-VN"), V("Thomas", "fr-FR")];
const seq = (...xs) => { let i = 0; return () => xs[i++ % xs.length]; };

test("chỉ lấy giọng tiếng Anh có vùng biết tên (kể cả dạng en_AU)", () => {
  assert.deepEqual(englishVoices(voices).map((v) => v.name), ["Google US English", "Google UK English Female", "Karen"]);
});
test("nhiều giọng: đổi giọng, giữ cao độ; nhãn ghi vùng và tốc độ", () => {
  const v = pickVariant(voices, seq(0.5, 0.0));
  assert.equal(v.voice.name, "Google UK English Female");
  assert.equal(v.rate, RATES[0]);
  assert.equal(v.pitch, 1);
  assert.equal(v.label, "Giọng Anh-Anh · chậm");
  assert.equal(pickVariant(voices, seq(0.9, 0.99)).label, "Giọng Anh-Úc · nhanh");
});
test("chỉ 1 giọng: đổi cao độ để vẫn có biến thiên; không có giọng nào vẫn chạy", () => {
  const one = [V("Google US English", "en-US")];
  const pitches = new Set([0.1, 0.5, 0.9].map((r) => pickVariant(one, seq(0, 0, r)).pitch));
  assert.equal(pitches.size, 3);
  const none = pickVariant([], seq(0.5));
  assert.equal(none.voice, null);
  assert.match(none.label, /Anh-Mỹ/);
});
test("ngẫu nhiên thật sự trải đều các giọng", () => {
  const seen = new Set();
  for (let i = 0; i < 200; i++) seen.add(pickVariant(voices).voice.name);
  assert.equal(seen.size, 3);
});
