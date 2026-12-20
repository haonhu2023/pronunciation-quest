// 🪙 Cửa hàng: xem xu, mua/đeo trang phục Vẹt Mo, giao diện Đường chinh phục, vật phẩm. Logic ở engine/shop.js.
import { esc } from "../engine/util.js";
import { store } from "../engine/game.js";
import { persist } from "../engine/storage.js";
import { CATALOG, COINS, coinsOf, canBuy, buy, equip, held, maxOf, ensureShop, outfitIcon } from "../engine/shop.js";
import { $, app, nav, header, toast } from "./dom.js";
import { moHTML, celebrate } from "./fx.js";
import { t } from "../i18n/index.js";

let goBack = () => {};
export const setShopBack = (fn) => (goBack = fn);

export function shopCardHTML() {
  return `<div class="card shopcard"><div><b>🪙 ${t("Cửa hàng")}</b> <small class="sub">· ${t("{n} xu", { n: coinsOf(store.save) })}</small><br>
    <small class="sub">${t("Trang phục cho Mo, giao diện đường đi, vé đóng băng, khiên Boss")}</small></div>
    <button class="ghost small" id="go-shop">${t("Mở")}</button></div>`;
}

function itemHTML(it) {
  const s = store.save, sh = ensureShop(s), have = held(s, it.id), r = canBuy(s, it.id);
  let act;
  if (it.kind === "item") {
    act = `<small class="sub">${t("Đang có {a}/{b}", { a: have, b: maxOf(it.id) })}</small>
      <button data-buy="${it.id}" ${r.ok ? "" : "disabled"}>🪙 ${it.price}</button>`;
  } else if (have) {
    const on = sh.equip[it.kind] === it.id;
    act = on ? `<button class="ghost" data-unequip="${it.kind}" aria-pressed="true">✓ ${it.kind === "outfit" ? t("Đang đeo") : t("Đang dùng")}</button>`
      : `<button class="ghost" data-equip="${it.id}">${it.kind === "outfit" ? t("Đeo") : t("Dùng")}</button>`;
  } else act = `<button data-buy="${it.id}" ${r.ok ? "" : "disabled"}>🪙 ${it.price}</button>`;
  const why = !have && r.reason === "coins" ? `<small class="sub need">${t("Còn thiếu {n} xu", { n: it.price - coinsOf(s) })}</small>` : "";
  return `<div class="sitem${have && it.kind !== "item" ? " owned" : ""}" data-id="${it.id}"><span class="sico" aria-hidden="true">${it.icon}</span>
    <div class="sname"><b>${esc(it.name)}</b>${it.desc ? `<br><small class="sub">${esc(it.desc)}</small>` : ""}${why ? "<br>" + why : ""}</div><div class="sact">${act}</div></div>`;
}
export function shopScreen() {
  nav("home");
  const s = store.save, sec = (kind) => CATALOG.filter((c) => c.kind === kind).map(itemHTML).join("");
  app().innerHTML = `<button class="back" id="bk">← ${t("Quay lại")}</button>
    <h2>🪙 ${t("Cửa hàng")}</h2>
    <div class="card coinbal"><div class="big-coins">🪙 <b>${coinsOf(s)}</b> ${t("xu")}</div>
      <small class="sub">${t("Kiếm xu bằng cách luyện: qua level +{a}, mỗi sao mới +{b}, rương +{c}/{d}, nhiệm vụ +{e}, xong cả 3 nhiệm vụ +{f}, đạt mục tiêu phút +{g}. Không có tiền thật, không quảng cáo, không mua được sao hay level.",
        { a: COINS.levelFirst, b: COINS.perStar, c: COINS.chest, d: COINS.bossChest, e: COINS.quest, f: COINS.allQuests, g: COINS.goal })}</small></div>
    <div class="card"><h3>🦜 ${t("Trang phục cho Mo")}</h3>${moHTML(outfitIcon(s) ? t("Đẹp chưa? Đeo đi luyện cho có khí thế!") : t("Mo chưa có gì để đeo… mua cho Mo một món nhé?"))}${sec("outfit")}</div>
    <div class="card"><h3>🧗 ${t("Giao diện Đường chinh phục")}</h3>${sec("theme")}</div>
    <div class="card"><h3>🎒 ${t("Vật phẩm")}</h3>${sec("item")}</div>`;
  $("#bk").onclick = goBack;
  const redo = () => { persist(s); header(); shopScreen(); };
  app().querySelectorAll("[data-buy]").forEach((b) => (b.onclick = () => {
    const r = buy(s, b.dataset.buy);
    if (!r.ok) return toast(r.reason === "coins" ? t("Chưa đủ xu") : t("Đã có đủ"));
    celebrate(); toast(t("Đã mua {x}!", { x: r.item.name }));
    redo();
  }));
  app().querySelectorAll("[data-equip]").forEach((b) => (b.onclick = () => { const it = CATALOG.find((c) => c.id === b.dataset.equip); equip(s, it.kind, it.id); redo(); }));
  app().querySelectorAll("[data-unequip]").forEach((b) => (b.onclick = () => { equip(s, b.dataset.unequip, null); redo(); }));
}
