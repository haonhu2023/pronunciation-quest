import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreWord, scoreSentence, toStars } from "../../src/engine/scoring.js";

test("scoreWord: đúng ở phương án đầu = 100, ở phương án sau = 85", () => {
  assert.equal(scoreWord("think", ["think"]).score, 100);
  assert.equal(scoreWord("think", ["sink", "think"]).score, 85);
});
test("scoreWord: sai thì tối đa 60, không nghe được = 0", () => {
  const s = scoreWord("think", ["sink"]);
  assert.ok(s.score > 0 && s.score <= 60);
  assert.equal(s.heard, "sink");
  assert.equal(scoreWord("think", []).score, 0);
});
test("scoreSentence: đánh dấu từ sai và chẩn đoán lỗi", () => {
  const s = scoreSentence("I think this is the third thing.", ["I tink dis is the tird ting"]);
  assert.equal(s.score, 43);
  assert.deepEqual(s.marks, [true, false, false, true, true, false, false]);
  assert.deepEqual(s.errs.map((e) => e.word + ":" + e.key), ["think:TH → T", "this:TH → D"]);
});
test("scoreSentence: chọn phương án tốt nhất trong các phương án", () => {
  const s = scoreSentence("she sells shells", ["see sells shells", "she sells shells"]);
  assert.equal(s.score, 100);
});
test("toStars", () => {
  assert.deepEqual([95, 80, 60, 40].map(toStars), [3, 2, 1, 0]);
});
