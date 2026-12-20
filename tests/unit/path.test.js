// v3.17: 🧗 Đường chinh phục (engine/path.js)
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { store, REAL, WORLDS, tierOf } from "../../src/engine/game.js";
import { defaultSave, normalize } from "../../src/engine/storage.js";
import { itemKey, review } from "../../src/engine/srs.js";
const RENDER_TYPES = ["listen", "sort", "stress", "sstress", "word", "pairsay", "sent"];
import * as P from "../../src/engine/path.js";
import { emit } from "../../src/engine/events.js";
import { BADGES } from "../../src/engine/achievements.js";
import { TEMPLATES, metricsOf } from "../../src/engine/quests.js";

const NOW = Date.parse("2026-12-20T10:00:00Z");
let s;
beforeEach(() => { s = store.save = defaultSave(); });
const clearUpTo = (n, st = 1) => { P.ensurePath(s); for (let k = 1; k <= n; k++) s.path.stars[k] = st; };

test("12 chương × 10 level; chưa làm kiểm tra thì theo thứ tự bản đồ", () => {
  assert.equal(P.totalLevels(s), REAL.length * P.CH_LEN);
  assert.deepEqual(P.chapterOrder(s), REAL.map((w) => w.id));
  assert.equal(P.currentLevel(s), 1);
});

test("Đã kiểm tra: nhóm cần nhất đi trước; thứ tự được chốt, kiểm tra lại không xáo trộn", () => {
  s.diag = "2026-12-01";
  s.skill = Object.fromEntries(REAL.map((w) => [w.cat, 90]));
  s.skill.th = 5; // TH ưu tiên thấp nhưng điểm rất thấp
  const first = P.chapterOrder(s);
  assert.notDeepEqual(first, REAL.map((w) => w.id));
  assert.equal(WORLDS.find((w) => w.id === first[0]).cat, "th");
  s.skill.th = 100; s.skill.final = 0;
  assert.deepEqual(P.chapterOrder(s), first, "đã chốt thì không đổi");
});

test("levelInfo: bậc 1/2/3 theo vị trí, level 10 là Boss, rương ở 5 và 10", () => {
  const ks = Array.from({ length: 10 }, (_, i) => P.levelInfo(s, i + 1));
  assert.deepEqual(ks.map((i) => i.tier), [1, 1, 1, 2, 2, 2, 3, 3, 3, 3]);
  assert.deepEqual(ks.filter((i) => i.boss).map((i) => i.k), [10]);
  assert.deepEqual(ks.filter((i) => i.chest).map((i) => i.k), [5, 10]);
  assert.equal(P.levelInfo(s, 11).ch, 1);
  assert.notEqual(P.levelInfo(s, 11).w.id, P.levelInfo(s, 10).w.id);
});

test("levelItems: mọi level thường của mọi chương đều đủ 5 câu, đúng loại, không trùng", () => {
  for (let n = 1; n <= P.totalLevels(s); n++) {
    const info = P.levelInfo(s, n);
    if (info.boss) continue;
    const items = P.levelItems(s, n, NOW);
    assert.equal(items.length, P.LEVEL_SIZE, `level ${n}`);
    assert.equal(new Set(items.map(itemKey)).size, items.length, `trùng ở level ${n}`);
    for (const it of items) {
      assert.ok(RENDER_TYPES.includes(it.type), `${it.type} ở level ${n}`);
      assert.equal(it.cat, info.w.cat);
    }
  }
});

test("levelItems: level khó ra câu bậc cao hơn level dễ (khi dữ liệu đủ)", () => {
  const tiers = (n) => P.levelItems(s, n, NOW).filter((i) => Array.isArray(i.d)).map((i) => tierOf(i.d));
  const easy = tiers(1), hard = tiers(8);
  assert.ok(Math.max(...easy) <= 1, `level 1: ${easy}`);
  assert.ok(hard.filter((x) => x === 3).length >= 3, `level 8: ${hard}`);
});

test("levelItems: câu 'thông minh' là thẻ ôn đến hạn, không có thì là câu nhắm lỗi gần nhất", () => {
  const w = WORLDS.find((x) => x.cat === "th");
  const due = { type: "word", d: w.words[0], cat: "th", w: w.id };
  review(s, due, 0, NOW - 3 * 864e5); // sai → đến hạn ngày hôm sau
  const it = P.levelItems(s, 2, NOW);
  assert.equal(it[2].smart, "due");
  assert.equal(itemKey(it[2]), itemKey(due));
  s.srs = {};
  s.errs = { "Bỏ âm cuối /t/": 3 };
  s.errLog = [{ key: "Bỏ âm cuối /t/", ts: NOW - 1000, word: "cat" }, { key: "Bỏ âm cuối /t/", ts: NOW - 2000, word: "cat" }, { key: "Bỏ âm cuối /t/", ts: NOW - 3000, word: "cat" }];
  const it2 = P.levelItems(s, 2, NOW);
  assert.equal(it2[2].smart, "err");
  s.errLog = []; s.errs = {};
  assert.ok(P.levelItems(s, 2, NOW).every((x) => !x.smart), "không có gì thì không chèn");
});

