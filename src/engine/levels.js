// Bậc thạo từng nhóm âm, thử thách lên bậc và độ khó thích ứng ngay trong màn. Thuần, test được bằng Node.
import { WORLDS, CAT_NAME, tierOf, masteryOf, firstKind } from "./game.js";
import { itemKey } from "./srs.js";
import { shuffle } from "./util.js";

export const LEVEL_SKILL = 70;  // điểm kỹ năng tối thiểu để được thử thách lên bậc
export const LEVEL_PASS = 80;   // điểm trung bình tối thiểu để qua thử thách
export const CHALLENGE_SIZE = 6;
export const LEVEL_PLAYS = 2;  // sau khi lên bậc phải luyện ít nhất từng ấy lượt ở bậc mới mới được thử thách tiếp
export const ADAPT_UP = 85, ADAPT_DOWN = 55; // 2 câu liên tiếp ≥ ADAPT_UP thì khó lên, < ADAPT_DOWN thì dễ xuống

const ROWS = { listen: "pairs", pairsay: "pairs", word: "words", sent: "sentences", sort: "sorts", stress: "stress", sstress: "sstress" };
const rowsOf = (w, type) => (w && w[ROWS[type]]) || [];
const make = (w, type, d) => ({ type, d, cat: w.cat, w: w.id });

// Lấy n dòng dữ liệu chưa dùng, ưu tiên đúng bậc T, thiếu thì bù bậc thấp hơn (cao trước) rồi mới tới bậc cao hơn
function take(rows, T, n, used) {
  const order = [T, ...[3, 2, 1].filter((t) => t < T), ...[1, 2, 3].filter((t) => t > T)];
  const out = [];
  for (const t of order) {
    for (const d of shuffle(rows.filter((r) => tierOf(r) === t))) {
      if (out.length >= n) return out;
      if (!used.has(d)) { used.add(d); out.push(d); }
    }
  }
  return out;
}

// Được thử thách lên bậc khi chưa thạo hết, điểm kỹ năng đang ổn, và (nếu vừa lên bậc) đã luyện ở bậc mới
// ít nhất LEVEL_PLAYS lượt - không thì điểm kỹ năng vẫn là điểm của bậc cũ, lên liền hai bậc mà chưa chơi bậc mới
export function challengeReady(save, cat) {
  const plays = save.lvl ? save.lvl[cat] : undefined;
  return !!CAT_NAME[cat] && masteryOf(save, cat) < 3 && (save.skill && save.skill[cat]) >= LEVEL_SKILL && (plays === undefined || plays >= LEVEL_PLAYS);
}
// 6 câu đúng bậc T: 2 câu màn đầu, 2 đọc từ, 2 đọc câu (thiếu mục đúng bậc thì bù, luôn đủ)
export function challengeItems(w, T) {
  const used = new Set(), out = [];
  const first = w.pairs ? ["listen", "pairsay"] : [firstKind(w), firstKind(w)];
  const plan = [[first[0], 1], [first[1], 1], ["word", 2], ["sent", 2]];
  for (const [type, n] of plan) for (const d of take(rowsOf(w, type), T, n, used)) out.push(make(w, type, d));
  const seen = new Set();
  return out.filter((i) => { const k = itemKey(i); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, CHALLENGE_SIZE);
}
// Kết thúc thử thách ở bậc T với điểm trung bình avg. Đạt thì ghi bậc thạo (không bao giờ giảm); XP chỉ lần đầu
export function finishChallenge(save, cat, T, avg) {
  const passed = avg >= LEVEL_PASS;
  if (!passed) return { passed: false, first: false, gain: 0 };
  const first = masteryOf(save, cat) < T;
  save.mastery = save.mastery || {};
  const cur = Number.isInteger(save.mastery[cat]) ? save.mastery[cat] : 0;
  save.mastery[cat] = Math.max(cur, T);
  save.lvl = save.lvl || {};
  save.lvl[cat] = 0;
  const gain = first ? 40 * T : 0;
  save.xp += gain;
  return { passed: true, first, gain };
}

// Độ khó thích ứng: sau câu thứ idx (scores đã gồm điểm câu đó), 2 câu liên tiếp tốt thì mỗi câu CÒN LẠI lên một
// bậc, 2 câu liên tiếp kém thì xuống một bậc (luôn trong 1..3 và trong khoảng base ± 1). Thay tại chỗ;
// cùng loại câu, cùng thế giới, không trùng câu đã có. Trả "up" | "down" khi thật sự có câu bị thay, ngược lại null.
export function adaptTail(items, idx, scores, base) {
  if (scores.length < 2) return null;
  const [a, b] = scores.slice(-2);
  const dir = a >= ADAPT_UP && b >= ADAPT_UP ? "up" : a < ADAPT_DOWN && b < ADAPT_DOWN ? "down" : null;
  if (!dir) return null;
  const lo = Math.max(1, base - 1), hi = Math.min(3, base + 1);
  const keys = new Set(items.map(itemKey));
  let changed = 0;
  for (let k = idx + 1; k < items.length; k++) {
    const it = items[k];
    if (!it || !Array.isArray(it.d) || !ROWS[it.type]) continue;
    // Mỗi câu chỉ dời đúng một bậc so với bậc của chính nó, và không ra ngoài base ± 1
    const target = tierOf(it.d) + (dir === "up" ? 1 : -1);
    if (target < lo || target > hi) continue; // không bao giờ dời ngược chiều hay ra ngoài khoảng
    const w = WORLDS.find((x) => x.id === it.w);
    const pool = rowsOf(w, it.type).filter((r) => tierOf(r) === target && !keys.has(itemKey(make(w, it.type, r))));
    if (!pool.length) continue;
    const next = make(w, it.type, shuffle(pool)[0]);
    keys.delete(itemKey(it)); keys.add(itemKey(next));
    items[k] = next; changed++;
  }
  return changed ? dir : null;
}
