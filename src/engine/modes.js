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

// ---------- Boss của từng thế giới ----------
// Mỗi boss "hiện thân" cho lỗi của thế giới đó
export const BOSSES = {
  final: { icon: "🦖", name: "Quái Nuốt Âm", taunt: "Ta sẽ nuốt hết âm cuối của ngươi!" },
  ending: { icon: "🐍", name: "Rắn Mất Đuôi", taunt: "-s với -ed à? Ta cắn đứt hết!" },
  cluster: { icon: "🧱", name: "Golem Chèn Âm", taunt: "Spring thành 'xơ-pờ-rinh' là chuyện nhỏ!" },
  lrn: { icon: "🌪️", name: "Lốc Lẫn Lộn", taunt: "Light hay right? Ngươi sẽ rối tung!" },
  sh: { icon: "🐉", name: "Rồng Xì Hơi", taunt: "She hay see, ngươi đâu phân biệt nổi!" },
  vowel: { icon: "🎻", name: "Phù Thủy Dài Ngắn", taunt: "Ship hay sheep? Ta sẽ đánh tráo hết!" },
  th: { icon: "👺", name: "Yêu Tinh Thụt Lưỡi", taunt: "Đừng hòng thè lưỡi ra trước mặt ta!" },
  stress: { icon: "🥁", name: "Trống Đều Đều", taunt: "Đọc đều đều từng tiếng như ta đi!" },
  mix: { icon: "👑", name: "Vua Phát Âm", taunt: "Tất cả lỗi của ngươi đều phục tùng ta!" }
};
export const BOSS_HP = 100, BOSS_SHIELDS = 3, SHIELD_BREAK = 60;
// Sát thương: nửa số điểm đọc (đọc 100 điểm → 50 máu, hai câu hoàn hảo hạ boss)
export const bossHit = (score) => Math.round(Math.max(0, Math.min(100, score)) * 0.5);
// Câu cho trận boss: ưu tiên câu khó (bậc 2–3) trước, sau đó tới câu dễ
export function bossSentences(w) {
  const hard = shuffle(w.sentences.filter((d) => tierOf(d) >= 2)), easy = shuffle(w.sentences.filter((d) => tierOf(d) < 2));
  return [...hard, ...easy].map((d) => ({ type: "sent", d, cat: w.cat, w: w.id }));
}
// Diễn biến một lượt: trả về trạng thái mới và kết quả ("win" | "lose" | null)
export function bossTurn({ hp, shields }, score) {
  hp = Math.max(0, hp - bossHit(score));
  if (score < SHIELD_BREAK) shields -= 1;
  return { hp, shields, result: hp <= 0 ? "win" : shields <= 0 ? "lose" : null };
}
