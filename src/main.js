// Điểm khởi động: nạp tiến độ, nối điều hướng, đăng ký service worker (PWA).
import { store } from "./engine/game.js";
import { loadSave, flush, persist } from "./engine/storage.js";
import { welcome } from "./engine/shop.js";
import { rollover } from "./engine/league.js";
import { analyze } from "./engine/analyze.js";
import { scoreSentence } from "./engine/scoring.js";
import { azure } from "./ui/azure-client.js";
import { local } from "./ui/local-model.js";
import { synth } from "./ui/audio.js";
import { $, toast, applyLook, installKeys, header, onCoinsClick } from "./ui/dom.js";
import { shopScreen, setShopBack } from "./ui/shop.js";
import { announce } from "./ui/rewards.js";
import { home, startDiag, profile, research, settings } from "./ui/screens.js";
import { setupInstall, setupUpdates } from "./ui/install.js";
import { installBack } from "./ui/back.js";
import { t, LANG } from "./i18n/index.js";

// Chữ tĩnh trong index.html theo ngôn ngữ đang dùng
document.documentElement.lang = LANG;
const NAV = { home: t("🗺️ Bản đồ"), diag: t("🩺 Kiểm tra"), prof: t("📊 Hồ sơ"), res: t("📚 Cơ sở"), set: t("⚙️ Cài đặt") };
document.querySelectorAll("nav button").forEach((b) => (b.textContent = NAV[b.dataset.go]));
for (const [sel, title] of [["#st-streak", t("Chuỗi ngày luyện")], ["#st-xp", t("Điểm kinh nghiệm")]]) { const el = $(sel); if (el) el.parentElement.title = title; }
$("#st-rank").title = t("Cấp người chơi");
$("#bar").setAttribute("aria-label", t("Thông báo"));

store.save = await loadSave();
applyLook(store.save.settings);
installKeys();
header();

// 🪙 Quà chào mừng của cửa hàng (một lần; người chơi cũ được thêm theo số sao đã có)
const gift = welcome(store.save);
if (gift) { persist(store.save); header(); }
// 🏆 Giải đấu tuần: sang tuần mới thì tổng kết tuần cũ (thẻ kết quả hiện ở màn chính tới khi bấm "Đã xem")
if (rollover(store.save)) { persist(store.save); header(); }
onCoinsClick(() => { setShopBack(home); shopScreen(); });
const routes = { home, diag: startDiag, prof: () => profile(), res: research, set: () => settings() };
document.querySelectorAll("nav button").forEach((b) => (b.onclick = () => routes[b.dataset.go]()));
$("#logo").onclick = home;
// Ghi ngay khi rời trang hoặc chuyển ứng dụng (điện thoại hay đóng tab đột ngột)
addEventListener("pagehide", () => flush());
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });

if (synth) synth.getVoices();
home();
installBack(home);
if (gift && !document.querySelector(".onboard")) announce(t("🪙 Cửa hàng mới mở! Mo tặng bạn {n} xu", { n: gift }), "gold");
azure.autodetect().then((ok) => { if (ok) { toast(t("Đã bật chấm từng âm bằng Azure")); if (document.querySelector(".world")) home(); } });
// Mô hình chấm trên máy đã tải từ trước? (đọc bộ nhớ đệm, không tải gì)
local.refresh().then((ok) => { if (ok && local.cfg.on && document.querySelector(".world")) home(); });

setupInstall();
const swReg = setupUpdates();
window.__pq = { analyze, scoreSentence, store, local, checkUpdate: async () => (await swReg)?.update() }; // để kiểm thử
