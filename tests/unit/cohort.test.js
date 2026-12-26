import { test } from "node:test";
import assert from "node:assert/strict";
import { summarize, participant, prePost, agreement, median, daysBetween, toCSV } from "../../src/engine/cohort.js";

const day = (n) => new Date(Date.UTC(2026, 10, 1 + n)).toISOString().slice(0, 10); // 2026-11-01 + n ngày
const log = (n, secs = 600, answers = 20) => ({ d: day(n), secs, answers, correct: answers / 2, modes: {} });
// A: luyện ngày 0–9, kiểm tra lại ngày 14; B: chỉ luyện ngày 0–2; C: mới tham gia 3 ngày
const A = { code: "A1", joined: day(0), exported: day(28) + "T00:00:00Z", hist: [{ d: day(0), skill: { final: 30, th: 40, lrn: 80 } }, { d: day(14), skill: { final: 50, th: 52, lrn: 78 } }],
  daylog: Array.from({ length: 10 }, (_, i) => log(i)), errs: { "Bỏ âm cuối": 5 } };
const B = { code: "B2", joined: day(0), exported: day(28) + "T00:00:00Z", hist: [{ d: day(0), skill: { final: 20, th: 60, lrn: 50 } }, { d: day(3), skill: { final: 25, th: 60, lrn: 50 } }],
  daylog: [log(0, 300), log(1, 300), log(2, 0, 0), log(2.0)], errs: { "Bỏ âm cuối": 2, "TH → T": 4 } };
const C = { code: "C3", joined: day(0), exported: day(3) + "T00:00:00Z", hist: [{ d: day(0), skill: { final: 40 } }], daylog: [log(0), log(3)], errs: {} };

test("tiện ích: số ngày, trung vị, CSV", () => {
  assert.equal(daysBetween(day(0), day(28)), 28);
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 2, 3]), 2.5);
  assert.equal(toCSV([["a", 'b"c', "x,y"], [1, null, 2]]), 'a,"b""c","x,y"\n1,,2\n');
});
test("trước/sau: cần mốc sau cách mốc đầu ≥ 7 ngày", () => {
  assert.deepEqual(prePost(A, "final"), { pre: 30, post: 50 });
  assert.deepEqual(prePost(B, "final"), { pre: 20, post: null });
  assert.equal(prePost(C, "th"), null);
});
test("từng người: ngày hoạt động, phút/ngày, 2 nhóm yếu nhất và mức tăng", () => {
  const a = participant(A);
  assert.equal(a.activeDays, 10);
  assert.equal(a.minPerActiveDay, 10);
  assert.equal(a.lastActiveDay, 9);
  assert.deepEqual(a.weakCats, ["final", "th"]);
  assert.equal(a.weakGain, 16); // (20 + 12) / 2
  assert.equal(participant(B).weakGain, null);
});
test("số ngày theo dõi: xuất báo cáo buổi sáng ở Việt Nam (giờ UTC còn là hôm trước) không bị thiếu một ngày", () => {
  assert.equal(participant({ ...C, exported: day(6) + "T23:30:00Z", daylog: [log(0), log(7)] }).observed, 7);
});
test("nhóm: giữ chân chỉ tính người theo dõi đủ ngày; trước/sau; mục tiêu thành công", () => {
  const s = summarize([A, B, C]);
  assert.equal(s.n, 3);
  assert.deepEqual(s.retention[1], { n: 3, rate: 1 });        // C luyện lại ngày 3
  assert.deepEqual(s.retention[7], { n: 2, rate: 0.5 });      // C chưa đủ 7 ngày; A còn, B bỏ
  assert.deepEqual(s.retention[28], { n: 2, rate: 0 });
  assert.deepEqual(s.cats.final, { n: 1, pre: 30, post: 50, delta: 20, sd: null, improved: 1 });
  assert.equal(s.weakGain, 16);
  assert.deepEqual(s.goals, { weakGain: true, d7: true });
  assert.deepEqual(s.topErrors[0], ["Bỏ âm cuối", 7]);
});
test("độ khớp máy–người: báo nhầm, bỏ sót, đề xuất ngưỡng giữ báo nhầm < 15%", () => {
  // 10 câu người nghe thấy dễ hiểu (rating 7), 10 câu khó hiểu (rating 3)
  const items = [
    ...[95, 90, 88, 85, 80, 78, 72, 66, 62, 58].map((score) => ({ score, rating: 7 })),
    ...[70, 60, 52, 50, 45, 40, 35, 30, 20, 10].map((score) => ({ score, rating: 3 })),
    { score: null, rating: 5 }
  ];
  const a = agreement(items);
  assert.equal(a.n, 20);
  const row = (t) => a.rows.find((r) => r.t === t);
  assert.equal(row(60).falseAlarm, 0.1);  // 58 < 60
  assert.equal(row(60).miss, 0.2);        // 70, 60 ≥ 60
  assert.equal(row(75).falseAlarm, 0.4);
  // Ngưỡng 55: báo nhầm 0%, bỏ sót 20% (70, 60), chính xác 18/20 = 90% → tốt hơn 60 (báo nhầm 10%, chính xác 85%)
  assert.equal(row(55).accuracy, 0.9);
  assert.equal(row(60).accuracy, 0.85);
  assert.equal(a.recommend, 55);
  assert.ok(a.r > 0.7);
  assert.equal(agreement([]).recommend, null);
});
