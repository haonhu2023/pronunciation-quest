// Luật chơi và trạng thái người chơi. Không đụng tới DOM để test được bằng Node.
import { WORLDS } from "../data/worlds.js";
import { PRIORITY } from "../data/profiles.js";
import { tx } from "../i18n/index.js";
import { shuffle, pick, dayStr, addDays } from "./util.js";
import { ERR_LOG_MAX } from "./storage.js";

export const CAT_NAME = tx({ final: "Âm cuối", ending: "Đuôi -s/-ed", cluster: "Cụm phụ âm", lrn: "L–R–N", sh: "S–SH–Z–J", vowel: "Nguyên âm dài/ngắn", vb: "V–W–B–P–F", th: "Âm TH", stress: "Trọng âm", rhythm: "Nhấn câu", diph: "Nguyên âm đôi", voice: "Âm cuối hữu/vô thanh" });
// Danh hiệu tính theo XP = độ CHĂM, không phải trình độ: đừng đặt tên nghe như trình độ (từng là "Chuẩn bản xứ" sau 30 ngày luyện)
export const RANKS = tx([[0, "🌱 Người mới"], [150, "🥉 Tập sự"], [400, "🥈 Chăm chỉ"], [900, "🥇 Bền bỉ"], [1800, "💎 Huyền thoại"]]);
const FIRST = tx({
  listen: { icon: "👂", name: "Nghe & phân biệt", desc: "Nghe 1 từ, chọn đúng trong cặp từ gần giống" },
  sort: { icon: "🧮", name: "Phân loại đuôi", desc: "Nghe từ, chọn cách đọc đúng của đuôi -s / -ed" },
  stress: { icon: "📢", name: "Tìm trọng âm", desc: "Nghe từ, chọn âm tiết được nhấn mạnh" },
  sstress: { icon: "👆", name: "Chạm từ được nhấn", desc: "Nghe câu, chạm các từ mang nghĩa được nhấn mạnh" }
});
const SPEAK = tx({
  words: { icon: "🗣️", name: "Đọc từ", desc: "Đọc to từng từ, máy chấm điểm và gọi tên lỗi" },
  sent: { icon: "💬", name: "Đọc câu", desc: "Đọc cả câu, xem từ nào bị sai" }
});
export const firstKind = (w) => (w.sorts ? "sort" : w.stress ? "stress" : w.sstress ? "sstress" : "listen");
export const stagesOf = (w) => [firstKind(w), "words", "sent"];
export const stageInfo = (k) => FIRST[k] || SPEAK[k];
export const REAL = WORLDS.filter((w) => w.cat !== "mix");
export { WORLDS, PRIORITY };

// Trạng thái hiện tại; main.js nạp từ storage khi khởi động.
export const store = { save: null };
const S = () => store.save;

