// Luật chơi và trạng thái người chơi. Không đụng tới DOM để test được bằng Node.
import { WORLDS, PRIORITY } from "../data/worlds.js";
import { shuffle, pick, dayStr } from "./util.js";

export const CAT_NAME = { final: "Âm cuối", ending: "Đuôi -s/-ed", cluster: "Cụm phụ âm", lrn: "L–R–N", sh: "S–SH–Z–J", vowel: "Nguyên âm dài/ngắn", th: "Âm TH", stress: "Trọng âm" };
export const RANKS = [[0, "🌱 Người mới"], [150, "🥉 Tập sự"], [400, "🥈 Khá"], [900, "🥇 Giỏi"], [1800, "💎 Chuẩn bản xứ"]];
const FIRST = {
  listen: { icon: "👂", name: "Nghe & phân biệt", desc: "Nghe 1 từ, chọn đúng trong cặp từ gần giống" },
  sort: { icon: "🧮", name: "Phân loại đuôi", desc: "Nghe từ, chọn cách đọc đúng của đuôi -s / -ed" },
  stress: { icon: "📢", name: "Tìm trọng âm", desc: "Nghe từ, chọn âm tiết được nhấn mạnh" }
};
const SPEAK = {
  words: { icon: "🗣️", name: "Đọc từ", desc: "Đọc to từng từ, máy chấm điểm và gọi tên lỗi" },
  sent: { icon: "💬", name: "Đọc câu", desc: "Đọc cả câu, xem từ nào bị sai" }
};
export const firstKind = (w) => (w.sorts ? "sort" : w.stress ? "stress" : "listen");
export const stagesOf = (w) => [firstKind(w), "words", "sent"];
export const stageInfo = (k) => FIRST[k] || SPEAK[k];
export const REAL = WORLDS.filter((w) => w.cat !== "mix");
export { WORLDS, PRIORITY };

// Trạng thái hiện tại; main.js nạp từ storage khi khởi động.
export const store = { save: null };
const S = () => store.save;

export const rankOf = (xp) => [...RANKS].reverse().find((r) => xp >= r[0])[1];
export function touchStreak(now = Date.now()) {
  const s = S(), t = dayStr(now);
  if (s.last === t) return;
  s.streak = s.last === dayStr(now - 864e5) ? s.streak + 1 : 1;
  s.last = t;
}
export function recordSkill(cat, score, now = Date.now()) {
  if (!CAT_NAME[cat]) return;
  const old = S().skill[cat];
  S().skill[cat] = old == null ? score : Math.round(old * 0.85 + score * 0.15);
  snapshot(now);
}

// ---------- đo tiến bộ ----------
export const HIST_MAX = 365;
// Ghi điểm các nhóm vào lịch sử, mỗi ngày một mốc (trong ngày thì ghi đè)
export function snapshot(now = Date.now()) {
  const h = S().hist, d = dayStr(now), skill = { ...S().skill };
  if (h.length && h[h.length - 1].d === d) h[h.length - 1].skill = skill;
  else h.push({ d, skill });
  if (h.length > HIST_MAX) h.splice(0, h.length - HIST_MAX);
}
// Chuỗi điểm theo ngày của một nhóm: [{d, v}]
export const series = (cat) => S().hist.filter((e) => e.skill[cat] != null).map((e) => ({ d: e.d, v: e.skill[cat] }));
// So với mốc đầu tiên (thường là bài kiểm tra đầu vào). null nếu chưa có dữ liệu.
export function progressSince(cat) {
  const s = series(cat);
  if (!s.length) return null;
  return { from: s[0].v, to: s[s.length - 1].v, fromDay: s[0].d, delta: s[s.length - 1].v - s[0].v, points: s.length };
}
// Nhóm tiến bộ nhiều nhất (delta > 0), hoặc null
export function bestProgress() {
  let best = null;
  for (const c of Object.keys(CAT_NAME)) {
    const p = progressSince(c);
    if (p && p.delta > 0 && (!best || p.delta > best.delta)) best = { cat: c, ...p };
  }
  return best;
}
// Số ngày từ lần kiểm tra đầu vào gần nhất (null nếu chưa kiểm tra)
export function daysSinceDiag(now = Date.now()) {
  if (!S().diag) return null;
  const [y, m, d] = S().diag.split("-").map(Number);
  const [y2, m2, d2] = dayStr(now).split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y, m - 1, d)) / 864e5);
}
export const RETEST_DAYS = 14;
export function logErr(e) { if (e) S().errs[e.key] = (S().errs[e.key] || 0) + 1; }
export function logPhonemes(stats) {
  for (const [p, v] of stats) { const o = (S().ph[p] = S().ph[p] || { n: 0, sum: 0 }); o.n++; o.sum += v; }
}
export const stars = (wid, s) => (S().prog[wid] && S().prog[wid][s]) || 0;
export const complete = (w) => stagesOf(w).every((s) => stars(w.id, s) >= 1);
export const need = (w) => (100 - (S().skill[w.cat] ?? 50)) * PRIORITY[w.cat];
export const recommended = () => (S().diag ? [...REAL].filter((w) => !complete(w)).sort((a, b) => need(b) - need(a)).slice(0, 3).map((w) => w.id) : []);
export function unlocked(i) {
  const w = WORLDS[i];
  if (w.cat === "mix") return REAL.filter(complete).length >= 5;
  return i === 0 || complete(WORLDS[i - 1]) || recommended().includes(w.id) || complete(w);
}

// ---------- tạo danh sách câu hỏi ----------
export function stageItems(w, kind) {
  const it = (type, d) => ({ type, d, cat: w.cat, w: w.id });
  if (kind === "listen") return shuffle(w.pairs).slice(0, 5).map((d) => it("listen", d));
  if (kind === "sort") return shuffle(w.sorts).slice(0, 8).map((d) => it("sort", d));
  if (kind === "stress") return shuffle(w.stress).slice(0, 6).map((d) => it("stress", d));
  if (kind === "words") return shuffle(w.words).slice(0, 6).map((d) => it("word", d));
  return w.sentences.map((d) => it("sent", d));
}
export function diagItems(canSpeak) {
  const out = [];
  for (const w of REAL) {
    const it = (type, d) => ({ type, d, cat: w.cat, w: w.id });
    if (w.stress) { const [a, b] = shuffle(w.stress); out.push(it("stress", a), it("stress", b)); }
    else if (w.sorts) {
      out.push(it("sort", pick(w.sorts.filter((s) => s[2] === "ed" && s[1] !== "/ɪd/"))));
      out.push(canSpeak ? it("word", pick(w.words)) : it("sort", pick(w.sorts.filter((s) => s[2] === "s"))));
    } else {
      const [a, b] = shuffle(w.pairs);
      out.push(it("listen", a), canSpeak ? it("word", pick(w.words)) : it("listen", b));
    }
  }
  return shuffle(out);
}
export function weakItems() {
  const ws = [...REAL].sort((a, b) => need(b) - need(a)).slice(0, 2);
  const out = [];
  for (const w of ws) {
    out.push(...stageItems(w, firstKind(w)).slice(0, 2));
    out.push(...stageItems(w, "words").slice(0, 2));
  }
  return shuffle(out);
}
// Gom điểm theo nhóm lỗi: {cat: [điểm...]}
export function scoresByCat(items, scores) {
  const by = {};
  items.forEach((it, k) => (by[it.cat] = by[it.cat] || []).push(scores[k]));
  return by;
}
