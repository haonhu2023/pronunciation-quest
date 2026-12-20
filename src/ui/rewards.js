// Ghi nhận hành động của người chơi (emit) và thông báo phần thưởng theo hàng đợi.
import { store, touchStreak } from "../engine/game.js";
import { COINS } from "../engine/shop.js";
import { emit, setting } from "../engine/events.js";
import { FREEZE_LINES } from "../data/humor.js";
import { persist } from "../engine/storage.js";
import { questText } from "../engine/quests.js";
import { t } from "../i18n/index.js";
import { $, header } from "./dom.js";

const queue = [];
let showing = false;
function pump() {
  if (showing || !queue.length) return;
  showing = true;
  const { text, kind } = queue.shift();
  const t = $("#toast");
  t.textContent = text; t.className = `toast show ${kind || ""}`;
  setTimeout(() => { t.className = "toast"; setTimeout(() => { showing = false; pump(); }, 250); }, 2200);
}
export function announce(text, kind) { queue.push({ text, kind }); pump(); }

// Nơi các phần khác (âm thanh, rung…) đăng ký nghe phần thưởng
const listeners = [];
export const onReward = (fn) => listeners.push(fn);

export function track(type, data = {}) {
  const r = emit(store.save, type, data);
  if (r.goal) announce(t("🎯 Đạt mục tiêu phút hôm nay! +25 XP") + ` · +${COINS.goal} 🪙`, "gold");
  for (const q of r.quests) announce(`✅ ${t("Nhiệm vụ")}: ${questText(q)} +20 XP · +${COINS.quest} 🪙`, "gold");
  if (r.bonus) announce(t("🎁 Xong cả 3 nhiệm vụ hôm nay! +50 XP") + ` · +${COINS.allQuests} 🪙`, "gold");
  for (const b of r.badges) announce(`${b.icon} ${t("Huy hiệu mới")}: ${b.name} +30 XP`, "gold");
  persist(store.save); header();
  if (r.goal || r.quests.length || r.bonus || r.badges.length) listeners.forEach((fn) => fn(r));
  return r;
}
// Cộng chuỗi ngày (thông báo nếu vừa dùng đóng băng)
export function streak() {
  if (touchStreak() === "freeze") announce(FREEZE_LINES[setting(store.save, "mo")] || FREEZE_LINES.hien, "gold");
}
