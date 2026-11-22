// Phản hồi cảm giác: âm thanh (tổng hợp bằng WebAudio, không cần file → chạy offline), rung, và Vẹt Mo.
import { store } from "../engine/game.js";
import { setting } from "../engine/events.js";
import { onReward } from "./rewards.js";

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
const LINES = {
  great: ["Tuyệt vời! Chuẩn như người bản xứ 🎉", "Quá đỉnh! Mo nghe sướng tai ghê!", "Hoàn hảo! Giữ phong độ nhé!"],
  good: ["Tốt lắm! Thêm chút nữa là hoàn hảo.", "Ổn rồi đó! Mo thấy bạn tiến bộ rõ.", "Hay! Thử đọc nhanh hơn xem?"],
  mid: ["Gần được rồi! Nghe mẫu chậm rồi thử lại nhé.", "Chú ý khẩu hình một chút nha!", "Sắp chuẩn rồi, đừng bỏ cuộc!"],
  low: ["Không sao, ai mới học cũng vậy. Thử lại nào!", "Mo tin bạn làm được! Bấm 👄 xem khẩu hình nhé.", "Chậm mà chắc: đọc từng âm một trước đã."]
};
const pickLine = (arr) => arr[Math.floor(Math.random() * arr.length)];
export function moLine(score) {
  return pickLine(score >= 90 ? LINES.great : score >= 75 ? LINES.good : score >= 55 ? LINES.mid : LINES.low);
}
export function moHTML(text, mood = "") {
  return `<div class="mo ${mood}"><span class="moface" aria-hidden="true">🦜</span><span class="bubble">${text}</span></div>`;
}
// Lời chào trên bản đồ theo giờ và chuỗi ngày
export function moGreeting(now = new Date()) {
  const h = now.getHours(), s = store.save;
  const hi = h < 11 ? "Chào buổi sáng" : h < 14 ? "Chào buổi trưa" : h < 18 ? "Chào buổi chiều" : "Chào buổi tối";
  const tail = !s.diag ? "Làm bài kiểm tra 4 phút để Mo biết bạn cần luyện gì nhé!"
    : s.streak >= 3 ? `Chuỗi ${s.streak} ngày rồi, giữ lửa nào! 🔥`
    : "Mỗi ngày vài phút là đủ để tiến bộ đó!";
  return `${hi}! ${tail}`;
}
