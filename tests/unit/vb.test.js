// Thế giới V – W – B – P – F: nội dung, chẩn đoán lỗi, khẩu hình, boss, hồ sơ.
import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze } from "../../src/engine/analyze.js";
import { phonesFromError } from "../../src/engine/err-phone.js";
import { familyOf } from "../../src/data/humor.js";
import { WORLDS, ACCIDENTS, TWISTERS } from "../../src/data/worlds.js";
import { BOSSES } from "../../src/engine/modes.js";
import { PROFILES } from "../../src/data/profiles.js";
import { FOCUS } from "../../src/ui/mouth.js";

test("nhận ra lỗi V/W/B/P/F kể cả khi máy ghi chính tả khác", () => {
  const cases = { "very>berry": "V → B", "vote>boat": "V → B", "vest>west": "V → W", "west>vest": "W → V", "coffee>copy": "F → P",
    "fan>pan": "F → P", "park>bark": "P → B", "pen>ben": "P → B", "bear>pear": "B → P" };
  for (const [k, want] of Object.entries(cases)) {
    const [a, b] = k.split(">"), e = analyze(a, b);
    assert.equal(e && e.key, want, k);
    assert.equal(familyOf(e.key), "v", k);
    const ph = phonesFromError(e.key, "", e.lost);
    assert.ok(ph && ph.target && ph.produced, `khẩu hình cho ${k}`);
  }
  // Từ v3.15: /v/ ở CUỐI từ thành /f/ (leave → leaf) là lỗi âm cuối hữu thanh → vô thanh, thuộc thế giới 🔔
  assert.equal(analyze("leave", "leaf").key, "Âm cuối hữu thanh → vô thanh");
  assert.equal(familyOf(analyze("leave", "leaf").key), "voice");
  // Không đoán bừa: các lỗi cũ vẫn như trước
  assert.equal(analyze("seat", "see").key, "Bỏ âm cuối");
  assert.equal(analyze("think", "tink").key, "TH → T");
  assert.equal(analyze("light", "right").key, "L → R");
});
test("thế giới vb: đủ nội dung 3 bậc, boss, khẩu hình, tai nạn, líu lưỡi, có trong cả hai hồ sơ", () => {
  const w = WORLDS.find((x) => x.id === "vb");
  assert.ok(w.pairs.length >= 20 && w.words.length >= 24 && w.sentences.length >= 10);
  for (const tier of [1, 2, 3]) assert.ok(w.pairs.some((p) => p[4] === tier) && w.words.some((x) => x[3] === tier), `bậc ${tier}`);
  assert.ok(WORLDS.indexOf(w) < WORLDS.findIndex((x) => x.cat === "mix"));
  assert.ok(BOSSES.vb.name && BOSSES.vb.lines.half && BOSSES.vb.lines.win);
  assert.deepEqual(FOCUS.vb, ["v", "b", "w", "f", "p"]);
  assert.ok(ACCIDENTS.filter((a) => a.cat === "vb").length >= 3);
  assert.ok(TWISTERS.some((x) => x[2] === "vb"));
  assert.ok(PROFILES.vi.priority.vb > 0 && PROFILES.intl.priority.vb > PROFILES.vi.priority.vb);
  assert.ok(PROFILES.intl.evidence.vb && PROFILES.intl.level.vb);
});
