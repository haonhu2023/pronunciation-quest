// v3.13: thế giới "Nhấn câu & nhịp điệu" (rhythm): loại câu sstress, chấm điểm, dữ liệu, các bảng chuyển loại.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { store, WORLDS, tierOf, stageItems, firstKind, stagesOf, diagItems, CAT_NAME, STAGE_SIZE } from "../../src/engine/game.js";
import { defaultSave } from "../../src/engine/storage.js";
import { scoreStress } from "../../src/engine/scoring.js";
import { challengeItems, adaptTail } from "../../src/engine/levels.js";
import { review, lookup, itemKey } from "../../src/engine/srs.js";
import { errDrill, topErrors, FAMILY_CAT } from "../../src/engine/session.js";
import { familyOf, ERROR_LINES, DRILL_LINES } from "../../src/data/humor.js";
import { BOSSES } from "../../src/engine/modes.js";
import { FUNCTION_WORDS, tokensOf, isStrongToken } from "../../tools/function-words.mjs";
import { LISTS } from "../../tools/lists.mjs";

beforeEach(() => { store.save = defaultSave(); });
const rhythm = WORLDS.find((w) => w.cat === "rhythm");

test("scoreStress: đúng hết 100; mỗi từ sai trừ 1/n; nhấn nhầm ưu tiên hơn bỏ sót; không âm", () => {
  assert.deepEqual(scoreStress([1, 3], [1, 3], 5), { score: 100, wrong: [], missed: [], err: null });
  const a = scoreStress([1, 3], [0, 1, 3], 5);
  assert.deepEqual([a.score, a.wrong, a.err.key, a.err.index], [80, [0], "Nhấn nhầm từ chức năng", 0]);
  const b = scoreStress([1, 3], [1], 5);
  assert.deepEqual([b.score, b.missed, b.err.key, b.err.index], [80, [3], "Bỏ nhấn từ nội dung", 3]);
  const both = scoreStress([1, 3], [0], 5);
  assert.equal(both.err.key, "Nhấn nhầm từ chức năng");
  assert.equal(scoreStress([0, 1, 2], [3, 4, 5], 3).score, 0);
  assert.equal(scoreStress([1], [], 0).score <= 100, true);          // n = 0 không chia cho 0
  assert.equal(scoreStress([1, 3], [3, 1, 1, 3], 5).score, 100);     // chạm trùng không làm sai
});

test("dữ liệu sstress: ≥ 20 hàng, đủ 3 bậc, chỉ số hợp lệ, câu 3-9 từ, không trùng", () => {
  assert.ok(rhythm.sstress.length >= 20);
  for (const t of [1, 2, 3]) assert.ok(rhythm.sstress.some((d) => tierOf(d) === t), `thiếu bậc ${t}`);
  assert.equal(new Set(rhythm.sstress.map((d) => d[0].toLowerCase())).size, rhythm.sstress.length);
  for (const [s, strong, vi] of rhythm.sstress) {
    const n = s.split(" ").length;
    assert.ok(n >= 3 && n <= 9, s);
    assert.ok(strong.length >= 1 && strong.length < n, s);
    assert.ok(strong.every((i) => Number.isInteger(i) && i >= 0 && i < n), s);
    assert.ok(vi.length > 3, s);
  }
});

test("nguồn sstress: từ HOA không phải từ chức năng, từ thường phải là từ chức năng (không mơ hồ)", () => {
  for (const [raw] of LISTS.rhythm.sstress) {
    const toks = tokensOf(raw);
    for (const tk of toks) {
      if (isStrongToken(tk)) assert.ok(!FUNCTION_WORDS.has(tk.toLowerCase()), `${tk} trong "${raw}" là từ chức năng`);
      else assert.ok(FUNCTION_WORDS.has(tk.toLowerCase()), `${tk} trong "${raw}" viết thường nhưng không phải từ chức năng`);
    }
  }
  // Phủ định luôn được nhấn: "can't" không thuộc danh sách từ chức năng
  assert.ok(!FUNCTION_WORDS.has("can't") && !FUNCTION_WORDS.has("don't"));
  assert.ok(isStrongToken("CAN'T") && !isStrongToken("I") && !isStrongToken("A") && !isStrongToken("the"));
});

