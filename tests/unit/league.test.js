import test from "node:test";
import assert from "node:assert/strict";
import { SIZE, TIERS, ensureLeague, botsOf, standings, myRank, rollover, rewardOf, zoneOf, weekStart, daysLeft } from "../../src/engine/league.js";
import { weekKey } from "../../src/engine/session.js";
import { defaultSave, normalize } from "../../src/engine/storage.js";

const MON = new Date(2026, 11, 14, 9).getTime(); // thứ Hai 14/12/2026 9h (giờ máy)
const DAY = 864e5;
const fresh = (xp = 0, now = MON) => { const s = defaultSave(); s.xp = xp; ensureLeague(s, now); s.league.seed = 42; return s; };

test("bắt đầu: giải Đồng, XP cũ không tính vào tuần", () => {
  const s = fresh(500);
  assert.equal(s.league.tier, 0);
  assert.equal(s.league.week, weekKey(MON));
  const rows = standings(s, MON);
  assert.equal(rows.length, SIZE);
  assert.equal(rows.find((r) => r.you).xp, 0);
});

test("đối thủ cố định theo tuần/giải/hạt giống, tên không trùng, XP tăng dần trong tuần", () => {
  const s = fresh();
  const a = botsOf(s, s.league.week, 0), b = botsOf(s, s.league.week, 0);
  assert.deepEqual(a, b);
  assert.equal(new Set(a.map((x) => x.name)).size, SIZE - 1);
  assert.notDeepEqual(botsOf(s, "2026-W52", 0), a);
  const early = standings(s, MON + DAY), late = standings(s, MON + 5 * DAY);
  const sum = (rows) => rows.filter((r) => r.bot).reduce((n, r) => n + r.xp, 0);
  assert.ok(sum(late) > sum(early));
  for (const x of a) assert.ok(x.target >= TIERS[0].lo && x.target <= TIERS[0].hi);
});

test("xếp hạng giữa tuần: nhiều XP thì lên đầu, hòa điểm người chơi đứng trước", () => {
  const s = fresh();
  s.xp = 100000; assert.equal(myRank(s, MON + DAY), 1);
  s.xp = 0; assert.equal(myRank(s, weekStart(MON), 0), 1); // đầu tuần mọi người 0 XP → bạn đứng trước
  assert.equal(myRank(s, MON + 6 * DAY), SIZE);
});

test("vùng lên/xuống hạng và thưởng xu", () => {
  assert.equal(zoneOf(1, 0), "up"); assert.equal(zoneOf(5, 1), "up"); assert.equal(zoneOf(6, 1), "stay");
  assert.equal(zoneOf(16, 1), "down"); assert.equal(zoneOf(20, 0), "stay"); // Đồng không xuống nữa
  assert.equal(zoneOf(1, 4), "stay"); // Kim cương không lên nữa
  assert.deepEqual([1, 2, 3, 4, 10, 11].map(rewardOf), [50, 30, 30, 10, 10, 0]);
});

test("sang tuần mới: lên hạng, thưởng xu đúng một lần, bắt đầu tuần mới", () => {
  const s = fresh();
  s.xp = 5000; // thắng chắc
  assert.equal(rollover(s, MON + 3 * DAY), null); // cùng tuần: không làm gì
  const next = MON + 7 * DAY;
  const r = rollover(s, next);
  assert.equal(r.rank, 1); assert.equal(r.from, 0); assert.equal(r.to, 1); assert.equal(r.coins, 50); assert.equal(r.seen, false);
  assert.equal(s.shop.coins, 50); assert.equal(s.league.wins, 1); assert.equal(s.league.best, 1);
  assert.equal(s.league.week, weekKey(next)); assert.equal(s.league.base, 5000);
  assert.equal(rollover(s, next + DAY), null); // không trả thưởng hai lần
  assert.equal(s.shop.coins, 50);
});

test("không luyện cả tuần: xuống hạng, không có thưởng", () => {
  const s = fresh(); s.league.tier = 2; s.league.best = 2;
  const r = rollover(s, MON + 7 * DAY);
  assert.equal(r.rank, SIZE); assert.equal(r.to, 1); assert.equal(r.coins, 0);
  assert.equal(s.league.best, 2);
});

test("nghỉ nhiều tuần không lỗi; giải không vượt giới hạn", () => {
  const s = fresh(); s.league.tier = 4; s.xp = 99999;
  const r = rollover(s, MON + 70 * DAY);
  assert.equal(r.to, 4);
  assert.equal(s.league.week, weekKey(MON + 70 * DAY));
  assert.ok(daysLeft(MON) >= 1 && daysLeft(MON) <= 7);
});

test("lưu trữ: defaultSave/normalize giữ trường league và lọc rác", () => {
  const d = defaultSave();
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(d))).league, d.league);
  const s = fresh(10); s.xp = 3000; rollover(s, MON + 7 * DAY);
  const n = normalize(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(n.league, s.league);
  const bad = normalize({ ...defaultSave(), league: { tier: 9, base: -1, last: { week: 1 } } });
  assert.deepEqual(bad.league, {});
});
