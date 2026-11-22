// Luật của các chế độ chơi nhanh (thuần, test được bằng Node).
import { WORLDS, REAL, store, unlocked, maxTier, tierOf } from "./game.js";
import { shuffle, pick } from "./util.js";

export const SPEED_SECS = 60;
// Hệ số combo: x1, cứ 3 câu đúng liên tiếp tăng 1, tối đa x4
export const comboMult = (combo) => Math.min(4, 1 + Math.floor(combo / 3));

// Thế giới đã mở (không tính Boss)
const openWorlds = () => REAL.filter((w) => unlocked(WORLDS.indexOf(w)));
const skillOf = (w) => store.save.skill[w.cat];

// Câu cho chế độ Tốc độ: cặp từ của các thế giới đã mở, trong bậc phù hợp kỹ năng
export function speedPool() {
  const out = [];
  for (const w of openWorlds()) {
    if (!w.pairs) continue;
    const max = maxTier(skillOf(w));
    for (const d of w.pairs) if (tierOf(d) <= max) out.push({ type: "listen", d, cat: w.cat, w: w.id });
  }
  return shuffle(out);
}

// Sinh tồn: bậc tăng mỗi 5 câu đúng (1 → 2 → 3)
export const SURVIVAL_LIVES = 3;
export const survivalTier = (correct) => Math.min(3, 1 + Math.floor(correct / 5));
// Một câu ngẫu nhiên (nghe / phân loại đuôi / trọng âm) đúng bậc hiện tại; tránh lặp câu vừa gặp
export function survivalItem(correct, seen = new Set()) {
  const tier = survivalTier(correct), cands = [];
  for (const w of openWorlds()) {
    const add = (type, arr) => (arr || []).forEach((d) => { if (tierOf(d) === tier || (tier === 3 && tierOf(d) >= 2)) cands.push({ type, d, cat: w.cat, w: w.id }); });
    add("listen", w.pairs); add("sort", w.sorts); add("stress", w.stress);
  }
  const fresh = cands.filter((it) => !seen.has(it.type + it.d[0] + (it.d[1] || "")));
  const it = pick(fresh.length ? fresh : cands);
  seen.add(it.type + it.d[0] + (it.d[1] || ""));
  return { ...it };
}
