// 🧗 Đường chinh phục: 12 chương (mỗi nhóm lỗi một chương) × 10 level. Level 1–3 bậc dễ, 4–6 vừa, 7–9 khó,
// level 10 là Boss của chương; rương ở level 5 và 10. Thuần (nhận save + thời điểm), test được bằng Node.
import { REAL, WORLDS, PRIORITY, firstKind, tierOf } from "./game.js";
import { dueItems, itemKey } from "./srs.js";
import { errDrill } from "./session.js";
import { shuffle, dayStr } from "./util.js";
import { earn, levelCoins } from "./shop.js";

export const CH_LEN = 10, LEVEL_SIZE = 5, CHEST_EVERY = 5;
export const SKIP_SKILL = 80, SKIP_PASS = 80;        // nhảy cóc: kỹ năng nhóm ≥ 80 mới được thử, trung bình ≥ 80 mới qua
export const PASS = 60, STAR2 = 75, STAR3 = 90;       // ngưỡng 1/2/3 sao của một level
export const CHEST_XP = 40, BOSS_CHEST_XP = 80, FREEZE_CAP = 2;

export const levelStars = (avg) => (avg >= STAR3 ? 3 : avg >= STAR2 ? 2 : avg >= PASS ? 1 : 0);
// Boss: thắng là qua; sao theo số khiên còn lại (3 khiên = 3 sao)
export const bossStars = (won, shields) => (won ? Math.max(1, Math.min(3, shields)) : 0);
export const tierOfLevel = (k) => (k <= 3 ? 1 : k <= 6 ? 2 : 3);

export function ensurePath(save) {
  const p = (save.path = save.path && typeof save.path === "object" ? save.path : {});
  for (const k of ["stars", "chests", "skip"]) if (!p[k] || typeof p[k] !== "object" || Array.isArray(p[k])) p[k] = {};
  return p;
}
// Thứ tự chương: chốt lần đầu. Đã làm bài kiểm tra đầu vào thì nhóm "cần nhất" ((100 − điểm) × mức ưu tiên) đi trước;
// chưa làm thì theo thứ tự bản đồ (đã xếp theo mức ảnh hưởng). Kiểm tra lại sau này không xáo trộn đường đã đi.
export function chapterOrder(save) {
  const p = ensurePath(save), ids = REAL.map((w) => w.id);
  const ok = Array.isArray(p.order) && p.order.length === ids.length && ids.every((id) => p.order.includes(id));
  if (!ok) {
    const need = (w) => (100 - ((save.skill || {})[w.cat] ?? 50)) * PRIORITY[w.cat];
    const order = (save.diag ? [...REAL].sort((a, b) => need(b) - need(a)) : REAL).map((w) => w.id);
    // Chưa kiểm tra và chưa đi bước nào: chưa chốt, để sau bài kiểm tra vẫn xếp được theo điểm yếu
    if (!save.diag && !Object.keys(p.stars).length && !Object.keys(p.skip).length) return order;
    p.order = order;
  }
  return p.order;
}
export const totalLevels = (save) => chapterOrder(save).length * CH_LEN;

// Thông tin level n (đánh số từ 1)
export function levelInfo(save, n) {
  const order = chapterOrder(save), ch = Math.floor((n - 1) / CH_LEN), k = ((n - 1) % CH_LEN) + 1;
  const w = WORLDS.find((x) => x.id === order[ch]);
  return { n, ch, k, w, tier: tierOfLevel(k), boss: k === CH_LEN, chest: k % CHEST_EVERY === 0 };
}
export const starsOf = (save, n) => ensurePath(save).stars[n] || 0;
export const cleared = (save, n) => starsOf(save, n) >= 1 || !!ensurePath(save).skip[levelInfo(save, n).w.id];
// Level đang chơi = level đầu tiên chưa qua (vượt quá tổng nghĩa là đã xong cả đường)
export function currentLevel(save) {
  const N = totalLevels(save);
  for (let n = 1; n <= N; n++) if (!cleared(save, n)) return n;
  return N + 1;
}
export const playable = (save, n) => n >= 1 && n <= totalLevels(save) && n <= currentLevel(save);
export const clearedCount = (save) => { let c = 0; for (let n = 1, N = totalLevels(save); n <= N; n++) if (cleared(save, n)) c++; return c; };
export const totalStars = (save) => Object.values(ensurePath(save).stars).reduce((s, v) => s + v, 0);
export const threeStarCount = (save) => Object.values(ensurePath(save).stars).filter((v) => v >= 3).length;
export const chapterStars = (save, ch) => { let s = 0; for (let k = 1; k <= CH_LEN; k++) s += starsOf(save, ch * CH_LEN + k); return s; };