export const rankOf = (xp) => [...RANKS].reverse().find((r) => xp >= r[0])[1];
// Chuỗi ngày luyện. Lỡ đúng 1 ngày mà còn "đóng băng" thì giữ chuỗi (tiêu 1 đóng băng).
// Cứ mỗi 7 ngày liên tiếp được thêm 1 đóng băng, giữ tối đa 2. Trả về "freeze" nếu vừa dùng đóng băng.
export const FREEZE_MAX = 2;
export function touchStreak(now = Date.now()) {
  const s = S(), t = dayStr(now);
  // last = "ngày mai": người chơi vừa bay về phía tây (đổi múi giờ), hôm đó đã luyện rồi nên giữ nguyên chuỗi
  if (s.last === t || s.last === addDays(t, 1)) return null;
  let used = null;
  if (s.last === addDays(t, -1)) s.streak += 1;
  else if (s.last === addDays(t, -2) && s.freeze > 0) { s.freeze -= 1; s.streak += 1; used = "freeze"; }
  else s.streak = 1;
  s.last = t;
  if (s.streak % 7 === 0) s.freeze = Math.min(FREEZE_MAX, (s.freeze || 0) + 1);
  return used;
}
export function recordSkill(cat, score, now = Date.now()) {
  if (!CAT_NAME[cat]) return;
  const old = S().skill[cat];
  S().skill[cat] = old == null ? score : Math.round(old * 0.85 + score * 0.15);
  if (S().lvl && cat in S().lvl) S().lvl[cat] += 1; // đếm lượt luyện kể từ lần lên bậc (levels.js chặn thử thách liên tiếp)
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
export { ERR_LOG_MAX };
export function logErr(e, now = Date.now()) {
  if (!e) return;
  const s = S();
  s.errs[e.key] = (s.errs[e.key] || 0) + 1;
  s.errLog.push({ key: e.key, ts: now, word: e.word || null, lost: e.lost || null });
  if (s.errLog.length > ERR_LOG_MAX) s.errLog.splice(0, s.errLog.length - ERR_LOG_MAX);
}
// Ghi nhiều lỗi cùng lúc. Đừng dùng list.forEach(logErr): forEach truyền chỉ số mảng vào `now`.
export function logErrs(list, now = Date.now()) { for (const e of list || []) logErr(e, now); }
// Số lần đúng key đó xảy ra trong đúng ngày hôm nay (để Mo nhắc "(hôm nay đã N lần)")
export function errCountToday(save, key, now = Date.now()) {
  const d = dayStr(now);
  return (save.errLog || []).filter((e) => e.key === key && dayStr(e.ts) === d).length;
}
export function logPhonemes(stats) {
  for (const [p, v] of stats) { const o = (S().ph[p] = S().ph[p] || { n: 0, sum: 0 }); o.n++; o.sum += v; }
}
export const stars = (wid, s) => (S().prog[wid] && S().prog[wid][s]) || 0;
export const complete = (w) => stagesOf(w).every((s) => stars(w.id, s) >= 1);
export const need = (w) => (100 - (S().skill[w.cat] ?? 50)) * PRIORITY[w.cat];
// Tóm tắt sau bài kiểm tra: tối đa 3 nhóm nên sửa trước (dưới 75 điểm, theo mức ảnh hưởng) và 3 nhóm đã ổn
export function diagSummary() {
  const sk = S().skill, has = REAL.filter((w) => sk[w.cat] != null);
  return { focus: has.filter((w) => sk[w.cat] < 75).sort((a, b) => need(b) - need(a)).slice(0, 3), strong: has.filter((w) => sk[w.cat] >= 75).sort((a, b) => sk[b.cat] - sk[a.cat]).slice(0, 3) };
}
export const recommended = () => (S().diag ? [...REAL].filter((w) => !complete(w)).sort((a, b) => need(b) - need(a)).slice(0, 3).map((w) => w.id) : []);
export function unlocked(i) {
  const w = WORLDS[i];
  if (w.cat === "mix") return REAL.filter(complete).length >= 5;
  return i === 0 || complete(WORLDS[i - 1]) || recommended().includes(w.id) || complete(w);
}

// ---------- tạo danh sách câu hỏi ----------
// Bậc khó nằm ở cuối mỗi mục dữ liệu (mặc định 1)
export const tierOf = (d) => (typeof d[d.length - 1] === "number" ? d[d.length - 1] : 1);
// Bậc tối đa theo kỹ năng: < 50 điểm chỉ bậc 1; 50–79 tới bậc 2; ≥ 80 mọi bậc; chưa đo thì tới bậc 2
export const maxTier = (skill) => (skill == null ? 2 : skill < 50 ? 1 : skill < 80 ? 2 : 3);
// Bậc đang luyện của một nhóm âm = bậc thạo + 1 (tối đa 3). Chưa có bậc thạo rõ ràng (người chơi cũ, hoặc chưa qua
// thử thách nào) thì suy từ điểm kỹ năng như trước đây.
export function tierFor(save, cat) {
  const m = save && save.mastery && save.mastery[cat];
  return Number.isInteger(m) ? Math.min(3, m + 1) : maxTier(save && save.skill ? save.skill[cat] : null);
}
// Bậc thạo để hiển thị: 0 = chưa thạo bậc nào, 3 = thạo hết
export function masteryOf(save, cat) {
  const m = save && save.mastery && save.mastery[cat];
  if (Number.isInteger(m)) return m;
  const sk = save && save.skill ? save.skill[cat] : null;
  return sk == null ? 0 : maxTier(sk) - 1;
}
// Lấy n mục ngẫu nhiên trong bậc cho phép; thiếu thì bù bằng bậc kế tiếp (dễ trước)
export function pickByTier(arr, n, max) {
  const ok = shuffle(arr.filter((d) => tierOf(d) <= max));
  if (ok.length >= n) return ok.slice(0, n);
  const rest = shuffle(arr.filter((d) => tierOf(d) > max)).sort((a, b) => tierOf(a) - tierOf(b));
  return [...ok, ...rest].slice(0, n);
}
export const STAGE_SIZE = { listen: 5, sort: 8, stress: 6, sstress: 6, words: 6, sent: 4 };
export function stageItems(w, kind, max = w.cat === "mix" ? 3 : tierFor(S(), w.cat)) {
  const it = (type) => (d) => ({ type, d, cat: w.cat, w: w.id });
  const src = { listen: w.pairs, sort: w.sorts, stress: w.stress, sstress: w.sstress, words: w.words, sent: w.sentences }[kind];
  const type = { listen: "listen", sort: "sort", stress: "stress", sstress: "sstress", words: "word", sent: "sent" }[kind];
  const out = pickByTier(src, STAGE_SIZE[kind], max).map(it(type));
  // Màn "Đọc từ": 2 câu là "nói cho máy phân biệt" một cặp từ (nếu thế giới có cặp từ)
  if (kind === "words" && w.pairs && w.cat !== "mix") {
    const pairs = pickByTier(w.pairs, PAIRSAY_IN_WORDS, max).map(it("pairsay"));
    out.splice(1, PAIRSAY_IN_WORDS, ...[pairs[0]].filter(Boolean));
    out.splice(4, 0, ...pairs.slice(1));
    return out.slice(0, STAGE_SIZE.words);
  }
  return out;
}
export const PAIRSAY_IN_WORDS = 2;
export function diagItems(canSpeak) {
  const out = [];
  for (const w of REAL) {
    const it = (type, d) => ({ type, d, cat: w.cat, w: w.id });
    // Bài kiểm tra chỉ dùng bậc ≤ 2 để mọi người được đo trên cùng mức độ khó
    const easy = (arr) => arr.filter((d) => tierOf(d) <= 2);
    if (w.stress) { const [a, b] = shuffle(easy(w.stress)); out.push(it("stress", a), it("stress", b)); }
    else if (w.sstress) { const [a, b] = shuffle(easy(w.sstress)); out.push(it("sstress", a), it("sstress", b)); }
    else if (w.sorts) {
      out.push(it("sort", pick(easy(w.sorts).filter((s) => s[2] === "ed" && s[1] !== "/ɪd/"))));
      out.push(canSpeak ? it("word", pick(easy(w.words))) : it("sort", pick(easy(w.sorts).filter((s) => s[2] === "s"))));
    } else {
      const [a, b] = shuffle(easy(w.pairs));
      out.push(it("listen", a), canSpeak ? it("word", pick(easy(w.words))) : it("listen", b));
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
