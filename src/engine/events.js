// Một cửa cho mọi hành động của người chơi: cập nhật thống kê, kỷ lục, thời gian luyện, nhiệm vụ, huy hiệu.
// Trả về phần thưởng để giao diện thông báo. Thuần (nhận save + thời điểm), test được bằng Node.
import { dayStr } from "./util.js";
import { REAL, need } from "./game.js";
import { ensureQuests, progressQuests, QUEST_XP, ALL_BONUS_XP } from "./quests.js";
import { checkBadges, BADGE_XP } from "./achievements.js";
import { logDay } from "./pilot.js";
import { earn, COINS } from "./shop.js";

export const DEFAULT_SETTINGS = { goal: 5, sfx: true, vib: true, azLimit: 40, mo: "khia", remind: "20:00" };
export const setting = (save, k) => (save.settings && save.settings[k] != null ? save.settings[k] : DEFAULT_SETTINGS[k]);
const weakest = () => [...REAL].sort((a, b) => need(b) - need(a))[0].cat;

// Mục tiêu phút hôm nay: {secs, goalSecs, hit}
export function dayProgress(save, now = Date.now()) {
  const d = dayStr(now), secs = save.day && save.day.d === d ? save.day.secs : 0;
  const goalSecs = setting(save, "goal") * 60;
  return { secs, goalSecs, hit: secs >= goalSecs };
}

// type: answer {cat,score,type,w} | stage {stars,w} | review | diag | speed {score} | survival {streak}
//       record | boss {w, won} | time {secs} | levelup {cat, tier}
//       level {n, stars, first} (🧗 Đường chinh phục)
export function emit(save, type, data = {}, now = Date.now()) {
  const d = dayStr(now), out = { xp: 0, coins: 0, quests: [], bonus: false, badges: [], goal: false };
  logDay(save, type, data, now);
  const inc = (k, n = 1) => (save.stats[k] = (save.stats[k] || 0) + n);
  const best = (k, v) => { if (v > (save.best[k] || 0)) save.best[k] = v; };
  if (type === "answer") {
    inc("answers");
    if (data.score >= 75) inc("correct");
    if (data.w === "boss" && data.type === "sent") best("twister", data.score);
    if (data.type === "pairsay" && data.score >= 80) inc("pairs");
  }
  if (type === "stage" && data.stars >= 1) inc("stages");
  if (type === "review") inc("reviews");
  if (type === "levelup") inc("levelups");
  if (type === "level" && data.first) inc("levels");
  if (type === "record") inc("records");
  if (type === "speed") best("speed", data.score);
  if (type === "survival") best("survival", data.streak);
  if (type === "accident" && data.id && !save.accidents[data.id]) save.accidents[data.id] = d;
  if (type === "twister") {
    best("twister", data.score);
    if (save.twist.week !== data.week) save.twist = { week: data.week, best: 0 };
    if (data.score > save.twist.best) save.twist.best = data.score;
  }
  if (type === "boss" && data.won) { inc("bosses"); save.boss[data.w] = save.boss[data.w] || d; }
  if (type === "time") {
    if (!save.day || save.day.d !== d) save.day = { d, secs: 0, goalHit: false };
    save.day.secs += Math.max(0, Math.min(120, data.secs || 0)); // một câu tính tối đa 2 phút
    if (!save.day.goalHit && dayProgress(save, now).hit) { save.day.goalHit = true; out.goal = true; out.xp += 25; out.coins += COINS.goal; }
  }
  // Nhiệm vụ
  const q = ensureQuests(save, d, weakest());
  const r = progressQuests(q, type, data);
  out.quests = r.done; out.xp += r.done.length * QUEST_XP;
  out.coins += r.done.length * COINS.quest;
  if (r.bonus) { out.bonus = true; out.xp += ALL_BONUS_XP; out.coins += COINS.allQuests; inc("questDays"); }
  save.xp += out.xp;
  earn(save, out.coins);
  // Huy hiệu (sau khi đã cộng XP và thống kê)
  out.badges = checkBadges(save, d);
  if (out.badges.length) { const x = out.badges.length * BADGE_XP; save.xp += x; out.xp += x; }
  return out;
}
