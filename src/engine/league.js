// 🏆 Giải đấu tuần: thi XP kiếm được trong tuần với 19 ĐỐI THỦ ẢO do máy mô phỏng (app không có máy chủ nên không
// có người thật). Đối thủ cố định theo (tuần, hạng giải, hạt giống riêng của máy) nên mở lại app không đổi bảng;
// XP của họ tăng dần theo thời gian trong tuần. Hết tuần: top 5 lên hạng, 5 người cuối xuống hạng, thưởng xu.
// Thuần (nhận save + thời điểm), test được bằng Node.
import { weekKey } from "./session.js";
import { earn } from "./shop.js";
import { t } from "../i18n/index.js";

export const SIZE = 20, UP = 5, DOWN = 5;
export const TIERS = [
  { id: "bronze", icon: "🥉", name: "Đồng", lo: 40, hi: 500 },
  { id: "silver", icon: "🥈", name: "Bạc", lo: 80, hi: 800 },
  { id: "gold", icon: "🥇", name: "Vàng", lo: 150, hi: 1200 },
  { id: "plat", icon: "💠", name: "Bạch kim", lo: 300, hi: 1800 },
  { id: "diamond", icon: "💎", name: "Kim cương", lo: 500, hi: 2600 }
];
for (const x of TIERS) x.name = t(x.name);
export const BOT_NAMES = ["Cú Mèo", "Sóc Nâu", "Cáo Đỏ", "Gấu Trúc", "Rùa Xanh", "Mèo Mướp", "Chim Sẻ", "Thỏ Trắng", "Hươu Sao", "Voi Rừng",
  "Cá Heo", "Khỉ Vàng", "Chuột Túi", "Hải Cẩu", "Chim Cánh Cụt", "Sư Tử", "Ngựa Vằn", "Ốc Sên", "Ong Mật", "Cua Đá", "Lạc Đà", "Hổ Con"].map((n) => t(n));
// Thưởng xu theo thứ hạng cuối tuần
export const rewardOf = (rank) => (rank === 1 ? 50 : rank <= 3 ? 30 : rank <= 10 ? 10 : 0);

// Băm chuỗi → số, rồi sinh số ngẫu nhiên có hạt giống (mulberry32)
function hash(str) { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
// Đầu tuần (thứ Hai 00:00 giờ máy) và tỉ lệ tuần đã trôi qua
export function weekStart(now) { const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }
export const weekFrac = (now) => Math.max(0, Math.min(1, (now - weekStart(now)) / (7 * 864e5)));
export const daysLeft = (now) => Math.max(0, Math.ceil((weekStart(now) + 7 * 864e5 - now) / 864e5));

export function ensureLeague(save, now = Date.now()) {
  const L = (save.league = save.league && typeof save.league === "object" && !Array.isArray(save.league) ? save.league : {});
  if (!Number.isInteger(L.tier) || L.tier < 0 || L.tier >= TIERS.length) L.tier = 0;
  if (!Number.isInteger(L.best) || L.best < L.tier) L.best = L.tier;
  if (!Number.isInteger(L.wins) || L.wins < 0) L.wins = 0;
  if (!Number.isInteger(L.seed)) L.seed = Math.floor(Math.random() * 2 ** 31);
  if (typeof L.week !== "string") { L.week = weekKey(now); L.base = save.xp || 0; }
  if (!Number.isFinite(L.base)) L.base = save.xp || 0;
  return L;
}
// 19 đối thủ của tuần/hạng này: {name, target (XP cả tuần), shape (cách XP tăng theo thời gian)}
export function botsOf(save, week, tier) {
  const L = ensureLeague(save), T = TIERS[tier], r = rng(hash(`${week}|${tier}|${L.seed}`));
  const names = [...BOT_NAMES];
  return Array.from({ length: SIZE - 1 }, () => {
    const name = names.splice(Math.floor(r() * names.length), 1)[0];
    const target = Math.round(T.lo + (T.hi - T.lo) * r() ** 1.5);
    const shape = 0.6 + r(); // < 1: chăm đầu tuần, > 1: dồn cuối tuần
    return { name, target, shape };
  });
}
// XP trong tuần của người chơi
export const weeklyXp = (save) => Math.max(0, (save.xp || 0) - ensureLeague(save).base);
// Bảng xếp hạng lúc now (frac = 1 → kết quả cuối tuần). Hòa điểm thì người chơi đứng trước.
export function standings(save, now = Date.now(), frac = weekFrac(now)) {
  const L = ensureLeague(save, now);
  const rows = botsOf(save, L.week, L.tier).map((b) => ({ name: b.name, xp: Math.round(b.target * frac ** b.shape), bot: true }));
  rows.push({ name: null, xp: weeklyXp(save), you: true });
  rows.sort((a, b) => b.xp - a.xp || (b.you ? 1 : 0) - (a.you ? 1 : 0));
  return rows.map((x, i) => ({ ...x, rank: i + 1 }));
}
export const myRank = (save, now = Date.now(), frac) => standings(save, now, frac).find((x) => x.you).rank;
export const zoneOf = (rank, tier) => (rank <= UP && tier < TIERS.length - 1 ? "up" : rank > SIZE - DOWN && tier > 0 ? "down" : "stay");

// Gọi khi mở app: nếu đã sang tuần mới thì tổng kết tuần cũ (lên/xuống hạng, thưởng xu), bắt đầu tuần mới.
// Trả về kết quả tổng kết (để giao diện báo) hoặc null. Nghỉ nhiều tuần: chỉ tổng kết tuần cuối cùng đã chơi.
export function rollover(save, now = Date.now()) {
  const L = ensureLeague(save, now), cur = weekKey(now);
  if (L.week === cur) return null;
  if (L.week > cur) { // đồng hồ lùi: đổi múi giờ (tuần này sắp tới lại) thì chờ; lệch xa hơn thì mở tuần mới, không thưởng
    if (L.week !== weekKey(now + 7 * 864e5)) { L.week = cur; L.base = save.xp || 0; }
    return null;
  }
  const xp = weeklyXp(save), rank = myRank(save, now, 1), zone = zoneOf(rank, L.tier), from = L.tier;
  const to = zone === "up" ? from + 1 : zone === "down" ? from - 1 : from;
  const coins = xp > 0 ? earn(save, rewardOf(rank)) : 0; // không luyện tuần đó thì không có thưởng
  if (rank === 1 && xp > 0) L.wins += 1;
  L.tier = to; L.best = Math.max(L.best, to);
  L.last = { week: L.week, rank, xp, from, to, coins, seen: false };
  L.week = cur; L.base = save.xp || 0;
  return L.last;
}
export const tierInfo = (i) => TIERS[Math.max(0, Math.min(TIERS.length - 1, i))];
