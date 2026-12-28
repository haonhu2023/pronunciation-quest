// Thẻ nhắc mở bằng Chrome/Safari khi đang ở trong trình duyệt nhúng của Facebook, Zalo…
import { t } from "../i18n/index.js";
import { inAppName, isAndroid, chromeIntent } from "../engine/inapp.js";
import { esc } from "../engine/util.js";
import { $, toast } from "./dom.js";

const ua = navigator.userAgent, app = inAppName(ua), URL_ = location.origin + location.pathname;
export const inApp = app !== null;
let hidden = false; // chỉ ẩn trong lần mở này
export function inAppHTML() {
  if (!inApp || hidden) return "";
  const android = isAndroid(ua);
  return `<div class="card inapp" id="inapp"><b>🎙️ ${android ? t("Mở bằng Chrome để máy chấm giọng đọc") : t("Mở bằng Safari để máy chấm giọng đọc")}</b>
    <p class="sub">${app ? t("Bạn đang xem trong {a}: micro ở đây thường không chạy, và tiến độ không chuyển sang trình duyệt khác được.", { a: esc(app) }) : t("Bạn đang xem trong một ứng dụng khác: micro ở đây thường không chạy, và tiến độ không chuyển sang trình duyệt khác được.")}</p>
    ${android ? "" : `<p class="sub">${t("Bấm nút ••• hoặc biểu tượng chia sẻ, chọn “Mở bằng trình duyệt”. Không thấy thì chép link rồi dán vào Safari.")}</p>`}
    <div class="row" style="justify-content:flex-start">${android ? `<a class="btn" id="ia-open" href="${esc(chromeIntent(URL_))}">${t("Mở bằng Chrome")}</a>` : ""}
      <button class="ghost" id="ia-copy">🔗 ${t("Chép link")}</button><button class="back" id="ia-x" style="margin:0 0 0 auto">${t("Vẫn dùng ở đây")}</button></div>
    <input id="ia-url" readonly hidden value="${esc(URL_)}" aria-label="${t("Địa chỉ của app")}"></div>`;
}
export function bindInApp() {
  if (!$("#inapp")) return;
  $("#ia-copy").onclick = async () => {
    try { await navigator.clipboard.writeText(URL_); toast(t("Đã chép link. Dán vào Chrome hoặc Safari nhé!")); }
    catch { const i = $("#ia-url"); i.hidden = false; i.focus(); i.select(); } // trình duyệt nhúng chặn chép: hiện địa chỉ để người dùng tự chép
  };
  $("#ia-x").onclick = () => { hidden = true; $("#inapp").remove(); };
}
