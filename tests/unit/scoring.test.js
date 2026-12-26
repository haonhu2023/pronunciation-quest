import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreWord, scoreSentence, scorePair, toStars } from "../../src/engine/scoring.js";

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

test("máy trả số bằng chữ số (three → 3) vẫn được tính là đọc đúng", async () => {
  const { norm } = await import("../../src/engine/util.js");
  assert.equal(scoreWord("three", ["3"]).score, 100);
  assert.equal(scoreWord("thirty", ["30"]).score, 100);
  assert.equal(scoreWord("nine", ["9:00"]).score, 100);
  assert.equal(scoreSentence("We waited for the buses for twenty minutes.", ["we waited for the buses for 20 minutes"]).score, 100);
  assert.equal(scoreSentence("She asked three friends to watch the sixth show.", ["she asked 3 friends to watch the 6th show"]).score, 100);
  assert.equal(scoreSentence("The thirty-three thieves thought that they thrilled the throne.", ["the 33 thieves thought that they thrilled the throne"]).score, 100);
  assert.equal(scorePair("three", "tree", ["3 tree"]).score, 100);
  assert.equal(norm("I spent the first 12 months"), "i spent the first twelve months");
  assert.equal(norm("1,000 people and 21st"), "one thousand people and twenty first");
  // vẫn bắt được lỗi thật
  assert.ok(scoreWord("three", ["tree"]).score < 75);
});

test("từ đồng âm: đọc đúng mà trình duyệt ghi chữ khác thì không bị trừ điểm, không báo lỗi", async () => {
  const { scoreWord, scoreSentence, scorePair } = await import("../../src/engine/scoring.js");
  for (const [w, h] of [["missed", "mist"], ["right", "write"], ["world", "whirled"], ["eight", "ate"], ["red", "read"]]) assert.equal(scoreWord(w, [h]).score, 100, `${w} → ${h}`);
  assert.equal(scoreWord("missed", ["mist"]).heard, "missed");
  const s = scoreSentence("I missed the red bus", ["i mist the read bus"]);
  assert.equal(s.score, 100); assert.deepEqual(s.errs, []);
  for (const [w, h] of [["sheep", "ship"], ["base", "bass"], ["will", "we'll"]]) assert.ok(scoreWord(w, [h]).score < 75, `${w} → ${h}`); // vẫn bắt lỗi thật
  assert.ok(scorePair("ship", "sheep", ["sheep sheep"]).score < 75);
});
test("không cặp luyện phân biệt nào bị coi là đồng âm", async () => {
  const { sameSound } = await import("../../src/engine/scoring.js");
  const { WORLDS, ACCIDENTS } = await import("../../src/data/worlds.js");
  for (const [a, b] of [...WORLDS.flatMap((w) => w.pairs || []), ...ACCIDENTS.map((x) => x.pair)]) assert.ok(!sameSound(a.toLowerCase(), b.toLowerCase()), `${a}/${b}`);
});
test("dấu nháy cong và chữ có dấu không làm mất điểm", async () => {
  const { scoreSentence } = await import("../../src/engine/scoring.js");
  assert.equal(scoreSentence("I don't like the cafe", ["I don’t like the café"]).score, 100);
});
test("dạng viết tắt và viết đủ tính như nhau (can't / cannot, I will / I'll)", async () => {
  const { scoreSentence } = await import("../../src/engine/scoring.js");
  for (const [t, h] of [["We can't wait in the rain", "we cannot wait in the rain"], ["She doesn't like cold coffee", "she does not like cold coffee"], ["I will call you after the meeting", "I'll call you after the meeting"], ["Please don't lose the keys", "please do not lose the keys"]])
    assert.equal(scoreSentence(t, [h]).score, 100, h);
  assert.ok(scoreSentence("We can't wait in the rain", ["we can wait in the rain"]).score < 100); // nuốt /t/ cuối vẫn bị bắt
});
