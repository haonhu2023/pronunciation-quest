// Hồ sơ tiếng mẹ đẻ: đủ nhóm, mức ưu tiên hợp lệ, cấp độ, bằng chứng; gợi ý hồ sơ theo ngôn ngữ máy.
import { test } from "node:test";
import assert from "node:assert/strict";
import { PROFILES } from "../../src/data/profiles.js";
import { CAT_NAME } from "../../src/engine/game.js";
import { l1FromNav, L1S } from "../../src/i18n/index.js";

const cats = Object.keys(CAT_NAME);
test("mọi hồ sơ: đủ 9 nhóm lỗi, ưu tiên trong (0, 1], có bằng chứng và cấp 1–4 (trừ hồ sơ người Việt dùng dữ liệu gốc)", () => {
  assert.deepEqual(Object.keys(PROFILES).sort(), [...L1S].sort());
  for (const [id, p] of Object.entries(PROFILES)) {
    assert.ok(p.name, id);
    assert.deepEqual(Object.keys(p.priority).sort(), [...cats].sort(), id);
    for (const v of Object.values(p.priority)) assert.ok(v > 0 && v <= 1, `${id} ${v}`);
    if (id === "vi") continue;
    for (const c of cats) { assert.ok(p.evidence[c] && p.evidence[c].length > 40, `${id}.${c}`); assert.ok(p.level[c] >= 1 && p.level[c] <= 4, `${id}.${c}`); }
    assert.equal(p.level.mix, 5);
  }
});
test("ưu tiên đúng lỗi điển hình: Nhật–Hàn L–R, Trung âm cuối, Tây Ban Nha nguyên âm; TH luôn thấp nhất ở hồ sơ quốc tế", () => {
  const top = (id) => Object.entries(PROFILES[id].priority).sort((a, b) => b[1] - a[1])[0][0];
  assert.equal(top("east"), "lrn");
  assert.equal(top("zh"), "final");
  assert.equal(top("es"), "vowel");
  for (const id of ["intl", "east", "zh", "es"]) assert.equal(Math.min(...Object.values(PROFILES[id].priority)), PROFILES[id].priority.th, id);
  assert.match(PROFILES.east.evidence.lrn, /Nhật/);
  assert.match(PROFILES.es.evidence.cluster, /Espain/);
});
test("gợi ý hồ sơ theo ngôn ngữ máy", () => {
  const m = { "vi-VN": "vi", "ja-JP": "east", "ko-KR": "east", "zh-CN": "zh", "zh-TW": "zh", "es-MX": "es", "pt-BR": "es", "en-US": "intl", "fr-FR": "intl", "": "intl" };
  for (const [nav, want] of Object.entries(m)) assert.equal(l1FromNav(nav), want, nav);
});
