// 💬 Màn góp ý: 3 câu hỏi, gửi bằng bảng chia sẻ của máy (hoặc chép), không qua máy chủ
import { t, LANG } from "../i18n/index.js";
import { store } from "../engine/game.js";
import { persist } from "../engine/storage.js";
import { activeDays } from "../engine/habit.js";
import { feedbackText, wantFeedback, answersOf, deviceOf, issueUrl } from "../engine/feedback.js";
import { esc } from "../engine/util.js";
import { $, app, nav, toast } from "./dom.js";
import { APP_VERSION } from "./pilot-ui.js";

const asked = () => { store.save.settings.fbAsked = true; persist(store.save); };
export function feedbackScreen(back) {
  nav("set");
  const qs = [t("Điều gì làm bạn mở lại app (hoặc không muốn mở lại)?"), t("Chỗ nào chán, khó hiểu hoặc bị lỗi?"), t("Bạn đã dùng câu nào trong app ngoài đời chưa?")];
  const info = `v${APP_VERSION} · ${LANG} · ${deviceOf(navigator.userAgent)} · ${t("đã luyện {n} ngày, {m} câu", { n: activeDays(store.save), m: answersOf(store.save) })}`;
  app().innerHTML = `<button class="back" id="bk">← ${t("Quay lại")}</button><div class="card"><h2>💬 ${t("Góp ý cho app")}</h2>
    <p class="sub">${t("Chê thẳng giúp mình nhé: vài chữ cũng quý. Trả lời câu nào cũng được.")}</p>
    ${qs.map((q, i) => `<label class="fbq" for="fb${i}">${i + 1}. ${q}</label><textarea id="fb${i}" rows="2" maxlength="1000"></textarea>`).join("")}
    <label class="chk"><input type="checkbox" id="fbi" checked> <span>${t("Kèm thông tin này để dễ tìm lỗi:")}<br><small>${esc(info)}</small></span></label>
    <button class="big" id="fbgo">📤 ${t("Gửi góp ý")}</button>
    <p class="sub">${t("App không tự gửi gì cả. Bấm Gửi để chọn Zalo, Messenger, email… và gửi cho người đã giới thiệu app cho bạn.")}</p>
    <button class="link" id="fbgh">${t("Đăng lên GitHub (ai cũng đọc được, cần tài khoản)")}</button>
    <pre id="fbout" hidden></pre></div>`;
  scrollTo(0, 0);
  $("#bk").onclick = back;
  const text = () => {
    const s = feedbackText(qs.map((q, i) => [q, $(`#fb${i}`).value]), $("#fbi").checked ? info : "");
    if (!s) { toast(t("Bạn viết giúp mình ít nhất một câu nhé!")); $("#fb0").focus(); }
    return s;
  };
  $("#fbgo").onclick = async () => {
    const s = text(); if (!s) return;
    if (navigator.share) {
      try { await navigator.share({ text: s }); asked(); toast(t("Cảm ơn bạn! Góp ý này giúp app tốt lên thật đấy 💚")); return; }
      catch (e) { if (e.name === "AbortError") return; } // người dùng đóng bảng chia sẻ: giữ nguyên chữ đã viết
    }
    const out = $("#fbout"); out.hidden = false; out.textContent = s;
    try { await navigator.clipboard.writeText(s); asked(); toast(t("Đã chép góp ý. Dán vào tin nhắn để gửi nhé!")); }
    catch { toast(t("Không chép được. Bấm giữ vào chữ để chép nhé.")); }
  };
  $("#fbgh").onclick = () => { const s = text(); if (s) { asked(); open(issueUrl(s), "_blank", "noopener"); } };
}
// Lời mời một lần, dưới màn kết quả Luyện 5 phút
export function inviteFeedback(host, back) {
  if (!host.isConnected || !wantFeedback(store.save)) return;
  const el = document.createElement("div");
  el.className = "card"; el.id = "fbinv";
  el.innerHTML = `<div>💬 ${t("Bạn đã luyện {n} ngày rồi! App có chỗ nào cần sửa không?", { n: activeDays(store.save) })}
    <div class="row" style="justify-content:flex-start"><button class="ghost" id="fbopen">${t("Góp ý cho app")} ›</button></div></div>`;
  el.querySelector("#fbopen").onclick = () => feedbackScreen(back);
  host.after(el); asked();
}
