// Hướng dẫn lần đầu: 3 bước cùng Vẹt Mo, nằm ngay trong thẻ chào ở bản đồ (không che màn hình).
// Nút "Kiểm tra ngay" luôn có, nên người muốn bắt đầu ngay không bị chặn.
import { store } from "../engine/game.js";
import { persist } from "../engine/storage.js";
import { PERSONAS, DEFAULT_PERSONA } from "../data/humor.js";

export const STEPS = [
  { title: "Chào bạn, mình là Vẹt Mo! 🦜", body: "Pronunciation Quest giúp người Việt sửa đúng những lỗi phát âm hay gặp nhất: nuốt âm cuối, đuôi -s/-ed, TH, L–R–N… Mỗi ngày chỉ cần 5–10 phút. Chọn kiểu Mo bạn muốn nói chuyện cùng:" },
  { title: "🎙️ Vì sao cần micro?", body: "Bạn đọc to, máy chấm và gọi tên lỗi, kèm hình khẩu hình để sửa. Tiến độ chỉ lưu trên máy này. Giọng đọc được gửi tới dịch vụ nhận dạng của trình duyệt (hoặc Azure nếu bật) để chấm, game không lưu bản ghi." },
  { title: "🩺 Bắt đầu bằng 4 phút kiểm tra", body: "16 câu ngắn để Mo biết bạn yếu ở đâu, rồi xếp lộ trình riêng. Cứ làm theo cảm nhận, đừng đoán bừa nhé!" }
];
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
    <div class="dots" role="img" aria-label="Bước ${k + 1}/${STEPS.length}">${STEPS.map((_, i) => `<i class="${i === k ? "on" : ""}"></i>`).join("")}</div>
    <h2>${s.title}</h2><p>${s.body}</p>
    ${k === 0 ? `<div class="seg" role="radiogroup" aria-label="Tính cách của Mo">${Object.entries(PERSONAS).map(([v, t]) => `<label><input type="radio" name="obmo" value="${v}" ${mo === v ? "checked" : ""}> ${t}</label>`).join("")}</div>
      ${onTry ? `<div class="row" style="justify-content:flex-start"><button class="ghost" id="ob-try">🎮 Chơi thử 1 phút</button></div>` : ""}` : ""}
    <div class="row" style="justify-content:flex-start"><button id="go-diag">Kiểm tra ngay</button>
      ${last ? `<button class="ghost" id="ob-done">Xem bản đồ trước</button>` : `<button class="ghost" id="ob-next">Tiếp ›</button>`}
      <button class="back" id="ob-skip" style="margin:0 0 0 auto">Bỏ qua</button></div></div>`;
  el.querySelector("#go-diag").onclick = () => { markOnboarded(); onDiag(); };
  const done = () => { markOnboarded(); onDone(); };
  el.querySelector("#ob-skip").onclick = done;
  if (last) el.querySelector("#ob-done").onclick = done;
  else el.querySelector("#ob-next").onclick = () => renderOnboarding(el, onDiag, onDone, k + 1, onTry);
  el.querySelectorAll("input[name=obmo]").forEach((r) => (r.onchange = () => { store.save.settings.mo = r.value; persist(store.save); }));
  const t = el.querySelector("#ob-try");
  if (t) t.onclick = onTry;
}
