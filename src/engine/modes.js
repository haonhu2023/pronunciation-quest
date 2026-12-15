// Luật của các chế độ chơi nhanh (thuần, test được bằng Node).
import { WORLDS, REAL, store, unlocked, maxTier, tierOf } from "./game.js";
import { shuffle, pick } from "./util.js";
import { tx } from "../i18n/index.js";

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
export const BOSSES = tx({
  final: { icon: "🦖", name: "Quái Nuốt Âm", taunt: "Ta sẽ nuốt hết âm cuối của ngươi!", lines: {
    half: "Khoan… sao ta nuốt mãi không trôi chữ T của ngươi? 😰", low: "Thôi được, ta ăn chay từ hôm nay 🥗",
    win: "Âm cuối… thật là… giòn tan… *gục* 🦖💤", lose: "Ngon! Thêm một âm cuối vào bụng ta. Lần sau nhớ giữ chặt nhé 😋" } },
  ending: { icon: "🐍", name: "Rắn Mất Đuôi", taunt: "-s với -ed à? Ta cắn đứt hết!", lines: {
    half: "Ơ kìa, đuôi -ed của ngươi mọc lại nhanh thế? 🦎", low: "Đuôi ta… đuôi ta đâu rồi?! 😱",
    win: "Ta xin rút lui… về học lại thì quá khứ 📚", lose: "Hôm qua ngươi 'walk' chứ không 'walked' – vậy là chưa đi đâu cả! 🐍" } },
  cluster: { icon: "🧱", name: "Golem Chèn Âm", taunt: "Spring thành 'xơ-pờ-rinh' là chuyện nhỏ!", lines: {
    half: "Không thể nào! Ngươi ghép phụ âm sát như xếp gạch? 🧱", low: "Combo phụ âm này… ta không chặn nổi! 😵",
    win: "Ta vỡ vụn thành… các phụ âm đơn lẻ 💥", lose: "Thêm một chữ 'ơ' vào tường thành của ta. Cảm ơn nhé! 🏰" } },
  lrn: { icon: "🌪️", name: "Lốc Lẫn Lộn", taunt: "Light hay right? Ngươi sẽ rối tung!", lines: {
    half: "Ủa, ngươi phân biệt L với R rồi à? Ai dạy vậy? 🌀", low: "Ta… ta chóng mặt quá… 😵‍💫",
    win: "Gió lặng rồi. Rẽ phải… à không, rẽ đúng rồi đó 🧭", lose: "Ngươi vừa bảo người ta ăn chấy thay vì ăn cơm đó 🐛 Ha ha!" } },
  sh: { icon: "🐉", name: "Rồng Xì Hơi", taunt: "She hay see, ngươi đâu phân biệt nổi!", lines: {
    half: "Suỵt… sao tiếng /ʃ/ của ngươi êm thế? 🤫", low: "Hơi của ta… xì hết rồi… 🎈",
    win: "Rồng xin phép đi tắm… à không, đi xem 👀 *bay mất*", lose: "Cheap shoes thành sheep shoes – lũ cừu cảm ơn ngươi 🐑👟" } },
  vowel: { icon: "🎻", name: "Phù Thủy Dài Ngắn", taunt: "Ship hay sheep? Ta sẽ đánh tráo hết!", lines: {
    half: "Âm dài của ngươi dài thật… dài hơn cả bài hát của ta 🎻", low: "Phép thuật của ta… bị kéo dãn ra rồi! 🪄",
    win: "Ta về tu luyện thêm, chứ ngươi đọc chuẩn quá rồi 🧙", lose: "Chúc mừng! Ngươi vừa đưa con cừu lên tàu du lịch 🚢🐑" } },
  vb: { icon: "🐝", name: "Ong Vò Ve", taunt: "Very hay berry? Ta vo ve cho ngươi lẫn hết!", lines: {
    half: "Ơ, răng ngươi chạm môi chuẩn thế? Tiếng vo ve của ta lạc giọng rồi 🦷", low: "Vo… ve… ta hết hơi rồi… 🔇",
    win: "Bzzz… ta thua. Very, very good – không phải berry good đâu nhé! 🐝💤", lose: "Very good thành berry good – cảm ơn giỏ quả mọng nhé 🫐" } },
  th: { icon: "👺", name: "Yêu Tinh Thụt Lưỡi", taunt: "Đừng hòng thè lưỡi ra trước mặt ta!", lines: {
    half: "Ngươi… ngươi dám thè lưỡi thật à?! 😳", low: "Đừng nhìn ta bằng ánh mắt /θ/ đó nữa! 🙈",
    win: "Thank you… à không, xe tăng… à không, cảm ơn vì đã đánh bại ta 🪖", lose: "Three kids thành tree kids – nhà ngươi trồng cây giỏi đó 🌳" } },
  stress: { icon: "🥁", name: "Trống Đều Đều", taunt: "Đọc đều đều từng tiếng như ta đi!", lines: {
    half: "Ơ, ngươi biết nhấn nhá rồi? Nhịp của ta loạn mất! 🥁", low: "Bùm… chát… bùm… ta lạc nhịp rồi! 😵",
    win: "Ngươi có nhịp điệu! Ta xin giải nghệ 🎤", lose: "Tùng… tùng… tùng… đều như ta, tuyệt vời (cho ta) 🤖" } },
  diph: { icon: "🌪️", name: "Lốc Xoáy Nguyên Âm", taunt: "Nguyên âm của ngươi sẽ bị ta ép thành một đường thẳng!", lines: {
    half: "Ơ, âm trượt của ngươi mượt thật… lốc xoáy của ta hụt hơi rồi! 🌀", low: "Ta… quay… chậm… dần… 😵‍💫",
    win: "Wait… à không, WAIT chứ không phải wet. Ta xin thua! 🌪️", lose: "Coat thành cot – cảm ơn ngươi đã tặng ta một cái giường xếp 🛏️" } },
  voice: { icon: "🔕", name: "Kẻ Tắt Rung", taunt: "Ta sẽ tắt hết tiếng rung ở cuối từ của ngươi: bag thành back hết!", lines: {
    half: "Ơ, âm cuối của ngươi vẫn còn rung… máy tắt rung của ta hỏng rồi! 📳", low: "Bzzz… ta… hết… pin… 🪫",
    win: "Seed, bag, rise, đủ cả. Ta xin thua! 🔔", lose: "Ngươi xin hạt giống mà lại được mời ngồi ghế. Ha ha 🪑" } },
  rhythm: { icon: "⏱️", name: "Máy Gõ Nhịp", taunt: "Mỗi từ một nhịp, đều tăm tắp! Ngươi dám đọc lướt từ nhỏ sao?", lines: {
    half: "Ơ, sao ngươi đọc “the”, “a” nhẹ tênh thế? Nhịp của ta lệch hết rồi! ⏱️", low: "Tích… tắc… tích… ta chạy chậm lại rồi… 🔋",
    win: "Ngươi nhấn đúng chỗ, lướt đúng chỗ. Ta xin tắt máy 🎼", lose: "Tích tắc tích tắc… đều như máy, và ngươi cũng thế 🤖" } },
  mix: { icon: "👑", name: "Vua Phát Âm", taunt: "Tất cả lỗi của ngươi đều phục tùng ta!", lines: {
    half: "Hừm, ngươi khá đấy. Nhưng vương miện vẫn của ta! 👑", low: "Không… không thể… thần dân của ta đâu hết rồi?! 😱",
    win: "Vương miện này… xứng với ngươi. Từ nay ngươi là Vua Phát Âm! 👑🎉", lose: "Quỳ xuống và đọc lại 'She sells seashells' một trăm lần! 🐚" } }
}, ["icon"]);
// Lời thoại của boss theo lượng máu: start (còn đủ) · half (≤ 60%) · low (≤ 25%) · win/lose khi kết thúc
export function bossLine(cat, { hp, result } = {}) {
  const B = BOSSES[cat], L = B.lines;
  if (result === "win") return L.win;
  if (result === "lose") return L.lose;
  if (hp == null || hp > 60) return B.taunt;
  return hp > 25 ? L.half : L.low;
}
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
