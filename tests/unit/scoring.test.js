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

// Người đọc ĐÚNG không được mất điểm (và không bị ghi lỗi oan) chỉ vì cách máy viết chữ
test("mọi câu trong app: đổi cách ghi mà không đổi cách đọc thì vẫn 100 điểm, không lỗi", async () => {
  const { WORLDS, TWISTERS, TOPICS, USAGE } = await import("../../src/data/worlds.js");
  const { scoreSentence } = await import("../../src/engine/scoring.js");
  const all = [...WORLDS.flatMap((w) => w.sentences || []), ...TWISTERS, ...Object.values(TOPICS).flat(), ...Object.values(USAGE).flat()].map((d) => d[0]);
  const full = { "I'm": "I am", "I'd": "I would", "I'll": "I will", "I've": "I have", "don't": "do not", "doesn't": "does not", "didn't": "did not", "Let's": "let us", "That's": "that is", "What's": "what is", "shouldn't": "should not" };
  const ways = [
    (s) => s.replace(/[A-Za-z]+'[a-z]+/g, (w) => full[w] || w),
    (s) => s.replace(/\b(don|doesn|didn|shouldn|I|That|Let|What)'(t|m|s)\b/g, "$1$2"),
    (s) => s.replace(/\bI have\b/g, "I've").replace(/\bI want to\b/g, "I wanna"),
    (s) => s.replace(/ and /g, " & "), (s) => s.replace(/every day/gi, "everyday").replace(/a lot/g, "alot")
  ];
  let n = 0;
  for (const s of all) for (const f of ways) {
    const h = f(s); if (h === s) continue;
    n++; const r = scoreSentence(s, [h]);
    assert.equal(r.score, 100, `${s} ← ${h}`); assert.deepEqual(r.errs, []);
  }
  assert.ok(n > 70, `chỉ thử ${n}`);
});
test("nới cách ghi không che lỗi thật", async () => {
  const { scoreSentence, scoreWord } = await import("../../src/engine/scoring.js");
  for (const [t, h] of [["I'll send you the file", "ill send you the file"], ["That's a good question.", "that a good question"], ["Let's take a photo.", "let take a photo"], ["I want to go home.", "I want go home"], ["We're late", "were late"], ["I didn't see him", "I did see him"]])
    assert.ok(scoreSentence(t, [h]).score < 100, `${t} ← ${h}`);
  assert.equal(scoreWord("football", ["foot ball"]).score, 100);
  assert.ok(scoreWord("seat", ["sea"]).score < 75);
});