test("thế giới rhythm: có sau Trọng âm từ, trước Boss; mở khi qua Trọng âm từ; màn đầu là sstress", () => {
  const cats = WORLDS.map((w) => w.cat);
  assert.equal(cats[cats.indexOf("stress") + 1], "rhythm");
  assert.equal(cats.at(-1), "mix");
  assert.equal(firstKind(rhythm), "sstress");
  assert.deepEqual(stagesOf(rhythm), ["sstress", "words", "sent"]);
  assert.ok(CAT_NAME.rhythm && BOSSES.rhythm && BOSSES.rhythm.lines.win);
  assert.equal(rhythm.words.length, 30); assert.equal(rhythm.sentences.length, 15);
});

test("stageItems/challengeItems/adaptTail chạy với sstress, đủ số câu, đúng loại", () => {
  for (const T of [1, 2, 3]) {
    store.save.mastery = { rhythm: T - 1 };
    const s = stageItems(rhythm, "sstress");
    assert.equal(s.length, STAGE_SIZE.sstress);
    assert.ok(s.every((i) => i.type === "sstress" && tierOf(i.d) <= T));
    const c = challengeItems(rhythm, T);
    assert.equal(c.length, 6);
    assert.equal(c.filter((i) => i.type === "sstress").length, 2);
    assert.equal(new Set(c.map(itemKey)).size, c.length);
  }
  const items = stageItems(rhythm, "sstress", 1);
  assert.equal(adaptTail(items, 1, [95, 95], 1), "up");
  assert.ok(items.slice(2).every((i) => i.type === "sstress" && tierOf(i.d) === 2));
});

test("srs: mục sstress tra lại được sau khi ôn (chặn lỗi quên buildIndex làm thẻ rơi im lặng)", () => {
  const it = stageItems(rhythm, "sstress")[0];
  review(store.save, it, 40, Date.now());
  assert.ok(lookup(itemKey(it)));
  assert.equal(lookup(itemKey(it)).d[0], it.d[0]);
});

test("diagItems: 2 câu mỗi nhóm, nhóm rhythm là 2 câu sstress bậc ≤ 2; không mic thì vẫn không có câu đọc", () => {
  for (const can of [true, false]) {
    const items = diagItems(can).filter((i) => i.cat === "rhythm");
    assert.equal(items.length, 2);
    assert.ok(items.every((i) => i.type === "sstress" && tierOf(i.d) <= 2));
  }
});

test("lỗi nhấn câu: phân loại họ rhythm, không nhầm với trọng âm từ; có lời Mo; errDrill ra câu sstress", () => {
  for (const k of ["Nhấn nhầm từ chức năng", "Bỏ nhấn từ nội dung"]) assert.equal(familyOf(k), "rhythm", k);
  assert.equal(familyOf("Sai trọng âm"), "stress");
  assert.equal(FAMILY_CAT.rhythm, "rhythm");
  for (const p of ["hien", "khia"]) { assert.ok(ERROR_LINES[p].rhythm.length >= 1); assert.ok(DRILL_LINES[p].rhythm[0].includes("{word}")); }
  store.save.errs = { "Nhấn nhầm từ chức năng": 4 };
  assert.deepEqual(topErrors(store.save).map((e) => e.cat), ["rhythm"]);
  const d = errDrill(store.save);
  assert.ok(d.length >= 4 && d.every((i) => i.cat === "rhythm"));
  assert.ok(d.some((i) => i.type === "sstress"));
});

test("lỗi Azure 'Ngắt hơi sai chỗ': họ pause có lời Mo nói về ngừng hơi (không dùng lời nhấn từ), luyện ở thế giới nhịp", () => {
  assert.equal(familyOf("Ngắt hơi sai chỗ"), "pause");
  assert.equal(familyOf("Đọc đều đều"), "stress");
  assert.equal(FAMILY_CAT.pause, "rhythm");
  for (const p of ["hien", "khia"]) {
    assert.ok(ERROR_LINES[p].pause.length >= 1);
    assert.ok(DRILL_LINES[p].pause[0].includes("{word}"));
    assert.ok(ERROR_LINES[p].pause.every((l) => !/the, a, to|“The”/.test(l)), "lời Mo phải nói về ngừng hơi");
  }
  store.save.errs = { "Ngắt hơi sai chỗ": 4 };
  assert.deepEqual(topErrors(store.save).map((e) => e.cat), ["rhythm"]);
  const d = errDrill(store.save);
  assert.ok(d.length >= 4 && d.every((i) => i.cat === "rhythm"));
});
