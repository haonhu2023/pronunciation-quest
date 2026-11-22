// Phiên "Luyện 5 phút", câu Tai nạn phát âm, thử thách líu lưỡi theo tuần. Thuần, test được bằng Node.
import { ACCIDENTS, TWISTERS } from "../data/worlds.js";
import { weakItems, need, REAL } from "./game.js";
import { dueItems, itemKey } from "./srs.js";
import { shuffle, dayStr } from "./util.js";

export const SESSION_SIZE = 8, SESSION_DUE = 4;
export const accidentItem = (a) => ({ type: "accident", d: a, cat: a.cat, w: a.cat });

// Chọn một câu tai nạn: ưu tiên nhóm yếu và câu chưa gặp
export function pickAccident(save, exclude = new Set()) {
  const weak = [...REAL].sort((a, b) => need(b) - need(a)).slice(0, 3).map((w) => w.cat);
  const fresh = ACCIDENTS.filter((a) => !exclude.has(a.id));
  const unseen = fresh.filter((a) => !(save.accidents && save.accidents[a.id]));
  const pool = [unseen.filter((a) => weak.includes(a.cat)), unseen, fresh.filter((a) => weak.includes(a.cat)), fresh].find((p) => p.length) || ACCIDENTS;
  return pool[Math.floor(Math.random() * pool.length)];
}
// 3 câu tai nạn dễ cho "Chơi thử 1 phút" (khác nhóm lỗi nhau)
export function warmupItems() {
  const out = [], cats = new Set();
  for (const a of shuffle(ACCIDENTS)) if (!cats.has(a.cat) && a.cat !== "stress") { cats.add(a.cat); out.push(accidentItem(a)); if (out.length === 3) break; }
  return out;
}

// Phiên 5 phút: tối đa 4 thẻ đến hạn → bù câu nhóm yếu → 1 câu tai nạn ở giữa; không lặp
export function buildSession(save, now = Date.now()) {
  const seen = new Set(), out = [];
  const add = (it) => { const k = itemKey(it); if (!seen.has(k)) { seen.add(k); out.push(it); } };
  dueItems(save, now, SESSION_DUE).forEach(add);
  for (const it of weakItems()) { if (out.length >= SESSION_SIZE - 1) break; add(it); }
  const acc = accidentItem(pickAccident(save, new Set(out.filter((i) => i.type === "accident").map((i) => i.d.id))));
  if (!seen.has(itemKey(acc))) out.splice(Math.min(out.length, 3), 0, acc);
  return out.slice(0, SESSION_SIZE);
}

// Tuần ISO 8601, ví dụ "2026-W47" (tuần bắt đầu thứ Hai)
export function weekKey(now = Date.now()) {
  const d = new Date(dayStr(now) + "T00:00:00Z");
  const dow = (d.getUTCDay() + 6) % 7;            // thứ Hai = 0
  d.setUTCDate(d.getUTCDate() - dow + 3);         // thứ Năm cùng tuần quyết định năm
  const y = d.getUTCFullYear(), jan4 = new Date(Date.UTC(y, 0, 4));
  const w = 1 + Math.round(((d - jan4) / 864e5 - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7);
  return `${y}-W${String(w).padStart(2, "0")}`;
}
export function twisterOfWeek(now = Date.now()) {
  const k = weekKey(now);
  let h = 0;
  for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const [text, vi, cat] = TWISTERS[h % TWISTERS.length];
  return { week: k, item: { type: "sent", d: [text, vi], cat, w: "twister" } };
}
