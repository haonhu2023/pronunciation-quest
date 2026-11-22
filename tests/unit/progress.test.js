import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { store, recordSkill, snapshot, series, progressSince, bestProgress, daysSinceDiag, HIST_MAX } from "../../src/engine/game.js";
import { defaultSave } from "../../src/engine/storage.js";

const D = (s) => new Date(`${s}T10:00:00`).getTime();
beforeEach(() => { store.save = defaultSave(); });

test("mỗi ngày một mốc, trong ngày thì ghi đè", () => {
  store.save.skill = { th: 20 };
  snapshot(D("2026-11-22"));
  recordSkill("th", 100, D("2026-11-22"));
  recordSkill("th", 100, D("2026-11-23"));
  assert.deepEqual(store.save.hist.map((h) => h.d), ["2026-11-22", "2026-11-23"]);
  assert.deepEqual(series("th").map((p) => p.v), [32, 42]);
});
test("tiến bộ so với mốc đầu; nhóm tiến bộ nhiều nhất", () => {
  store.save.skill = { th: 20, final: 50, lrn: 80 };
  snapshot(D("2026-11-01"));
  store.save.skill = { th: 45, final: 55, lrn: 70 };
  snapshot(D("2026-11-20"));
  assert.deepEqual(progressSince("th"), { from: 20, to: 45, fromDay: "2026-11-01", delta: 25, points: 2 });
  assert.equal(progressSince("lrn").delta, -10);
  assert.equal(progressSince("vowel"), null);
  assert.equal(bestProgress().cat, "th");
});
test("không có nhóm nào tăng thì không có 'tiến bộ nhiều nhất'", () => {
  store.save.skill = { th: 50 }; snapshot(D("2026-11-01"));
  store.save.skill = { th: 40 }; snapshot(D("2026-11-02"));
  assert.equal(bestProgress(), null);
});
test("lịch sử giới hạn 365 mốc", () => {
  store.save.skill = { th: 1 };
  for (let i = 0; i < HIST_MAX + 20; i++) snapshot(D("2025-01-01") + i * 864e5);
  assert.equal(store.save.hist.length, HIST_MAX);
});
test("số ngày từ lần kiểm tra đầu vào", () => {
  assert.equal(daysSinceDiag(D("2026-11-22")), null);
  store.save.diag = "2026-11-08";
  assert.equal(daysSinceDiag(D("2026-11-22")), 14);
});
test("miền trục sparkline: theo dữ liệu, rộng tối thiểu 30, nằm trong 0–100", async () => {
  const { yDomain } = await import("../../src/ui/charts.js");
  assert.deepEqual(yDomain([50, 60]), [40, 70]);
  assert.deepEqual(yDomain([0, 5]), [0, 30]);
  assert.deepEqual(yDomain([98, 100]), [70, 100]);
  assert.deepEqual(yDomain([10, 90]), [10, 90]);
  assert.deepEqual(yDomain([40]), [25, 55]);
});
