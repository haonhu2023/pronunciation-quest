// v3.12: bậc thạo từng nhóm âm, thử thách lên bậc, độ khó thích ứng trong màn.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { store, WORLDS, REAL, tierFor, masteryOf, maxTier, tierOf, stageItems, STAGE_SIZE } from "../../src/engine/game.js";
import { defaultSave, normalize } from "../../src/engine/storage.js";
import { itemKey } from "../../src/engine/srs.js";
import { challengeReady, challengeItems, finishChallenge, adaptTail, CHALLENGE_SIZE, LEVEL_PASS } from "../../src/engine/levels.js";

beforeEach(() => { store.save = defaultSave(); });
const world = (cat) => WORLDS.find((w) => w.cat === cat);

test("tierFor: người chơi cũ (chỉ có skill) không đổi bậc so với maxTier", () => {
  for (const sk of [undefined, 0, 49, 50, 79, 80, 100]) {
    store.save.skill = sk === undefined ? {} : { th: sk };
    assert.equal(tierFor(store.save, "th"), maxTier(sk ?? null), `skill ${sk}`);
  }
});

test("tierFor: có bậc thạo rõ ràng thì là bậc thạo + 1 (tối đa 3), không phụ thuộc skill", () => {
  store.save.skill = { th: 95 };
  for (const [m, t] of [[0, 1], [1, 2], [2, 3], [3, 3]]) { store.save.mastery = { th: m }; assert.equal(tierFor(store.save, "th"), t); }
});

test("masteryOf: rõ ràng thì lấy giá trị đó; chưa có thì suy từ skill, chưa đo = 0", () => {
  assert.equal(masteryOf(store.save, "th"), 0);
  store.save.skill = { th: 60 }; assert.equal(masteryOf(store.save, "th"), 1);
  store.save.skill = { th: 90 }; assert.equal(masteryOf(store.save, "th"), 2);
  store.save.mastery = { th: 3 }; assert.equal(masteryOf(store.save, "th"), 3);
});

test("normalize: mastery rác bị bỏ, giá trị hợp lệ được giữ", () => {
  const m = normalize({ mastery: { th: 2, vb: 9, final: -1, sh: "x", lrn: 1.5 } }).mastery;
  assert.deepEqual(m, { th: 2 });
  assert.deepEqual(normalize({}).mastery, {});
  assert.deepEqual(normalize({ mastery: [1] }).mastery, {});
});

test("stageItems dùng bậc thạo: mastery 0 → toàn bậc 1", () => {
  store.save.skill = { th: 95 }; store.save.mastery = { th: 0 };
  for (let k = 0; k < 20; k++) for (const i of stageItems(world("th"), "words")) assert.equal(tierOf(i.d), 1);
});

test("challengeReady: cần skill ≥ 70 và chưa thạo hết", () => {
  store.save.skill = { th: 69 }; assert.equal(challengeReady(store.save, "th"), false);
  store.save.skill = { th: 70 }; assert.equal(challengeReady(store.save, "th"), true);
  store.save.mastery = { th: 3 }; assert.equal(challengeReady(store.save, "th"), false);
  store.save.mastery = {}; store.save.skill = {}; assert.equal(challengeReady(store.save, "th"), false);
  assert.equal(challengeReady(store.save, "mix"), false);
});

test("challengeItems: mọi thế giới, mọi bậc đều đủ 6 câu không trùng; ưu tiên đúng bậc", () => {
  for (const w of REAL) for (const T of [1, 2, 3]) {
    const c = challengeItems(w, T);
    assert.equal(c.length, CHALLENGE_SIZE, `${w.cat} bậc ${T}`);
    assert.equal(new Set(c.map(itemKey)).size, c.length);
    assert.ok(c.every((i) => i.cat === w.cat && i.w === w.id));
    assert.ok(c.filter((i) => i.type === "word").length === 2 && c.filter((i) => i.type === "sent").length === 2);
  }
  // Có đủ dữ liệu bậc 2 ở thế giới TH → cả 6 câu đúng bậc 2
  for (let k = 0; k < 10; k++) assert.ok(challengeItems(world("th"), 2).filter((i) => i.type !== "sent").every((i) => tierOf(i.d) === 2));
  // Câu bậc 3 mỏng (final chỉ 2 câu) vẫn đủ nhờ bù bậc thấp
  assert.equal(challengeItems(world("final"), 3).filter((i) => i.type === "sent").length, 2);
});

test("finishChallenge: 79 trượt, 80 đạt; không giảm bậc; XP chỉ lần đầu; không đổi skill", () => {
  store.save.skill = { th: 75 };
  assert.deepEqual(finishChallenge(store.save, "th", 2, LEVEL_PASS - 1), { passed: false, first: false, gain: 0 });
  assert.deepEqual(store.save.mastery, {});
  const r = finishChallenge(store.save, "th", 2, LEVEL_PASS);
  assert.deepEqual([r.passed, r.first, r.gain], [true, true, 80]);
  assert.equal(store.save.mastery.th, 2); assert.equal(store.save.xp, 80);
  const again = finishChallenge(store.save, "th", 2, 100);
  assert.deepEqual([again.passed, again.first, again.gain], [true, false, 0]);
  finishChallenge(store.save, "th", 1, 100);                       // bậc thấp hơn không kéo xuống
  assert.equal(store.save.mastery.th, 2);
  assert.equal(store.save.skill.th, 75);
});

