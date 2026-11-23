// 📈 Tuần này của bạn: tổng hợp 7 ngày gần nhất từ nhật ký ngày (daylog) và lịch sử điểm (hist). Thuần, test được bằng Node.
import { dayStr, addDays } from "./util.js";

const inRange = (d, from, to) => d >= from && d <= to;
function sum(save, from, to) {
  const L = (save.daylog || []).filter((e) => inRange(e.d, from, to));
  const secs = L.reduce((n, e) => n + (e.secs || 0), 0), answers = L.reduce((n, e) => n + (e.answers || 0), 0);
  const correct = L.reduce((n, e) => n + (e.correct || 0), 0);
  return { days: L.filter((e) => e.secs > 0 || e.answers > 0).length, mins: Math.round(secs / 60), answers, acc: answers ? Math.round((correct / answers) * 100) : null };
}
// Điểm mỗi nhóm tại một ngày: mốc gần nhất ≤ ngày đó
function skillAt(hist, day) {
  let s = null;
  for (const h of hist || []) if (h.d <= day) s = h.skill;
  return s;
}
export function weekReport(save, now = Date.now()) {
  const to = dayStr(now), from = addDays(to, -6), pTo = addDays(from, -1), pFrom = addDays(pTo, -6);
  const cur = sum(save, from, to), prev = sum(save, pFrom, pTo);
  // Tiến bộ nhiều nhất: điểm cuối tuần so với điểm trước tuần (hoặc mốc đầu tiên trong tuần)
  const before = skillAt(save.hist, pTo) || ((save.hist || []).find((h) => inRange(h.d, from, to)) || {}).skill;
  const after = skillAt(save.hist, to);
  let best = null;
  if (before && after) for (const c of Object.keys(after)) {
    if (before[c] == null) continue;
    const delta = after[c] - before[c];
    if (delta > 0 && (!best || delta > best.delta)) best = { cat: c, delta, to: after[c] };
  }
  const dated = (o) => Object.values(o || {}).filter((d) => typeof d === "string" && inRange(d, from, to)).length;
  return { from, to, ...cur, prev, best, accidents: dated(save.accidents), badges: dated(save.badges), streak: save.streak || 0 };
}
// Thẻ tuần hiện trên bản đồ vào đầu tuần (thứ Hai–thứ Tư), khi tuần trước có luyện
export function showWeekCard(save, now = Date.now()) {
  return weekCardDow(now) <= 2 && weekReport(save, lastWeekEnd(now)).days > 0;
}
const weekCardDow = (now) => (new Date(dayStr(now) + "T00:00:00Z").getUTCDay() + 6) % 7; // thứ Hai = 0
// Chủ nhật vừa qua (mốc 12 giờ trưa, giờ máy) – dùng để xem lại tuần trước
export const lastWeekEnd = (now = Date.now()) => new Date(addDays(dayStr(now), -weekCardDow(now) - 1) + "T12:00:00").getTime();
