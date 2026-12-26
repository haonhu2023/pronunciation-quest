// Hướng dẫn lần đầu: 3 bước cùng Vẹt Mo, nằm ngay trong thẻ chào ở bản đồ (không che màn hình).
// Nút "Kiểm tra ngay" luôn có, nên người muốn bắt đầu ngay không bị chặn.
import { store, REAL } from "../engine/game.js";
import { persist } from "../engine/storage.js";
import { PERSONAS, DEFAULT_PERSONA } from "../data/humor.js";
import { t, tx, L1, LANG, LANGS, l1FromNav } from "../i18n/index.js";

export const STEPS = tx([
  { title: "Chào bạn, mình là Vẹt Mo! 🦜", body: L1 === "vi" ? "Pronunciation Quest giúp người Việt sửa đúng những lỗi phát âm hay gặp nhất: nuốt âm cuối, đuôi -s/-ed, TH, L–R–N… Mỗi ngày chỉ cần 5–10 phút. Chọn kiểu Mo bạn muốn nói chuyện cùng:"
    : "Pronunciation Quest giúp bạn sửa những lỗi phát âm tiếng Anh làm người nghe khó hiểu nhất: nuốt âm cuối, cụm phụ âm, L–R, nguyên âm dài – ngắn, trọng âm… Mỗi ngày chỉ cần 5–10 phút. Chọn kiểu Mo bạn muốn nói chuyện cùng:" },
  { title: "🎙️ Vì sao cần micro?", body: "Bạn đọc to, máy chấm và gọi tên lỗi, kèm hình khẩu hình để sửa. Tiến độ chỉ lưu trên máy này. Giọng đọc được gửi tới dịch vụ nhận dạng của trình duyệt (hoặc Azure nếu bật) để chấm, game không lưu bản ghi." },
  { title: "🩺 Bắt đầu bằng 5 phút kiểm tra", body: "{n} câu ngắn để Mo biết bạn yếu ở đâu, rồi xếp lộ trình riêng. Cứ làm theo cảm nhận, đừng đoán bừa nhé!" }
]);
export const needsOnboarding = () => !store.save.diag && !(store.save.settings && store.save.settings.onboarded);
export function markOnboarded() {
  store.save.settings.onboarded = true;
  persist(store.save);
}
// Vẽ bước k vào phần tử el; onDiag: bắt đầu kiểm tra; onDone: xem bản đồ
export function renderOnboarding(el, onDiag, onDone, k = 0, onTry = null) {
  const s = STEPS[k], last = k === STEPS.length - 1;
  const mo = (store.save.settings && store.save.settings.mo) || DEFAULT_PERSONA;
  el.innerHTML = `<div class="card hero onboard" aria-live="polite">
    <div class="dots" role="img" aria-label="${t("Bước {k}/{n}", { k: k + 1, n: STEPS.length })}">${STEPS.map((_, i) => `<i class="${i === k ? "on" : ""}"></i>`).join("")}</div>
    <h2>${s.title}</h2><p>${s.body.replace("{n}", REAL.length * 2)}</p>
    ${k === 0 ? `<div class="seg" role="radiogroup" aria-label="${t("Tính cách của Mo")}">${Object.entries(PERSONAS).map(([v, n]) => `<label><input type="radio" name="obmo" value="${v}" ${mo === v ? "checked" : ""}> ${n}</label>`).join("")}</div>
      ${onTry ? `<button class="big" id="ob-try">🎮 ${t("Chơi thử 1 phút")}</button>` : ""}` : ""}
    <div class="row" style="justify-content:flex-start"><button ${k === 0 && onTry ? 'class="ghost" ' : ""}id="go-diag">${t("Kiểm tra ngay")}</button>
      ${last ? `<button class="ghost" id="ob-done">${t("Xem bản đồ trước")}</button>` : `<button class="ghost" id="ob-next">${t("Tiếp ›")}</button>`}
      <button class="back" id="ob-skip" style="margin:0 0 0 auto">${t("Bỏ qua")}</button></div>
    ${k === 0 ? `<div class="seg oblang" role="radiogroup" aria-label="Language">${Object.entries(LANGS).map(([v, n]) => `<label><input type="radio" name="oblang" value="${v}" ${LANG === v ? "checked" : ""}> ${n}</label>`).join("")}</div>` : ""}</div>`;
  el.querySelector("#go-diag").onclick = () => { markOnboarded(); onDiag(); };
  const done = () => { markOnboarded(); onDone(); };
  el.querySelector("#ob-skip").onclick = done;
  if (last) el.querySelector("#ob-done").onclick = done;
  else el.querySelector("#ob-next").onclick = () => renderOnboarding(el, onDiag, onDone, k + 1, onTry);
  el.querySelectorAll("input[name=obmo]").forEach((r) => (r.onchange = () => { store.save.settings.mo = r.value; persist(store.save); }));
  el.querySelectorAll("input[name=oblang]").forEach((r) => (r.onchange = () => {
    const s = store.save.settings; s.lang = r.value;
    if (!s.l1Chosen) s.l1 = r.value === "vi" ? "vi" : ((g) => (g === "vi" ? "intl" : g))(l1FromNav(navigator.language));
    persist(store.save); setTimeout(() => location.reload(), 150);
  }));
  const tr = el.querySelector("#ob-try");
  if (tr) tr.onclick = onTry;
}
