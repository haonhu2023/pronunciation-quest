// Ôn tập ngắt quãng kiểu Leitner: mục nào sai sẽ quay lại sớm, mục đúng nhiều lần thì giãn dần.
import { WORLDS, ACCIDENTS, TOPICS, USAGE } from "../data/worlds.js";
import { dayStr, addDays } from "./util.js";

// Hộp 1..5 → số ngày tới lần ôn tiếp theo
export const INTERVALS = [1, 3, 7, 14, 30];
export const PASS = 75;

export function itemKey(item) {
  const id = item.type === "listen" || item.type === "pairsay" ? `${item.d[0]}|${item.d[1]}` : item.type === "accident" ? item.d.id : item.d[0];
  return `${item.type}:${item.w}:${id}`;
}

// Cập nhật lịch sau một lần trả lời. Trả về bản ghi mới, hoặc null nếu mục không theo dõi được.
export function review(save, item, score, now = Date.now()) {
  if (!item || !item.w) return null;
  const k = itemKey(item), cur = save.srs[k];
  // Đọc đúng khi CHƯA đến hạn (chơi lại trong ngày, câu làm lại cuối buổi) không chứng tỏ đã nhớ lâu: giữ nguyên lịch.
  // Thiếu dòng này thì đúng 4 lần liền trong một buổi là 30 ngày sau mới gặp lại.
  if (cur && score >= PASS && cur.due > dayStr(now)) { cur.s = Math.round(score); return cur; }
  const b = score >= PASS ? Math.min(INTERVALS.length, cur ? cur.b + 1 : 2) : 1;
  return (save.srs[k] = { b, due: addDays(dayStr(now), INTERVALS[b - 1]), s: Math.round(score) });
}

// Bảng tra khóa → câu hỏi, dựng một lần từ dữ liệu
let index = null;
function buildIndex() {
  index = new Map();
  const add = (w, type, d) => { const it = { type, d, cat: w.cat, w: w.id }; index.set(itemKey(it), it); };
  for (const w of WORLDS) {
    (w.pairs || []).forEach((d) => { add(w, "listen", d); add(w, "pairsay", d); });
    (w.sorts || []).forEach((d) => add(w, "sort", d));
    (w.stress || []).forEach((d) => add(w, "stress", d));
    (w.sstress || []).forEach((d) => add(w, "sstress", d));
    (w.words || []).forEach((d) => add(w, "word", d));
    (w.sentences || []).forEach((d) => add(w, "sent", d));
  }
  for (const a of ACCIDENTS) { const it = { type: "accident", d: a, cat: a.cat, w: a.cat }; index.set(itemKey(it), it); }
  for (const [id, list] of Object.entries(TOPICS)) list.forEach((d) => add({ id, cat: "topic" }, "sent", d));
  for (const [id, list] of Object.entries(USAGE)) list.forEach((d) => add({ id, cat: "usage" }, "usage", d));
  return index;
}
export const lookup = (key) => (index || buildIndex()).get(key) || null;

// Các mục đến hạn (hạn sớm nhất và hộp thấp nhất trước). Mục không còn trong dữ liệu bị bỏ qua.
export function dueItems(save, now = Date.now(), limit = 10) {
  const today = dayStr(now);
  return Object.entries(save.srs)
    .filter(([, r]) => r.due <= today)
    .sort((a, b) => (a[1].due < b[1].due ? -1 : a[1].due > b[1].due ? 1 : a[1].b - b[1].b))
    .map(([k]) => lookup(k))
    .filter(Boolean)
    .slice(0, limit)
    .map((it) => ({ ...it }));
}
export const countDue = (save, now = Date.now()) => dueItems(save, now, Infinity).length;
