import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultSave, normalize, exportText, parseImport, SAVE_VERSION } from "../../src/engine/storage.js";

test("normalize: giữ trường đúng kiểu, bỏ trường lạ/sai kiểu", () => {
  const s = normalize({ xp: 120, streak: "3", skill: { th: 40 }, errs: [], junk: 1, prog: { th: { words: 2 } } });
  assert.equal(s.xp, 120);
  assert.equal(s.streak, 0);
  assert.deepEqual(s.skill, { th: 40 });
  assert.deepEqual(s.errs, {});
  assert.equal(s.junk, undefined);
  assert.equal(s.v, SAVE_VERSION);
});
test("normalize: dữ liệu bản cũ v2 chuyển được nguyên vẹn", () => {
  const v2 = { xp: 202, streak: 1, last: "2026-11-22", prog: { th: { words: 3, sent: 3 } }, skill: { th: 71 }, errs: { "TH → T": 2 }, diag: "2026-11-22", ph: { "θ": { n: 3, sum: 90 } } };
  const s = normalize(v2);
  for (const k of Object.keys(v2)) assert.deepEqual(s[k], v2[k], k);
});
test("xuất rồi nhập lại cho cùng dữ liệu", () => {
  const s = { ...defaultSave(), xp: 55, skill: { final: 80 } };
  assert.deepEqual(parseImport(exportText(s)), s);
});
test("parseImport từ chối file hỏng hoặc của ứng dụng khác", () => {
  assert.throws(() => parseImport("not json"), /JSON/);
  assert.throws(() => parseImport(JSON.stringify({ app: "other", save: { xp: 1 } })), /ứng dụng khác/);
  assert.throws(() => parseImport(JSON.stringify({ hello: 1 })), /thiếu dữ liệu/);
});
test("khi khởi động chọn bản lưu mới nhất giữa IndexedDB và localStorage", async () => {
  const { newest } = await import("../../src/engine/storage.js");
  assert.equal(newest({ t: 5, xp: 1 }, { t: 9, xp: 2 }).xp, 2);
  assert.equal(newest({ t: 9, xp: 1 }, null).xp, 1);
  assert.equal(newest(null, null), null);
});
test("normalize: srs (object) và hist (mảng) được giữ, sai kiểu thì bỏ", () => {
  const s = normalize({ xp: 1, srs: { "word:th:think": { b: 2, due: "2026-11-25", s: 90 } }, hist: [{ d: "2026-11-22", skill: { th: 30 } }] });
  assert.equal(s.srs["word:th:think"].b, 2);
  assert.equal(s.hist.length, 1);
  const bad = normalize({ srs: [], hist: {} });
  assert.deepEqual(bad.srs, {});
  assert.deepEqual(bad.hist, []);
});
