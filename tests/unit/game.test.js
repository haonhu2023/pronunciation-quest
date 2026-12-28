import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { WORLDS, REAL, PRIORITY, CAT_NAME, store, recommended, unlocked, touchStreak, recordSkill, stageItems, diagItems, firstKind, rankOf } from "../../src/engine/game.js";
import { defaultSave } from "../../src/engine/storage.js";

beforeEach(() => { store.save = defaultSave(); });

test("chưa kiểm tra đầu vào thì chưa có đề xuất; chỉ thế giới đầu mở", () => {
  assert.deepEqual(recommended(), []);
  assert.deepEqual(WORLDS.map((_, i) => unlocked(i)), WORLDS.map((_, i) => i === 0));
});
test("đề xuất xếp theo (100 − điểm) × ưu tiên và được mở khóa sớm", () => {
  Object.assign(store.save, { diag: "2026-11-22", skill: { final: 90, ending: 90, cluster: 90, lrn: 90, sh: 90, vowel: 90, vb: 90, th: 0, stress: 30, rhythm: 90, diph: 90, voice: 90 } }); // th: 100×0,6=60 > stress: 70×0,8=56
  const rec = recommended();
  assert.deepEqual(rec, ["th", "stress", "final"]);
  assert.ok(unlocked(WORLDS.findIndex((w) => w.id === "th")));
});
test("Boss mở khi hoàn thành ≥ 5 thế giới", () => {
  const boss = WORLDS.findIndex((w) => w.cat === "mix");
  assert.equal(unlocked(boss), false);
  for (const w of REAL.slice(0, 5)) store.save.prog[w.id] = { [firstKind(w)]: 1, words: 1, sent: 1 };
  assert.equal(unlocked(boss), true);
});
test("chuỗi ngày: liên tiếp tăng, bỏ 1 ngày thì về 1", () => {
  const d = (s) => Date.parse(s + "T12:00:00Z");
  touchStreak(d("2026-11-20")); touchStreak(d("2026-11-21")); touchStreak(d("2026-11-21"));
  assert.equal(store.save.streak, 2);
  touchStreak(d("2026-11-23"));
  assert.equal(store.save.streak, 1);
});
test("recordSkill: lần đầu lấy nguyên điểm, sau đó trung bình trượt", () => {
  recordSkill("th", 40); recordSkill("th", 100);
  assert.equal(store.save.skill.th, 49);
  recordSkill("mix", 100);
  assert.equal(store.save.skill.mix, undefined);
});
test("bài kiểm tra đầu vào: 2 câu × mỗi nhóm lỗi (12 nhóm = 24 câu); không có mic thì không có câu đọc", () => {
  for (const can of [true, false]) {
    const items = diagItems(can);
    assert.equal(items.length, 2 * Object.keys(CAT_NAME).length);
    assert.equal(items.length, 24);
    for (const c of Object.keys(CAT_NAME)) assert.equal(items.filter((i) => i.cat === c).length, 2, c);
    assert.equal(items.some((i) => i.type === "word"), can);
  }
});
test("dữ liệu hợp lệ: mọi thế giới đủ nội dung, đáp án nằm trong lựa chọn", () => {
  for (const w of WORLDS) {
    assert.ok(w.words.length >= 6 && w.sentences.length >= 3, w.id);
    if (w.cat !== "mix") assert.ok(PRIORITY[w.cat] > 0, w.id);
    for (const p of w.pairs || []) assert.equal(p.length, 5, `${w.id} pair ${p[0]}`);
    for (const [word, ans, kind] of w.sorts || []) assert.ok((kind === "ed" ? ["/t/", "/d/", "/ɪd/"] : ["/s/", "/z/", "/ɪz/"]).includes(ans), word);
    for (const [word, syl, idx] of w.stress || []) assert.ok(idx < syl.split("|").length && syl.replace(/\|/g, "").toLowerCase() === word.toLowerCase(), word);
    for (const k of ["listen", "sort", "stress"].filter((k) => k === firstKind(w))) assert.ok(stageItems(w, k).length >= 5, w.id);
  }
});
test("cấp bậc theo XP", () => {
  assert.equal(rankOf(0), "🌱 Người mới");
  assert.equal(rankOf(950), "🥇 Bền bỉ");
});
