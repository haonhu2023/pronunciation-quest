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

test("normalize làm sạch trường lồng nhau hỏng (bản sao lưu sửa tay không làm treo app)", async () => {
  const { normalize } = await import("../../src/engine/storage.js");
  const s = normalize({
    xp: -5, streak: "x", skill: { th: 70.4, final: "a", vb: 140 }, errs: { "TH → T": 2, bad: null },
    srs: { ok: { b: 2, due: "2026-01-01", s: 80 }, nul: null, badb: { b: 9, due: "2026-01-01" }, nodue: { b: 1 } },
    prog: { w1: { listen: 2, words: "3" }, w2: null }, ph: { θ: { n: 2, sum: 150 }, x: { n: 0, sum: 0 }, y: 3 },
    hist: [1, null, { d: "2026-01-02", skill: { th: 60, x: "y" } }, { d: "bad", skill: {} }],
    daylog: [null, { d: "2026-01-03", answers: 2 }], boss: { w1: "2026-01-01", w2: 5 }
  });
  assert.equal(s.xp, 0); assert.equal(s.streak, 0);
  assert.deepEqual(s.skill, { th: 70, vb: 100 });
  assert.deepEqual(s.errs, { "TH → T": 2 });
  assert.deepEqual(Object.keys(s.srs), ["ok"]);
  assert.deepEqual(s.prog, { w1: { listen: 2 } });
  assert.deepEqual(Object.keys(s.ph), ["θ"]);
  assert.deepEqual(s.hist, [{ d: "2026-01-02", skill: { th: 60 } }]);
  assert.deepEqual(s.daylog, [{ d: "2026-01-03", secs: 0, answers: 2, correct: 0, modes: {} }]);
  assert.deepEqual(s.boss, { w1: "2026-01-01" });
});

test("normalize: nhiệm vụ, thống kê, kỷ lục, cài đặt hỏng thì bỏ, hợp lệ thì giữ", () => {
  const bad = normalize({ xp: 1, quests: { d: "2026-12-24", list: [null] }, stats: { answers: "x", correct: 3 }, best: { speed: null, survival: 4 },
    day: { d: "2026-12-24", secs: "a" }, azure: { d: "2026-12-24", n: "9" }, twist: { week: 5 }, settings: { goal: 0, azLimit: "b", lang: "es" } });
  assert.deepEqual(bad.quests, {}); assert.deepEqual(bad.stats, { correct: 3 }); assert.deepEqual(bad.best, { survival: 4 });
  assert.equal(bad.day.secs, 0); assert.equal(bad.azure.n, 0); assert.deepEqual(bad.twist, {}); assert.deepEqual(bad.settings, { lang: "es" });
  const q = { d: "2026-12-24", list: [{ id: "correct", metric: "correct", goal: 10, prog: 2, done: false }], bonus: false };
  assert.deepEqual(normalize({ quests: q }).quests, q);
});
