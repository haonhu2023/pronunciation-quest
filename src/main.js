// Điểm khởi động: nạp tiến độ, nối điều hướng, đăng ký service worker (PWA).
import { store } from "./engine/game.js";
import { loadSave, flush } from "./engine/storage.js";
import { analyze } from "./engine/analyze.js";
import { scoreSentence } from "./engine/scoring.js";
import { azure } from "./ui/azure-client.js";
import { synth } from "./ui/audio.js";
import { $, toast, applyLook, installKeys } from "./ui/dom.js";
import { home, startDiag, profile, research, settings } from "./ui/screens.js";
import { setupInstall, setupUpdates } from "./ui/install.js";

store.save = await loadSave();
applyLook(store.save.settings);
installKeys();

const routes = { home, diag: startDiag, prof: () => profile(), res: research, set: () => settings() };
document.querySelectorAll("nav button").forEach((b) => (b.onclick = () => routes[b.dataset.go]()));
$("#logo").onclick = home;
// Ghi ngay khi rời trang hoặc chuyển ứng dụng (điện thoại hay đóng tab đột ngột)
addEventListener("pagehide", () => flush());
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });

if (synth) synth.getVoices();
home();
azure.autodetect().then((ok) => { if (ok) { toast("Đã bật chấm từng âm bằng Azure"); if (document.querySelector(".world")) home(); } });

setupInstall();
const swReg = setupUpdates();
window.__pq = { analyze, scoreSentence, store, checkUpdate: async () => (await swReg)?.update() }; // để kiểm thử
