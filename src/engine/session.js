// Phiên "Luyện 5 phút", câu Tai nạn phát âm, thử thách líu lưỡi theo tuần. Thuần, test được bằng Node.
import { ACCIDENTS, TWISTERS } from "../data/worlds.js";
import { weakItems, need, REAL, WORLDS, stageItems, maxTier, pickByTier, STAGE_SIZE } from "./game.js";
import { familyOf } from "../data/humor.js";
import { phonesFromError } from "./err-phone.js";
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
  // 1 câu "nói cho máy phân biệt" ở nhóm yếu nhất có cặp từ
  const pw = [...REAL].filter((w) => w.pairs).sort((a, b) => need(b) - need(a))[0];
  if (pw && out.length < SESSION_SIZE - 2) add(pairsayItem(pw, pickByTier(pw.pairs, 1, maxTier(save.skill[pw.cat]))[0]));
  for (const it of weakItems()) { if (out.length >= SESSION_SIZE - 1) break; if (it.type !== "pairsay") add(it); }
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

export const pairsayItem = (w, d) => ({ type: "pairsay", d, cat: w.cat, w: w.id });

// 🩺 Luyện đúng lỗi của tôi: 2 lỗi máy ghi nhiều nhất → thế giới tương ứng → 8 câu (nghe, nói cặp, đọc từ)
export const FAMILY_CAT = { final: "final", omit: "final", ending: "ending", cluster: "cluster", th: "th", sh: "sh", lrn: "lrn", v: "vb", vowel: "vowel", stress: "stress" };
export const DRILL_SIZE = 8, DRILL_MIN = 3; // gợi ý trên bản đồ khi một lỗi đã gặp ≥ DRILL_MIN lần
// Xếp hạng theo lỗi GẦN NHẤT (errLog có mốc thời gian), không chỉ theo tổng số lần từ trước đến
// giờ: nhóm theo category trước (tổng số lần + key có số lần cao nhất làm đại diện mặc định), rồi
// quét errLog tìm key/mốc thời gian gần nhất cho mỗi category đã có trong errs. Category nào vừa
// gặp gần đây hơn thì lên trước; hoà thì theo tổng số lần như cũ. Dữ liệu cũ (chưa có errLog, hoặc
// mục đã bị cắt khỏi 200 dòng giới hạn - xem ERR_LOG_MAX trong game.js) không có mốc thời gian nào
// cho category đó nên tự rơi về đúng thứ tự theo tổng số lần như trước đây.
export function topErrors(save, n = 2) {
  const byCat = {};
  for (const [key, count] of Object.entries(save.errs || {})) {
    const cat = FAMILY_CAT[familyOf(key)];
    if (!cat || !WORLDS.some((w) => w.cat === cat)) continue;
    const b = (byCat[cat] = byCat[cat] || { total: 0, lastTs: -Infinity, lastKey: null, bestKey: null, bestCount: 0 });
    b.total += count;
    if (count > b.bestCount) { b.bestCount = count; b.bestKey = key; }
  }
  for (const { key, ts } of save.errLog || []) {
    const b = byCat[FAMILY_CAT[familyOf(key)]];
    if (b && ts > b.lastTs) { b.lastTs = ts; b.lastKey = key; }
  }
  return Object.entries(byCat)
    .map(([cat, b]) => ({ cat, key: b.lastKey || b.bestKey, count: save.errs[b.lastKey || b.bestKey], lastTs: b.lastTs }))
    .sort((a, b) => (b.lastTs - a.lastTs) || (b.count - a.count))
    .slice(0, n);
}
// Ưu tiên các mục có đúng âm bị lỗi (theo khẩu hình suy từ khóa lỗi); nếu không đủ (ít hơn 3) thì
// dùng cả nhóm - dùng chung cho cả "pairs" (cột IPA ở 2 và 3) lẫn "words" (cột IPA ở 1).
function byPhone(arr, ipaCols, ph) {
  if (!arr || !ph || !ph.target) return arr;
  const hit = arr.filter((d) => ipaCols.some((i) => (d[i] || "").includes(ph.target)));
  return hit.length >= 3 ? hit : arr;
}
export function errDrill(save) {
  const top = topErrors(save);
  if (!top.length) return [];
  const per = Math.ceil(DRILL_SIZE / top.length), out = [];
  for (const { key, cat } of top) {
    const w = WORLDS.find((x) => x.cat === cat), max = maxTier(save.skill[cat]);
    const ph = phonesFromError(key, "");
    const items = [];
    if (w.pairs) {
      const ps = shuffle(pickByTier(byPhone(w.pairs, [2, 3], ph), 3, max));
      items.push({ type: "listen", d: ps[0], cat, w: w.id }, pairsayItem(w, ps[1] || ps[0]), pairsayItem(w, ps[2] || ps[0]));
    } else items.push(...stageItems(w, w.sorts ? "sort" : "stress", max).slice(0, 3));
    const words = pickByTier(byPhone(w.words, [1], ph), STAGE_SIZE.words, max);
    items.push(...words.map((d) => ({ type: "word", d, cat, w: w.id })));
    out.push(...items.slice(0, per));
  }
  const seen = new Set();
  return out.filter((i) => { const k = itemKey(i); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, DRILL_SIZE);
}
