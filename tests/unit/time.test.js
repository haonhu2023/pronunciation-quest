// Múi giờ và giờ mùa hè: chuỗi ngày, giải đấu không được mất hay thưởng hai lần. Chạy ở New York (có đổi giờ).
process.env.TZ = "America/New_York";
import test from "node:test";
import assert from "node:assert/strict";
import { store, touchStreak } from "../../src/engine/game.js";
import { rollover, ensureLeague } from "../../src/engine/league.js";
import { defaultSave } from "../../src/engine/storage.js";

const at = (...a) => new Date(...a).getTime();
test("chuỗi ngày không đứt vào ngày đổi giờ mùa hè (ngày 25 giờ và 23 giờ)", () => {
  store.save = { ...defaultSave(), streak: 9, last: "2026-10-31" };
  touchStreak(at(2026, 10, 1, 23, 30)); // 01/11/2026 dài 25 giờ
  assert.equal(store.save.streak, 10);
  store.save = { ...defaultSave(), streak: 9, last: "2026-03-08" }; // 08/03/2026 dài 23 giờ
  touchStreak(at(2026, 2, 9, 0, 30));
  assert.equal(store.save.streak, 10);
});
test("bay về phía tây (ngày lùi lại một ngày): giữ nguyên chuỗi, hôm sau cộng tiếp", () => {
  store.save = { ...defaultSave(), streak: 9, last: "2026-12-25" };
  assert.equal(touchStreak(at(2026, 11, 24, 20)), null);
  assert.equal(store.save.streak, 9); assert.equal(store.save.last, "2026-12-25");
  touchStreak(at(2026, 11, 26, 9));
  assert.equal(store.save.streak, 10);
});
test("giải đấu: đồng hồ lùi về tuần trước thì không tổng kết, không thưởng; lệch xa thì mở lại tuần hiện tại", () => {
  const s = defaultSave(), mon = at(2026, 11, 28, 1), sun = at(2026, 11, 27, 20);
  ensureLeague(s, mon); s.xp += 9999;
  assert.equal(rollover(s, sun), null);
  assert.equal(s.shop.coins, 0); assert.equal(s.league.base, 0);
  assert.equal(rollover(s, mon), null);
  assert.ok(rollover(s, at(2027, 0, 4, 9)), "tuần sau vẫn tổng kết bình thường");
  const f = defaultSave(); ensureLeague(f, at(2030, 0, 10)); f.xp = 500;
  assert.equal(rollover(f, sun), null);
  assert.equal(f.league.base, 500); assert.equal(f.shop.coins, 0);
  assert.ok(rollover(f, at(2026, 11, 29)));
});