// Chọn n mục, ưu tiên đúng bậc T, thiếu thì bù bậc thấp hơn rồi cao hơn
export function pickTier(arr, n, T) {
  if (!arr || !arr.length) return [];
  const eq = shuffle(arr.filter((d) => tierOf(d) === T)), lo = shuffle(arr.filter((d) => tierOf(d) < T)), hi = shuffle(arr.filter((d) => tierOf(d) > T));
  return [...eq, ...lo.sort((a, b) => tierOf(b) - tierOf(a)), ...hi.sort((a, b) => tierOf(a) - tierOf(b))].slice(0, n);
}
const FIRST_SRC = { listen: "pairs", sort: "sorts", stress: "stress", sstress: "sstress" };

// 5 câu của một level thường: k = 1 thì 3 câu nhận biết + 2 câu đọc từ (làm quen); từ k = 2 thêm 1 câu đọc câu.
// Một câu (vị trí 2) là câu "thông minh": thẻ ôn đến hạn, không có thì câu nhắm đúng lỗi gần nhất của người chơi.
export function levelItems(save, n, now = Date.now()) {
  const { w, k, tier } = levelInfo(save, n), it = (type) => (d) => ({ type, d, cat: w.cat, w: w.id });
  const fk = firstKind(w), first = pickTier(w[FIRST_SRC[fk]], 3, tier).map(it(fk === "listen" ? "listen" : fk));
  const nWords = 2;
  let words = pickTier(w.words, nWords, tier).map(it("word"));
  // Thế giới có cặp từ: một câu đọc từ đổi thành "nói cho máy phân biệt" một cặp
  if (w.pairs && k >= 2) { const pr = pickTier(w.pairs, 1, tier)[0]; if (pr) words = [words[0], { type: "pairsay", d: pr, cat: w.cat, w: w.id }]; }
  const sent = k >= 2 ? pickTier(w.sentences, 1, tier).map(it("sent")) : [];
  const out = k === 1 ? [first[0], words[0], first[1], words[1], first[2]] : [first[0], words[0], first[1], words[1], sent[0]];
  const items = out.filter(Boolean);
  const seen = new Set(items.map(itemKey));
  const smart = [...dueItems(save, now, 5).map((x) => ({ ...x, smart: "due" })), ...errDrill(save).map((x) => ({ ...x, smart: "err" }))]
    .find((x) => !seen.has(itemKey(x)));
  if (smart && items.length >= 3) items[2] = smart;
  return items.slice(0, LEVEL_SIZE);
}
// 5 câu khó (bậc 3) để nhảy cóc qua cả chương
export function skipItems(save, ch) {
  const w = levelInfo(save, ch * CH_LEN + 1).w, it = (type) => (d) => ({ type, d, cat: w.cat, w: w.id });
  const fk = firstKind(w);
  return [...pickTier(w[FIRST_SRC[fk]], 2, 3).map(it(fk)), ...pickTier(w.words, 2, 3).map(it("word")), ...pickTier(w.sentences, 1, 3).map(it("sent"))];
}
// Được nhảy cóc chương ch khi: chương đang mở (chứa level hiện tại), chưa có sao nào, kỹ năng nhóm ≥ SKIP_SKILL
export function canSkip(save, ch) {
  const cur = currentLevel(save), info = levelInfo(save, ch * CH_LEN + 1);
  if (cur > totalLevels(save) || Math.floor((cur - 1) / CH_LEN) !== ch || ensurePath(save).skip[info.w.id]) return false;
  return chapterStars(save, ch) === 0 && ((save.skill || {})[info.w.cat] ?? 0) >= SKIP_SKILL;
}
export function finishSkip(save, ch, avg, now = Date.now()) {
  const w = levelInfo(save, ch * CH_LEN + 1).w, passed = avg >= SKIP_PASS;
  if (passed) ensurePath(save).skip[w.id] = dayStr(now);
  return { passed, xp: passed ? 60 : 10 };
}

// Ghi kết quả level n. Trả về {stars, prev, first (lần đầu qua), xp, coins, chest: {xp, freeze} | null}
export function finishLevel(save, n, { avg = 0, won, shields } = {}, now = Date.now()) {
  const p = ensurePath(save), info = levelInfo(save, n);
  const st = info.boss ? bossStars(won, shields) : levelStars(avg), prev = p.stars[n] || 0;
  const first = st >= 1 && prev === 0 && !p.skip[info.w.id];
  if (st > prev) p.stars[n] = st;
  let xp = info.boss ? (st ? 40 + st * 20 : 10) : Math.round(avg / 10) + st * 5 + Math.max(0, st - prev) * 10;
  let chest = null;
  if (info.chest && st >= 1 && !p.chests[n]) {
    p.chests[n] = dayStr(now);
    const freeze = info.boss && (save.freeze || 0) < FREEZE_CAP;
    if (freeze) save.freeze = (save.freeze || 0) + 1;
    chest = { xp: info.boss ? BOSS_CHEST_XP : CHEST_XP, freeze };
    xp += chest.xp;
  }
  save.xp = (save.xp || 0) + xp;
  const coins = earn(save, levelCoins({ first, stars: st, prev, chest: !!chest, boss: info.boss }));
  return { stars: st, prev, first, xp, coins, chest };
}
