import { test } from "node:test";
import assert from "node:assert/strict";
import { review, dueItems, countDue, itemKey, lookup, INTERVALS } from "../../src/engine/srs.js";
import { defaultSave } from "../../src/engine/storage.js";
import { WORLDS } from "../../src/data/worlds.js";
import { stageItems } from "../../src/engine/game.js";
import { addDays, dayStr } from "../../src/engine/util.js";

const th = WORLDS.find((w) => w.id === "th");
const word = { type: "word", d: th.words[0], cat: "th", w: "th" };
const pair = { type: "listen", d: th.pairs[0], cat: "th", w: "th" };
const D = (s) => new Date(`${s}T09:00:00`).getTime(); // 9h sáng giờ máy

test("khóa mục ổn định và tra ngược ra đúng câu hỏi", () => {
  assert.equal(itemKey(word), "word:th:think");
  assert.equal(itemKey(pair), "listen:th:think|sink");
  assert.deepEqual(lookup(itemKey(pair)), pair);
});
test("sai → hộp 1, quay lại ngày mai; đúng lần đầu → hộp 2 (3 ngày)", () => {
  const s = defaultSave();
  assert.deepEqual(review(s, word, 40, D("2026-11-22")), { b: 1, due: "2026-11-23", s: 40 });
  assert.deepEqual(review(s, pair, 100, D("2026-11-22")), { b: 2, due: "2026-11-25", s: 100 });
});
test("đúng liên tiếp thì giãn 1 → 3 → 7 → 14 → 30 ngày, tối đa hộp 5; sai thì về hộp 1", () => {
  const s = defaultSave();
  let day = "2026-11-01";
  day = review(s, word, 0, D(day)).due; // ôn đúng ngày hẹn
  const seen = [];
  for (let k = 0; k < 6; k++) { const r = review(s, word, 90, D(day)); seen.push(r.b); day = r.due; }
  assert.deepEqual(seen, [2, 3, 4, 5, 5, 5]);
  assert.equal(INTERVALS[4], 30);
  assert.equal(review(s, word, 50, D(day)).b, 1);
});
test("đọc đúng nhiều lần trong cùng một ngày không đẩy lịch ra xa; sai thì vẫn hẹn ngày mai dù làm lại đúng", () => {
  const s = defaultSave(), d = D("2026-11-22");
  for (let k = 0; k < 5; k++) review(s, word, 90, d);
  assert.deepEqual(s.srs[itemKey(word)], { b: 2, due: "2026-11-25", s: 90 });
  review(s, word, 40, d); review(s, word, 95, d);
  assert.deepEqual(s.srs[itemKey(word)], { b: 1, due: "2026-11-23", s: 95 });
  assert.equal(review(s, word, 90, D("2026-11-23")).b, 2); // đến hạn, đúng → mới lên hộp
});
test("dueItems: chỉ mục đến hạn, hạn sớm và hộp thấp trước, bỏ mục không còn trong dữ liệu", () => {
  const s = defaultSave();
  review(s, word, 40, D("2026-11-20"));   // hạn 21
  review(s, pair, 100, D("2026-11-20"));  // hạn 23
  s.srs["word:th:không-tồn-tại"] = { b: 1, due: "2026-11-01", s: 0 };
  assert.deepEqual(dueItems(s, D("2026-11-20")), []);
  assert.deepEqual(dueItems(s, D("2026-11-22")).map(itemKey), ["word:th:think"]);
  assert.deepEqual(dueItems(s, D("2026-11-23")).map(itemKey), ["word:th:think", "listen:th:think|sink"]);
  assert.equal(countDue(s, D("2026-11-23")), 2);
  assert.equal(dueItems(s, D("2026-11-23"), 1).length, 1);
});
test("mục không có thế giới (dữ liệu cũ) thì không theo dõi", () => {
  assert.equal(review(defaultSave(), { type: "word", d: ["x"] }, 10), null);
});
test("mọi câu hỏi tạo từ màn chơi đều có khóa tra ngược được", () => {
  for (const w of WORLDS) for (const k of ["listen", "sort", "stress", "words", "sent"]) {
    if (k === "listen" && !w.pairs) continue;
    if ((k === "sort" && !w.sorts) || (k === "stress" && !w.stress)) continue;
    for (const it of stageItems(w, k)) assert.ok(lookup(itemKey(it)), itemKey(it));
  }
});
test("addDays/dayStr theo giờ địa phương", () => {
  assert.equal(addDays("2026-12-30", 3), "2027-01-02");
  assert.equal(dayStr(new Date(2026, 10, 22, 23, 59)), "2026-11-22");
});
