import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { store, touchStreak, REAL } from "../../src/engine/game.js";
import { defaultSave } from "../../src/engine/storage.js";
import { emit, dayProgress, setting } from "../../src/engine/events.js";
import { makeQuests, progressQuests, TEMPLATES, QUEST_XP, ALL_BONUS_XP } from "../../src/engine/quests.js";
import { BADGES, checkBadges } from "../../src/engine/achievements.js";

const D = (s, h = 10) => new Date(`${s}T${String(h).padStart(2, "0")}:00:00`).getTime();
beforeEach(() => { store.save = defaultSave(); });

test("nhiệm vụ: 3 nhiệm vụ khác nhau, cố định trong ngày, đổi theo ngày", () => {
  const a = makeQuests("2026-11-22", "th"), b = makeQuests("2026-11-22", "th");
  assert.deepEqual(a, b);
  assert.equal(new Set(a.list.map((q) => q.id)).size, 3);
  const days = Array.from({ length: 30 }, (_, i) => makeQuests(`2026-12-${String(i + 1).padStart(2, "0")}`, "th").list.map((q) => q.id).join());
  assert.ok(new Set(days).size > 10, "nhiệm vụ phải đa dạng theo ngày");
});
test("nhiệm vụ: tiến độ theo sự kiện, xong cả 3 thì có thưởng thêm đúng 1 lần", () => {
  const q = { d: "x", bonus: false, list: [
    { id: "correct", metric: "correct", goal: 2, prog: 0, done: false },
    { id: "weak", metric: "correctCat", cat: "th", goal: 1, prog: 0, done: false },
    { id: "record", metric: "record", goal: 1, prog: 0, done: false }] };
  assert.equal(progressQuests(q, "answer", { cat: "final", score: 90 }).done.length, 0);
  assert.equal(progressQuests(q, "answer", { cat: "th", score: 50 }).done.length, 0); // sai thì không tính
  assert.deepEqual(progressQuests(q, "answer", { cat: "th", score: 80 }).done.map((x) => x.id), ["correct", "weak"]);
  const r = progressQuests(q, "record");
  assert.equal(r.bonus, true);
  assert.equal(progressQuests(q, "record").bonus, false);
});
test("emit: thống kê, kỷ lục, XP nhiệm vụ và huy hiệu", () => {
  const s = store.save;
  s.quests = { d: "2026-11-22", bonus: false, list: [
    { id: "record", metric: "record", goal: 1, prog: 0, done: false },
    { id: "speed", metric: "speed15", goal: 1, prog: 0, done: false },
    { id: "stage", metric: "stage", goal: 1, prog: 0, done: false }] };
  const r1 = emit(s, "record", {}, D("2026-11-22"));
  assert.equal(r1.quests.length, 1);
  assert.equal(r1.xp, QUEST_XP);
  const r2 = emit(s, "speed", { score: 22 }, D("2026-11-22"));
  assert.equal(s.best.speed, 22);
  assert.ok(r2.badges.some((b) => b.id === "speed20")); // mở ngay khi đạt kỷ lục
  const r3 = emit(s, "stage", { stars: 2, w: "th" }, D("2026-11-22"));
  assert.equal(r3.bonus, true);
  assert.ok(r3.badges.some((b) => b.id === "first_stage"));
  assert.equal(s.stats.questDays, 1);
  assert.ok(r3.badges.some((b) => b.id === "quests_all"));
  assert.ok(r3.xp >= QUEST_XP + ALL_BONUS_XP);
});
test("mục tiêu phút: cộng thời gian theo ngày, đạt mục tiêu thưởng 1 lần, ngày mới tính lại", () => {
  const s = store.save;
  s.settings.goal = 3;
  assert.equal(emit(s, "time", { secs: 100 }, D("2026-11-22")).goal, false);
  assert.equal(emit(s, "time", { secs: 500 }, D("2026-11-22")).goal, true); // tối đa 120 giây/câu → 220 giây
  assert.equal(dayProgress(s, D("2026-11-22")).secs, 220);
  assert.equal(emit(s, "time", { secs: 60 }, D("2026-11-22")).goal, false);
  assert.equal(dayProgress(s, D("2026-11-23")).secs, 0);
  assert.equal(setting(defaultSave(), "goal"), 5);
});
test("mọi huy hiệu có điều kiện chạy được trên dữ liệu trống và không tự mở", () => {
  assert.ok(BADGES.length >= 20);
  assert.equal(new Set(BADGES.map((b) => b.id)).size, BADGES.length);
  assert.deepEqual(checkBadges(store.save, "2026-11-22"), []);
});
test("huy hiệu Bá chủ cần thắng boss của mọi thế giới", () => {
  for (const w of REAL.slice(0, -1)) store.save.boss[w.id] = "2026-11-22";
  assert.ok(!checkBadges(store.save, "d").some((b) => b.id === "boss_all"));
  store.save.boss[REAL[REAL.length - 1].id] = "2026-11-22";
  assert.ok(checkBadges(store.save, "d").some((b) => b.id === "boss_all"));
});
test("chuỗi ngày: lỡ 1 ngày dùng đóng băng; mỗi 7 ngày được thêm (tối đa 2)", () => {
  const s = store.save;
  for (let i = 1; i <= 7; i++) touchStreak(D(`2026-11-0${i}`));
  assert.equal(s.streak, 7);
  assert.equal(s.freeze, 1);
  assert.equal(touchStreak(D("2026-11-09")), "freeze"); // bỏ ngày 8
  assert.equal(s.streak, 8);
  assert.equal(s.freeze, 0);
  touchStreak(D("2026-11-11")); // lỡ 1 ngày nhưng hết đóng băng
  assert.equal(s.streak, 1);
});
test("mọi mẫu nhiệm vụ đều có cách hoàn thành từ một sự kiện", async () => {
  const { metricsOf } = await import("../../src/engine/quests.js");
  const events = [["answer", { score: 90, cat: "th", type: "sent" }], ["review"], ["speed", { score: 20 }], ["survival", { streak: 9 }], ["record"], ["stage", { stars: 1 }], ["level", { stars: 1 }]];
  const produced = new Set(events.flatMap(([t, d]) => Object.keys(metricsOf(t, d)).map((k) => k.split(":")[0])));
  for (const t of TEMPLATES) assert.ok(produced.has(t.metric), t.id);
});