test("Sao và mở khóa: dưới 60 không qua; chơi lại không mất sao; level sau mở khi qua level trước", () => {
  assert.equal(P.playable(s, 2), false);
  let r = P.finishLevel(s, 1, { avg: 50 }, NOW);
  assert.equal(r.stars, 0); assert.equal(P.currentLevel(s), 1);
  r = P.finishLevel(s, 1, { avg: 92 }, NOW);
  assert.equal(r.stars, 3); assert.equal(r.first, true); assert.equal(P.currentLevel(s), 2); assert.ok(P.playable(s, 2));
  r = P.finishLevel(s, 1, { avg: 61 }, NOW);
  assert.equal(r.stars, 1); assert.equal(r.first, false); assert.equal(P.starsOf(s, 1), 3, "giữ sao cao nhất");
  assert.deepEqual([59, 60, 74, 75, 89, 90].map(P.levelStars), [0, 1, 1, 2, 2, 3]);
});

test("Rương ở level 5 chỉ nhận một lần; rương Boss cho thêm lượt đóng băng (tối đa 2)", () => {
  clearUpTo(4);
  const xp0 = s.xp;
  const r = P.finishLevel(s, 5, { avg: 80 }, NOW);
  assert.equal(r.chest.xp, P.CHEST_XP); assert.equal(r.chest.freeze, false);
  assert.equal(s.xp - xp0, r.xp);
  assert.equal(P.finishLevel(s, 5, { avg: 95 }, NOW).chest, null);
  clearUpTo(9);
  const b = P.finishLevel(s, 10, { won: true, shields: 2 }, NOW);
  assert.equal(b.stars, 2); assert.equal(b.chest.xp, P.BOSS_CHEST_XP); assert.equal(b.chest.freeze, true); assert.equal(s.freeze, 1);
  assert.equal(P.finishLevel(s, 10, { won: false, shields: 0 }, NOW).stars, 0);
  s.freeze = 2; s.path.chests = {};
  assert.equal(P.finishLevel(s, 10, { won: true, shields: 3 }, NOW).chest.freeze, false);
  assert.equal(s.freeze, 2);
});

test("Nhảy cóc: chỉ khi kỹ năng ≥ 80 và chương chưa có sao; qua thì cả chương tính là qua", () => {
  const cat = P.levelInfo(s, 1).w.cat;
  assert.equal(P.canSkip(s, 0), false);
  s.skill[cat] = 85;
  assert.equal(P.canSkip(s, 0), true);
  assert.equal(P.canSkip(s, 1), false, "chương chưa mở");
  assert.equal(P.skipItems(s, 0).length, 5);
  assert.equal(P.finishSkip(s, 0, 70, NOW).passed, false);
  assert.equal(P.currentLevel(s), 1);
  assert.equal(P.finishSkip(s, 0, 85, NOW).passed, true);
  assert.equal(P.currentLevel(s), 11);
  assert.equal(P.clearedCount(s), 10);
  // Vẫn chơi lại lấy sao được, nhưng không tính "lần đầu qua"
  assert.ok(P.playable(s, 3));
  assert.equal(P.finishLevel(s, 3, { avg: 95 }, NOW).first, false);
});

test("Lưu trữ: normalize giữ đường đi hợp lệ, bỏ rác", () => {
  const raw = { ...defaultSave(), path: { order: ["final", 3], stars: { 1: 3, 2: 9, 3: "x", 4: 2 }, chests: { 5: "2026-12-01", 6: 1 }, skip: { th: "2026-12-01", x: null } } };
  const n = normalize(raw).path;
  assert.equal(n.order, undefined);
  assert.deepEqual(n.stars, { 1: 3, 4: 2 });
  assert.deepEqual(n.chests, { 5: "2026-12-01" });
  assert.deepEqual(n.skip, { th: "2026-12-01" });
  assert.deepEqual(normalize({ path: [] }).path, { stars: {}, chests: {}, skip: {} });
  // Dữ liệu cũ không có path: vẫn chạy
  const old = normalize({ xp: 10 });
  assert.equal(P.currentLevel(old), 1);
});

test("Sự kiện, nhiệm vụ, huy hiệu của Đường chinh phục", () => {
  emit(s, "level", { n: 1, stars: 2, first: true }, NOW);
  emit(s, "level", { n: 1, stars: 3, first: false }, NOW);
  assert.equal(s.stats.levels, 1, "chỉ đếm lần đầu qua");
  assert.ok(TEMPLATES.some((x) => x.id === "level"));
  assert.deepEqual(metricsOf("level", { stars: 1 }), { level: 1 });
  assert.deepEqual(metricsOf("level", { stars: 0 }), {});
  const ids = ["path10", "path50", "path_all", "path3x30"];
  for (const id of ids) assert.ok(BADGES.find((b) => b.id === id), id);
  clearUpTo(10, 3);
  const b = BADGES.find((x) => x.id === "path10");
  assert.equal(b.test(s), true);
  assert.equal(BADGES.find((x) => x.id === "path50").test(s), false);
});
