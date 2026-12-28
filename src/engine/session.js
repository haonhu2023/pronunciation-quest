// Phiên "Luyện 5 phút", câu Tai nạn phát âm, thử thách líu lưỡi theo tuần. Thuần, test được bằng Node.
import { ACCIDENTS, TWISTERS } from "../data/worlds.js";
import { weakItems, need, REAL, WORLDS, stageItems, tierFor, pickByTier, firstKind } from "./game.js";
import { familyOf } from "../data/humor.js";
import { phonesFromError, FINAL_KEYS, lastPhone, phoneOfLetters } from "./err-phone.js";
import { dueItems, itemKey } from "./srs.js";
import { shuffle, dayStr } from "./util.js";
import { pickTopic } from "./topics.js";
import { pickUsage } from "./usage.js";

export const SESSION_SIZE = 8, SESSION_DUE = 4, SESSION_DUE_MAX = 6;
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

// Số thẻ đến hạn đưa vào một phiên. Nợ ôn nhiều (hơn một phiên) thì ôn 6, bớt câu mới: nếu cứ 4 cũ + 4 mới mỗi ngày,
// mô phỏng 60 ngày cho thấy nợ dồn tới ~100 thẻ và lịch giãn cách mất tác dụng.
export const dueQuota = (due, size = SESSION_SIZE) => Math.min(due, size < SESSION_SIZE ? size >> 1 : due > SESSION_SIZE ? SESSION_DUE_MAX : SESSION_DUE);
// Phiên 5 phút: thẻ đến hạn → 1 cặp từ → 1-2 câu dùng ngay theo mục đích học → bù câu nhóm yếu; đúng 1 câu tai nạn (dùng thẻ đến hạn nếu có);
// 1 câu "Sửa câu sai" (tối đa 2 nếu đến hạn, để buổi vẫn chủ yếu là phát âm); không lặp.
// size nhỏ hơn (COMEBACK_SIZE) dùng cho buổi đầu sau khi nghỉ vài ngày.
export function buildSession(save, now = Date.now(), size = SESSION_SIZE) {
  const seen = new Set(), out = [], isAcc = (x) => x.type === "accident", isUse = (x) => x.type === "usage";
  const add = (it) => { const k = itemKey(it); if (!seen.has(k)) { seen.add(k); out.push(it); } };
  const due = dueItems(save, now, Infinity), busy = due.length > SESSION_SIZE, firstAcc = due.find(isAcc), dueUse = due.filter(isUse).slice(0, 2);
  due.filter((x) => (isAcc(x) ? x === firstAcc : !isUse(x) || dueUse.includes(x))).slice(0, dueQuota(due.length, size)).forEach(add);
  const acc = out.some(isAcc) ? null : firstAcc || accidentItem(pickAccident(save));
  const max = size - (acc ? 1 : 0); // chừa 1 chỗ cho câu tai nạn
  // 1 câu "nói cho máy phân biệt" ở nhóm yếu nhất có cặp từ
  const pw = [...REAL].filter((w) => w.pairs).sort((a, b) => need(b) - need(a))[0];
  if (pw && !busy && out.length < size - 2 && !out.some((x) => x.type === "pairsay")) add(pairsayItem(pw, pickByTier(pw.pairs, 1, tierFor(save, pw.cat))[0]));
  if (!busy && size === SESSION_SIZE && !out.some(isUse)) pickUsage(save, 1, { now }).forEach(add);
  const room = max - out.length;
  pickTopic(save, Math.min(room, size === SESSION_SIZE && !busy && room > 2 ? 2 : 1), { now }).forEach(add);
  for (const it of weakItems()) { if (out.length >= max) break; if (it.type !== "pairsay") add(it); }
  if (acc) out.splice(Math.min(out.length, 3), 0, acc);
  return out;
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
// "omit" (bỏ sót cả một từ) cố ý không có ở đây: nó không phải lỗi âm cuối, và chưa có thế giới luyện riêng.
export const FAMILY_CAT = { final: "final", ending: "ending", cluster: "cluster", th: "th", sh: "sh", lrn: "lrn", v: "vb", vowel: "vowel", stress: "stress", rhythm: "rhythm", pause: "rhythm", diph: "diph", voice: "voice" };
export const DRILL_SIZE = 8, DRILL_MIN = 3; // gợi ý trên bản đồ khi một nhóm lỗi đã gặp ≥ DRILL_MIN lần
// Xếp hạng theo lỗi GẦN NHẤT (errLog), không chỉ theo tổng số lần. Mỗi kết quả có:
//   total    – tổng lỗi của cả nhóm (xếp hạng khi trùng thời điểm, ngưỡng gợi ý DRILL_MIN)
//   key      – lỗi đại diện: lỗi ghi gần nhất trong nhóm; không có errLog thì lỗi nhiều lần nhất
//   keyCount – số lần của đúng `key` (để hiển thị cùng tên lỗi)
// Dữ liệu cũ không có errLog cho nhóm nào thì thứ tự rơi về theo `total` như trước đây.
export function topErrors(save, n = 2) {
  const byCat = {}, errs = save.errs || {};
  for (const [key, count] of Object.entries(errs)) {
    const cat = FAMILY_CAT[familyOf(key)];
    if (!cat || !WORLDS.some((w) => w.cat === cat)) continue;
    const b = (byCat[cat] = byCat[cat] || { total: 0, lastTs: -Infinity, lastKey: null, bestKey: null, bestCount: 0 });
    b.total += count;
    if (count > b.bestCount) { b.bestCount = count; b.bestKey = key; }
  }
  // Quét theo thứ tự ghi: mục ghi sau thắng khi trùng mốc thời gian (nhiều lỗi của cùng một câu)
  for (const e of save.errLog || []) {
    if (!e || !Number.isFinite(e.ts) || !errs[e.key]) continue;
    const b = byCat[FAMILY_CAT[familyOf(e.key)]];
    if (b && e.ts >= b.lastTs) { b.lastTs = e.ts; b.lastKey = e.key; }
  }
  return Object.entries(byCat)
    .map(([cat, b]) => { const key = b.lastKey || b.bestKey; return { cat, key, keyCount: errs[key], total: b.total, lastTs: b.lastTs }; })
    .sort((a, b) => (b.lastTs - a.lastTs) || (b.total - a.total))
    .slice(0, n);
}

// Phiên âm của mọi từ có trong dữ liệu (từ đơn và cặp từ), để biết âm cuối thật của từ người học vừa đọc
let wordIpa = null;
function ipaOfWord(word) {
  if (!wordIpa) {
    wordIpa = new Map();
    for (const w of WORLDS) {
      for (const [x, ipa] of w.words || []) wordIpa.set(x.toLowerCase(), ipa);
      for (const [a, b, ia, ib] of w.pairs || []) { wordIpa.set(a.toLowerCase(), ia); wordIpa.set(b.toLowerCase(), ib); }
    }
  }
  return wordIpa.get(String(word).toLowerCase()) || null;
}
// Âm đích của bài luyện, CHỈ khi biết chắc; không chắc thì null (dùng cả nhóm, không đoán).
//   match "last": âm cuối của từ phải đúng âm đó (lỗi âm cuối, đuôi -s/-ed)
//   match "has":  phiên âm có chứa âm đó (TH, SH, V, L/R/N, nguyên âm…)
function drillTarget(key, save) {
  const az = key.match(/^Bỏ âm cuối \/(.+?)\/$/); // Azure đã chỉ ra đúng âm
  if (az) return { target: az[1], match: "last" };
  if (FINAL_KEYS.has(key)) {
    const last = (save.errLog || []).filter((e) => e && e.key === key).pop();
    const ipa = last && last.word && ipaOfWord(last.word);
    if (ipa && lastPhone(ipa)) return { target: lastPhone(ipa), match: "last" };
    // Chữ bị mất chỉ đáng tin với âm cuối thường; với đuôi -s/-ed chữ không cho biết là /s/, /z/ hay /ɪz/…
    const p = key === "Bỏ âm cuối" && last && last.lost ? phoneOfLetters(last.lost) : null;
    return p ? { target: p, match: "last" } : null;
  }
  const ph = phonesFromError(key, "");
  return ph && ph.target ? { target: ph.target, match: "has" } : null;
}
// Ưu tiên các mục có đúng âm bị lỗi; ít hơn 3 mục khớp thì dùng cả nhóm.
function byPhone(arr, ipaCols, tgt) {
  if (!arr || !tgt) return arr;
  const ok = (ipa) => (tgt.match === "last" ? lastPhone(ipa || "") === tgt.target : (ipa || "").includes(tgt.target));
  const hit = arr.filter((d) => ipaCols.some((i) => ok(d[i])));
  return hit.length >= 3 ? hit : arr;
}
// Mỗi nhóm: 2 nhóm lỗi → 2 câu nghe/nói cặp + 2 câu đọc từ; 1 nhóm → 3 + 5. Thiếu thì bù lẫn nhau.
export function errDrill(save) {
  const top = topErrors(save);
  if (!top.length) return [];
  const per = Math.ceil(DRILL_SIZE / top.length), nPair = per >= DRILL_SIZE ? 3 : 2, out = [];
  for (const { key, cat } of top) {
    const w = WORLDS.find((x) => x.cat === cat), max = tierFor(save, cat);
    const tgt = drillTarget(key, save);
    let pairs;
    if (w.pairs) {
      const ps = shuffle(pickByTier(byPhone(w.pairs, [2, 3], tgt), per, max));
      pairs = ps.map((d, k) => (k === 0 ? { type: "listen", d, cat, w: w.id } : pairsayItem(w, d)));
    } else pairs = stageItems(w, firstKind(w), max);
    const words = pickByTier(byPhone(w.words, [1], tgt), per, max).map((d) => ({ type: "word", d, cat, w: w.id }));
    const main = [...pairs.slice(0, nPair), ...words.slice(0, per - nPair)];
    const rest = [...words.slice(per - nPair), ...pairs.slice(nPair)];
    out.push(...main, ...rest.slice(0, per - main.length));
  }
  const seen = new Set();
  return out.filter((i) => { const k = itemKey(i); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, DRILL_SIZE);
}
