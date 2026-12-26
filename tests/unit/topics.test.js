import { test } from "node:test";
import assert from "node:assert/strict";
import { TOPICS } from "../../src/data/worlds.js";
import { TOPIC_IDS, TOPIC_ICON, topicName, topicOf, topicItems, sayCount, pickTopic } from "../../src/engine/topics.js";
import { activeDays, daysAway, isComeback, diaryInvite, diaryPut, COMEBACK_SIZE } from "../../src/engine/habit.js";
import { review, itemKey, lookup } from "../../src/engine/srs.js";
import { defaultSave, normalize } from "../../src/engine/storage.js";
import { targetWords } from "../../src/engine/phone-score.js";
import { buildSession } from "../../src/engine/session.js";
import { store } from "../../src/engine/game.js";

const D = (s) => new Date(`${s}T09:00:00`).getTime();
test("mỗi mục đích có đủ câu, tên, biểu tượng; mọi câu chấm được trên máy và tra ngược được cho lịch ôn", () => {
  assert.deepEqual(TOPIC_IDS, ["daily", "travel", "work", "study"]);
  for (const id of TOPIC_IDS) {
    assert.ok(topicName(id) && TOPIC_ICON[id]);
    assert.ok(TOPICS[id].length >= 10);
    for (const it of topicItems(id)) {
      assert.ok(targetWords(it.d[0]), it.d[0]); assert.ok(it.d[1], it.d[0]);
      assert.deepEqual(lookup(itemKey(it)), it);
    }
  }
});
test("mục đích lạ hoặc chưa chọn → giao tiếp hằng ngày; lựa chọn còn nguyên sau khi nạp lại", () => {
  const s = defaultSave();
  assert.equal(topicOf(s), "daily");
  s.settings.topic = "constructor"; assert.equal(topicOf(s), "daily");
  s.settings.topic = "work"; assert.equal(topicOf(normalize(JSON.parse(JSON.stringify(s)))), "work");
});
test("nói được = lần đọc gần nhất đạt 75; chọn câu: đến hạn → mới → chưa đạt, câu đã nói được chỉ để bù", () => {
  const s = defaultSave(), [a, b, c, d] = topicItems("travel"), now = D("2026-12-26");
  s.settings.topic = "travel";
  review(s, a, 90, now); review(s, b, 40, now); review(s, c, 90, D("2026-12-01"));
  assert.equal(sayCount(s, "travel"), 2);
  assert.deepEqual(pickTopic(s, 2, { now }).map(itemKey), [c, d].map(itemKey));
  const all = pickTopic(s, 99, { now }).map(itemKey);
  assert.equal(all.length, 11); assert.equal(all.at(-1), itemKey(b)); assert.ok(!all.includes(itemKey(a)));
  assert.equal(pickTopic(s, 99, { now, fill: true }).length, 12);
});
test("Luyện 5 phút có 2 câu đúng mục đích, vẫn đủ 8 câu, 1 tai nạn, không trùng; buổi quay lại chỉ 4 câu", () => {
  const s = (store.save = defaultSave()); s.settings.topic = "work"; s.skill = { th: 20, final: 30 };
  for (let k = 0; k < 40; k++) {
    for (const [size, topics] of [[8, 2], [COMEBACK_SIZE, 1]]) {
      const it = buildSession(s, Date.now(), size);
      assert.equal(it.length, size);
      assert.equal(new Set(it.map(itemKey)).size, size);
      assert.equal(it.filter((x) => x.type === "accident").length, 1);
      assert.deepEqual(it.filter((x) => x.cat === "topic").map((x) => x.w), Array(topics).fill("work"));
    }
  }
});
test("nhiều thẻ đến hạn: buổi quay lại vẫn 4 câu, không dồn hết nợ ôn tập", () => {
  const s = (store.save = defaultSave());
  for (const it of topicItems("daily").slice(0, 9)) review(s, it, 20, D("2026-11-01"));
  const it = buildSession(s, D("2026-12-26"), COMEBACK_SIZE);
  assert.equal(it.length, 4); assert.equal(it.filter((x) => x.type === "accident").length, 1);
});
test("ngày nghỉ và tổng ngày luyện: nghỉ không làm mất tổng số ngày", () => {
  const s = defaultSave(), now = D("2026-12-26");
  assert.equal(daysAway(s, now), 0); assert.equal(isComeback(s, now), false);
  s.last = "2026-12-24"; assert.equal(isComeback(s, now), false);
  s.last = "2026-12-23"; assert.equal(isComeback(s, now), true);
  s.last = "2026-12-27"; assert.equal(daysAway(s, now), 0); // đổi múi giờ
  s.daylog = [{ answers: 3 }, { answers: 0 }, { answers: 1 }]; assert.equal(activeDays(s), 2);
  s.hist = [{}, {}, {}]; assert.equal(activeDays(s), 3);
  s.streak = 6; assert.equal(activeDays(s), 6); // không mâu thuẫn với chuỗi
});
test("nhật ký giọng: giữ mãi bản đầu, thay bản mới nhất; chỉ mời đúng lúc", () => {
  const r = (d) => ({ d }), now = D("2026-12-26");
  assert.deepEqual(diaryPut({}, r("2026-12-01")), { first: r("2026-12-01") });
  assert.deepEqual(diaryPut({ first: r("2026-12-01") }, r("2026-12-01")), { first: r("2026-12-01") });
  assert.deepEqual(diaryPut({ first: r("2026-12-01"), last: r("2026-12-10") }, r("2026-12-26")), { first: r("2026-12-01"), last: r("2026-12-26") });
  assert.equal(diaryInvite({}, 1, now), "first"); assert.equal(diaryInvite({}, 9, now), null);
  assert.equal(diaryInvite({ first: r("2026-12-12") }, 9, now), "again");
  assert.equal(diaryInvite({ first: r("2026-12-01"), last: r("2026-12-20") }, 9, now), null);
});
