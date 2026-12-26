// Phản hồi cảm giác: âm thanh (tổng hợp bằng WebAudio, không cần file → chạy offline), rung, và Vẹt Mo.
import { store, errCountToday } from "../engine/game.js";
import { outfitIcon } from "../engine/shop.js";
import { setting } from "../engine/events.js";
import { onReward } from "./rewards.js";
import { activeDays, isComeback, COMEBACK_SIZE } from "../engine/habit.js";
import { PERSONAS, DEFAULT_PERSONA, SCORE_LINES, ERROR_LINES, DRILL_LINES, GREETINGS, familyOf, greetStreak } from "../data/humor.js";
import { t, fmt } from "../i18n/index.js";
import { esc } from "../engine/util.js";

let ctx = null;
const ac = () => {
  if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
};
// Chuỗi nốt: [tần số Hz, độ dài giây]
const TUNES = {
  ok: [[660, 0.08], [880, 0.12]],
  bad: [[220, 0.18]],
  reward: [[523, 0.09], [659, 0.09], [784, 0.16]],
  win: [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.25]],
  hit: [[180, 0.06], [120, 0.12]]
};
export function sfx(kind) {
  if (!store.save || !setting(store.save, "sfx")) return;
  const a = ac(), tune = TUNES[kind];
  if (!a || !tune) return;
  let t = a.currentTime;
  for (const [f, d] of tune) {
    const o = a.createOscillator(), g = a.createGain();
    o.type = kind === "bad" || kind === "hit" ? "triangle" : "sine";
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.15, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + d + 0.02);
    t += d;
  }
}
const BUZZ = { ok: 15, bad: [40, 40, 40], reward: [20, 30, 20], win: [30, 40, 30, 40, 60], hit: 25 };
export function buzz(kind) {
  if (!store.save || !setting(store.save, "vib") || !navigator.vibrate) return;
  try { navigator.vibrate(BUZZ[kind] || 15); } catch (e) {}
}
// Đúng/sai một câu
export function feedback(ok) { sfx(ok ? "ok" : "bad"); buzz(ok ? "ok" : "bad"); }
export function celebrate() { sfx("win"); buzz("win"); }
onReward(() => { sfx("reward"); buzz("reward"); });

// ---------- Vẹt Mo ----------
const persona = () => (store.save && PERSONAS[setting(store.save, "mo")] ? setting(store.save, "mo") : DEFAULT_PERSONA);
let lastLine = "";
// Chọn ngẫu nhiên nhưng không lặp lại câu vừa nói
function pickLine(arr) {
  const pool = arr.length > 1 ? arr.filter((l) => l !== lastLine) : arr;
  lastLine = pool[Math.floor(Math.random() * pool.length)];
  return lastLine;
}
// Lời Mo sau mỗi lần trả lời: có lỗi cụ thể (và điểm chưa tốt) thì nói theo lỗi, ngược lại nói theo
// điểm. Trong bài "🩺 Luyện đúng lỗi của tôi" (mode === "drill"), nếu biết từ vừa đọc thì nhắc đích
// danh từ đó (+ "(hôm nay đã N lần)" nếu đã gặp lại trong ngày) thay vì câu chung theo họ lỗi -
// mọi lời gọi khác không truyền mode/word nên hành vi y hệt trước giờ.
export function moLine(score, { errKey, word, mode } = {}) {
  const p = persona(), fam = errKey ? familyOf(errKey) : null;
  if (mode === "drill" && word && fam && score < 75 && DRILL_LINES[p][fam]) {
    const base = fmt(pickLine(DRILL_LINES[p][fam]), { word: esc(word) }); // moHTML chèn thẳng vào HTML
    const n = store.save ? errCountToday(store.save, errKey) : 0;
    return n >= 2 ? `${base} ${fmt(t("(hôm nay đã {n} lần)"), { n })}` : base;
  }
  if (fam && score < 75 && ERROR_LINES[p][fam]) return pickLine(ERROR_LINES[p][fam]);
  const L = SCORE_LINES[p];
  return pickLine(score >= 90 ? L.great : score >= 75 ? L.good : score >= 55 ? L.mid : L.low);
}
export function moHTML(text, mood = "") {
  const o = store.save ? outfitIcon(store.save) : "";
  return `<div class="mo ${mood}"><span class="moface" aria-hidden="true">🦜${o ? `<span class="outfit">${o}</span>` : ""}</span><span class="bubble">${text}</span></div>`;
}
// Lời chào trên bản đồ theo giờ và chuỗi ngày
export function moGreeting(now = new Date()) {
  const h = now.getHours(), s = store.save, G = GREETINGS[persona()];
  const hi = h < 11 ? t("Chào buổi sáng") : h < 14 ? t("Chào buổi trưa") : h < 18 ? t("Chào buổi chiều") : t("Chào buổi tối");
  // Nghỉ vài ngày: không trách, nhắc phần không mất và việc nhỏ để bắt đầu lại
  if (s.diag && isComeback(s, now.getTime())) return `${hi}! ${t("Mừng bạn quay lại! Bạn đã luyện {n} ngày, công sức đó vẫn còn nguyên. Hôm nay chỉ {k} câu thôi nhé.", { n: Math.max(1, activeDays(s)), k: COMEBACK_SIZE })}`;
  return `${hi}! ${!s.diag ? G.new : s.streak >= 3 ? greetStreak(persona(), s.streak) : G.plain}`;
}
