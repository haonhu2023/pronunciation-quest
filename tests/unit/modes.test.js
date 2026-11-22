import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { store, tierOf, REAL } from "../../src/engine/game.js";
import { defaultSave } from "../../src/engine/storage.js";
import { comboMult, speedPool, survivalTier, survivalItem } from "../../src/engine/modes.js";

beforeEach(() => { store.save = defaultSave(); });

test("hệ số combo x1 → x4", () => {
  assert.deepEqual([0, 1, 2, 3, 5, 6, 9, 30].map(comboMult), [1, 1, 1, 2, 2, 3, 4, 4]);
});
test("Tốc độ: chỉ lấy cặp từ của thế giới đã mở, trong bậc phù hợp kỹ năng", () => {
  const p = speedPool();
  assert.ok(p.length > 5);
  assert.ok(p.every((it) => it.w === "final" && it.type === "listen" && tierOf(it.d) <= 2)); // mới chơi: chỉ thế giới đầu mở
  store.save.prog = Object.fromEntries(REAL.map((w) => [w.id, { listen: 1, sort: 1, stress: 1, words: 1, sent: 1 }]));
  store.save.skill = { final: 10 };
  const all = speedPool();
  assert.ok(new Set(all.map((it) => it.w)).size >= 6);
  assert.ok(all.filter((it) => it.w === "final").every((it) => tierOf(it.d) === 1));
});
test("Sinh tồn: bậc tăng mỗi 5 câu đúng; câu đúng bậc, không lặp sớm", () => {
  assert.deepEqual([0, 4, 5, 9, 10, 40].map(survivalTier), [1, 1, 2, 2, 3, 3]);
  store.save.prog = Object.fromEntries(REAL.map((w) => [w.id, { listen: 1, sort: 1, stress: 1, words: 1, sent: 1 }]));
  const seen = new Set(), keys = new Set();
  for (let i = 0; i < 20; i++) { const it = survivalItem(0, seen); assert.equal(tierOf(it.d), 1); keys.add(it.type + it.d[0] + it.d[1]); }
  assert.equal(keys.size, 20);
  const types = new Set(Array.from({ length: 60 }, () => survivalItem(12).type));
  assert.deepEqual([...types].sort(), ["listen", "sort", "stress"]);
});
