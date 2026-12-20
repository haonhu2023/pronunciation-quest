// Tiện ích DOM dùng chung.
import { store, rankOf } from "../engine/game.js";
import { coinsOf } from "../engine/shop.js";
import { t } from "../i18n/index.js";

export const $ = (s) => document.querySelector(s);
export const app = () => $("#app");
export function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200);
}
export function header() {
  const s = store.save;
  $("#st-streak").textContent = s.streak;
  $("#st-xp").textContent = s.xp;
  $("#st-rank").textContent = rankOf(s.xp);
  // 🪙 Số xu: nút mở cửa hàng (tạo lần đầu)
  let c = $("#st-coins");
  if (!c && $(".stats")) {
    c = document.createElement("button");
    c.id = "st-coins"; c.className = "coinchip"; c.type = "button";
    c.onclick = () => coinHandler();
    $(".stats").insertBefore(c, $("#st-rank"));
  }
  if (c) { c.innerHTML = `🪙 <b>${coinsOf(s)}</b>`; c.title = t("{n} xu · mở cửa hàng", { n: coinsOf(s) }); c.setAttribute("aria-label", c.title); }
}
let coinHandler = () => {};
export const onCoinsClick = (fn) => (coinHandler = fn);
export function nav(active) {
  header();
  document.querySelectorAll("nav button").forEach((b) => b.classList.toggle("on", b.dataset.go === active));
}

// Áp giao diện theo cài đặt: theme "auto" | "light" | "dark", cỡ chữ "normal" | "large"
export function applyLook(settings = {}) {
  const root = document.documentElement, theme = settings.theme || "auto";
  if (theme === "auto") delete root.dataset.theme; else root.dataset.theme = theme;
  if (settings.text === "large") root.dataset.text = "large"; else delete root.dataset.text;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = getComputedStyle(root).getPropertyValue("--card").trim() || "#1e293b";
}

// Phím tắt toàn cục: 1–9 chọn đáp án (hoặc bật/tắt từ ở câu nhấn câu) · Space micro/dừng ghi · Enter tiếp tục · R nghe lại
const visible = (el) => el && !el.disabled && el.offsetParent !== null;
export function handleKey(e) {
  const t = e.target;
  if (e.ctrlKey || e.metaKey || e.altKey || (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return false;
  document.documentElement.classList.add("kb"); // đang dùng bàn phím: hiện gợi ý phím
  const app = document.querySelector("#app");
  const click = (el) => { if (visible(el)) { e.preventDefault(); el.click(); return true; } return false; };
  if (/^[1-9]$/.test(e.key)) {
    const opts = [...app.querySelectorAll(".opt")].filter(visible);
    // Câu "nhấn câu" không có .opt: phím số bật/tắt từ thứ n
    return click((opts.length ? opts : [...app.querySelectorAll(".wtap")].filter(visible))[+e.key - 1]);
  }
  if (e.key === " ") return click(app.querySelector("#recb.recording")) || click(app.querySelector("#mic"));
  if (e.key === "Enter" && (!t || t.tagName !== "BUTTON")) return click(app.querySelector("#nx")) || click(app.querySelector("#ck"));
  if (e.key === "r" || e.key === "R") return click(app.querySelector("#rp")) || click(app.querySelector("#pl"));
  return false;
}
export const installKeys = () => document.addEventListener("keydown", handleKey);
// Đưa tiêu điểm vào thẻ câu hỏi mới (trình đọc màn hình đọc câu mới, bàn phím bắt đầu từ đây)
export function focusCard(el) {
  if (!el) return;
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}
// Tải một Blob về máy với tên file cho trước
export function downloadBlob(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
