// Thanh thông báo cuối màn hình: cài app (PWA), gợi ý cài trên iPhone, báo có bản mới.
import { t } from "../i18n/index.js";
import { store } from "../engine/game.js";
import { persist } from "../engine/storage.js";
import { inApp } from "./inapp.js";

function bar(html, actions) {
  const el = document.querySelector("#bar");
  el.innerHTML = html;
  el.hidden = false;
  for (const [id, fn] of Object.entries(actions)) el.querySelector(id).onclick = fn;
  return el;
}
const closeBar = () => { document.querySelector("#bar").hidden = true; };

// ---------- Cài app ----------
// Lắng nghe ngay khi module được nạp (trước khi main.js chờ nạp dữ liệu), vì trình duyệt có thể bắn sự kiện rất sớm
let deferred = null, ready = false;
function offerInstall() {
  if (!deferred || !ready || store.save.settings.installDismissed) return;
  bar(`<span>${t("📲 Cài Pronunciation Quest lên máy để mở nhanh và chơi cả khi không có mạng.")}</span>
    <button id="bar-ok">${t("Cài app")}</button><button class="ghost" id="bar-x" aria-label="${t("Đóng")}">✕</button>`, {
    "#bar-ok": async () => { closeBar(); const e = deferred; deferred = null; e.prompt(); await e.userChoice; },
    "#bar-x": () => { closeBar(); store.save.settings.installDismissed = true; persist(store.save); }
  });
}
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; offerInstall(); });
addEventListener("appinstalled", () => { deferred = null; closeBar(); });
export function setupInstall() {
  ready = true;
  offerInstall();
  // iPhone/iPad Safari không có nút cài tự động: gợi ý một lần
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !navigator.standalone && !matchMedia("(display-mode: standalone)").matches;
  if (ios && !inApp && !store.save.settings.iosHint) {
    bar(`<span>${t("📲 Cài app: bấm nút <b>Chia sẻ</b> rồi chọn <b>Thêm vào MH chính</b>.")}</span><button class="ghost" id="bar-x" aria-label="${t("Đóng")}">✕</button>`, {
      "#bar-x": () => { closeBar(); store.save.settings.iosHint = true; persist(store.save); }
    });
  }
}

// ---------- Có bản mới ----------
let reloading = false;
function offerUpdate(worker) {
  bar(`<span>${t("✨ Có bản mới của game.")}</span><button id="bar-ok">${t("Tải lại")}</button><button class="ghost" id="bar-x" aria-label="${t("Để sau")}">${t("Để sau")}</button>`, {
    "#bar-ok": () => { reloading = true; worker.postMessage("SKIP_WAITING"); },
    "#bar-x": closeBar
  });
}
export async function setupUpdates() {
  if (!("serviceWorker" in navigator) || !location.protocol.startsWith("http")) return null;
  const reg = await navigator.serviceWorker.register("./sw.js").catch(() => null);
  if (!reg) return null;
  const watch = (w) => w && w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) offerUpdate(w); });
  if (reg.waiting && navigator.serviceWorker.controller) offerUpdate(reg.waiting);
  watch(reg.installing);
  reg.addEventListener("updatefound", () => watch(reg.installing));
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (reloading) location.reload(); });
  // Kiểm tra bản mới khi người chơi quay lại app
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
  return reg;
}