test("adaptTail: 2 câu tốt liên tiếp → câu còn lại lên bậc; 2 câu kém → xuống; giới hạn ±1 và 1..3", () => {
  const w = world("th");
  const mk = () => challengeItems(w, 2);
  let items = mk();
  assert.equal(adaptTail(items, 1, [90, 95], 2), "up");
  assert.ok(items.slice(2).every((i) => tierOf(i.d) === 3));
  assert.equal(adaptTail(items, 2, [90, 95, 99], 2), null);       // đã ở bậc đích: không thay gì nữa
  items = mk();
  assert.equal(adaptTail(items, 1, [10, 20], 2), "down");
  assert.ok(items.slice(2).every((i) => tierOf(i.d) === 1));
  items = challengeItems(w, 1);
  assert.equal(adaptTail(items, 1, [10, 20], 1), null);           // không xuống dưới bậc 1
  items = challengeItems(w, 3);
  assert.equal(adaptTail(items, 1, [95, 95], 3), null);           // không lên quá bậc 3
  items = mk();
  assert.equal(adaptTail(items, 1, [90, 40], 2), null);           // không liên tiếp cùng chiều
  assert.equal(adaptTail(items, 0, [95], 2), null);               // mới 1 câu
});

test("adaptTail: giữ nguyên độ dài, loại câu, thế giới, các câu đã làm; không trùng câu", () => {
  const w = world("th");
  const items = stageItems(w, "words", 1);
  const before = items.map((i) => [i.type, i.w, i.cat]);
  const done = items.slice(0, 2).map(itemKey);
  assert.equal(adaptTail(items, 1, [95, 95], 1), "up");
  assert.deepEqual(items.map((i) => [i.type, i.w, i.cat]), before);
  assert.deepEqual(items.slice(0, 2).map(itemKey), done);
  assert.equal(new Set(items.map(itemKey)).size, items.length);
});

test("adaptTail: không có câu thay thế thì giữ nguyên (không lỗi)", () => {
  const w = world("final");
  const items = [{ type: "sent", d: w.sentences.find((s) => tierOf(s) === 2), cat: w.cat, w: w.id }, ...challengeItems(w, 2).slice(0, 2),
    { type: "sent", d: w.sentences.find((s) => tierOf(s) === 2), cat: w.cat, w: w.id }];
  items[3] = { ...items[3], d: w.sentences.filter((s) => tierOf(s) === 2)[1] };
  const copy = items.slice();
  // Bậc 3 chỉ có 2 câu: câu thay thế đầu tiên có, câu thứ hai có, nhưng không bao giờ ném lỗi
  assert.doesNotThrow(() => adaptTail(items, 1, [99, 99], 2));
  assert.equal(items.length, copy.length);
});

// ---------- v3.14.1: sửa theo bản rà soát ----------
test("adaptTail: mỗi câu chỉ dời một bậc theo đúng chiều, không bao giờ ngược chiều", () => {
  const w = world("th");
  const t1 = w.words.find((d) => tierOf(d) === 1), t2 = w.words.find((d) => tierOf(d) === 2), t3 = w.words.find((d) => tierOf(d) === 3);
  const mk = (rows) => rows.map((d) => ({ type: "word", d, cat: w.cat, w: w.id }));
  let items = mk([t2, t2, t1, t2]);
  items[1] = { ...items[1], d: w.words.filter((d) => tierOf(d) === 2)[1] };
  items[3] = { ...items[3], d: w.words.filter((d) => tierOf(d) === 2)[2] };
  assert.equal(adaptTail(items, 1, [95, 95], 2), "up");
  assert.deepEqual(items.slice(2).map((i) => tierOf(i.d)), [2, 3]);          // 1 → 2 (không nhảy tới 3), 2 → 3
  items = mk([t3, t3, t1, t3]);
  items[1] = { ...items[1], d: w.words.filter((d) => tierOf(d) === 3)[1] };
  items[3] = { ...items[3], d: w.words.filter((d) => tierOf(d) === 3)[2] };
  assert.equal(adaptTail(items, 1, [10, 10], 3), "down");
  assert.deepEqual(items.slice(2).map((i) => tierOf(i.d)), [1, 2]);          // bậc 1 KHÔNG bị kéo lên khi hạ độ khó
});

test("challengeReady: vừa lên bậc thì phải luyện ≥ 2 lượt ở bậc mới mới được thử thách tiếp", async () => {
  const { recordSkill } = await import("../../src/engine/game.js");
  store.save.skill = { th: 80 }; store.save.mastery = { th: 1 };
  assert.equal(challengeReady(store.save, "th"), true);
  finishChallenge(store.save, "th", 2, 95);
  assert.equal(store.save.mastery.th, 2);
  assert.equal(challengeReady(store.save, "th"), false);                     // không lên liền bậc 3
  recordSkill("th", 90); assert.equal(challengeReady(store.save, "th"), false);
  recordSkill("th", 90); assert.equal(challengeReady(store.save, "th"), true);
  assert.deepEqual(normalize({ lvl: { th: 2, vb: -1, sh: "x" } }).lvl, { th: 2 });
});
