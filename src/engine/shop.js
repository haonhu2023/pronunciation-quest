// 🪙 Xu và cửa hàng: kiếm xu bằng luyện tập (level, rương, nhiệm vụ, mục tiêu phút), tiêu xu mua trang phục cho
// Vẹt Mo, giao diện Đường chinh phục, vé đóng băng chuỗi, khiên Boss. Không tiền thật, không hộp ngẫu nhiên,
// không mua được sao hay level. Thuần (nhận save + thời điểm), test được bằng Node.
import { FREEZE_MAX } from "./game.js";
import { dayStr } from "./util.js";
import { t } from "../i18n/index.js";

export const COINS = { levelFirst: 5, perStar: 2, chest: 20, bossChest: 40, quest: 5, allQuests: 15, goal: 10 };
export const WELCOME_BASE = 50, WELCOME_PER_STAR = 2, WELCOME_MAX = 300, SHIELD_MAX = 3;

export const CATALOG = [
  { id: "mo_cap", kind: "outfit", icon: "🎓", name: "Mũ tốt nghiệp", price: 60 },
  { id: "mo_glasses", kind: "outfit", icon: "🕶️", name: "Kính râm", price: 90 },
  { id: "mo_scarf", kind: "outfit", icon: "🧣", name: "Khăn len", price: 120 },
  { id: "mo_phones", kind: "outfit", icon: "🎧", name: "Tai nghe", price: 160 },
  { id: "mo_tophat", kind: "outfit", icon: "🎩", name: "Mũ chóp", price: 220 },
  { id: "mo_crown", kind: "outfit", icon: "👑", name: "Vương miện", price: 300 },
  { id: "th_forest", kind: "theme", icon: "🌲", name: "Rừng", price: 150 },
  { id: "th_sea", kind: "theme", icon: "🌊", name: "Biển", price: 200 },
  { id: "th_space", kind: "theme", icon: "🚀", name: "Vũ trụ", price: 250 },
  { id: "freeze", kind: "item", icon: "❄️", name: "Vé đóng băng chuỗi", price: 100, desc: "Lỡ 1 ngày không mất chuỗi" },
  { id: "shield", kind: "item", icon: "🛡️", name: "Khiên Boss", price: 80, desc: "+1 khiên cho trận Boss kế tiếp" }
];
for (const c of CATALOG) { c.name = t(c.name); if (c.desc) c.desc = t(c.desc); }
export const itemOf = (id) => CATALOG.find((c) => c.id === id) || null;

export function ensureShop(save) {
  const s = (save.shop = save.shop && typeof save.shop === "object" && !Array.isArray(save.shop) ? save.shop : {});
  for (const k of ["coins", "earned", "shield"]) if (!Number.isInteger(s[k]) || s[k] < 0) s[k] = 0;
  for (const k of ["owned", "equip"]) if (!s[k] || typeof s[k] !== "object" || Array.isArray(s[k])) s[k] = {};
  return s;
}
export const coinsOf = (save) => ensureShop(save).coins;
export function earn(save, n) {
  const s = ensureShop(save), v = Math.max(0, Math.round(n || 0));
  s.coins += v; s.earned += v;
  return v;
}
// Quà chào mừng một lần (người chơi cũ được thêm theo số sao đã có trên Đường chinh phục)
export function welcome(save, now = Date.now()) {
  const s = ensureShop(save);
  if (s.init) return 0;
  s.init = dayStr(now);
  const stars = Object.values((save.path && save.path.stars) || {}).reduce((a, v) => a + (Number.isInteger(v) ? v : 0), 0);
  return earn(save, Math.min(WELCOME_MAX, WELCOME_BASE + WELCOME_PER_STAR * stars));
}
// Đang có bao nhiêu (với vật phẩm dùng được) và tối đa bao nhiêu
export const held = (save, id) => (id === "freeze" ? save.freeze || 0 : id === "shield" ? ensureShop(save).shield : ensureShop(save).owned[id] ? 1 : 0);
export const maxOf = (id) => (id === "freeze" ? FREEZE_MAX : id === "shield" ? SHIELD_MAX : 1);
// {ok, reason: "unknown" | "owned" | "max" | "coins"}
export function canBuy(save, id) {
  const it = itemOf(id);
  if (!it) return { ok: false, reason: "unknown" };
  if (held(save, id) >= maxOf(id)) return { ok: false, reason: it.kind === "item" ? "max" : "owned" };
  if (coinsOf(save) < it.price) return { ok: false, reason: "coins" };
  return { ok: true };
}
export function buy(save, id, now = Date.now()) {
  const r = canBuy(save, id);
  if (!r.ok) return r;
  const s = ensureShop(save), it = itemOf(id);
  s.coins -= it.price;
  if (id === "freeze") save.freeze = (save.freeze || 0) + 1;
  else if (id === "shield") s.shield += 1;
  else { s.owned[id] = dayStr(now); s.equip[it.kind] = id; } // mua xong là đeo/dùng ngay
  return { ok: true, item: it };
}
// Đeo/dùng món đã mua; id = null để bỏ (về mặc định)
export function equip(save, kind, id) {
  const s = ensureShop(save);
  if (id == null) { delete s.equip[kind]; return true; }
  const it = itemOf(id);
  if (!it || it.kind !== kind || !s.owned[id]) return false;
  s.equip[kind] = id;
  return true;
}
const equipped = (save, kind) => { const s = ensureShop(save), id = s.equip[kind]; return id && s.owned[id] ? itemOf(id) : null; };
export const outfitIcon = (save) => (equipped(save, "outfit") || {}).icon || "";
export const pathTheme = (save) => { const it = equipped(save, "theme"); return it ? it.id.slice(3) : ""; };
// Dùng 1 khiên Boss (nếu có) khi bắt đầu trận: trả về số khiên được thêm (0 hoặc 1)
export function useShield(save) {
  const s = ensureShop(save);
  if (s.shield <= 0) return 0;
  s.shield -= 1;
  return 1;
}
// Xu của một level: lần đầu qua + mỗi sao mới + rương
export function levelCoins({ first, stars, prev, chest, boss }) {
  return (first ? COINS.levelFirst : 0) + COINS.perStar * Math.max(0, stars - prev) + (chest ? (boss ? COINS.bossChest : COINS.chest) : 0);
}
