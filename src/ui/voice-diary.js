// 🎙️ Nghe mình tiến bộ: đọc cùng một câu lúc mới học và bây giờ, tự nghe thấy khác biệt.
// Chỉ ghi khi người chơi bấm. Hai bản (đầu tiên + mới nhất) nằm trong IndexedDB của máy này, không gửi đi, không vào file sao lưu.
import { store } from "../engine/game.js";
import { kvGet, kvSet, VOICE_KEY } from "../engine/storage.js";
import { activeDays, diaryInvite, diaryPut } from "../engine/habit.js";
import { dayStr } from "../engine/util.js";
import { canRecord, record, release } from "./recorder.js";
import { speak, synth } from "./audio.js";
import { t } from "../i18n/index.js";

export const DIARY_TEXT = "I'd like to share three things about my life and my work.";
const fmt = (d) => { const [y, m, dd] = d.split("-"); return `${+dd}/${+m}/${y}`; };
const isRec = (r) => !!(r && r.d && r.buf && r.buf.byteLength);
export async function loadDiary() {
  const v = (await kvGet(VOICE_KEY)) || {};
  return isRec(v.first) ? { first: v.first, ...(isRec(v.last) ? { last: v.last } : {}) } : {};
}
let audio = null, url = null;
const stopAudio = () => { if (audio) audio.pause(); if (url) URL.revokeObjectURL(url); audio = url = null; };
function playRec(r) {
  stopAudio(); synth && synth.cancel();
  url = URL.createObjectURL(new Blob([r.buf], { type: r.type }));
  const a = (audio = new Audio(url));
  return new Promise((res) => { a.onended = a.onerror = () => res(true); a.onpause = () => a.ended || res(false); a.play().catch(() => res(false)); });
}
// Vẽ thẻ vào el (trong Hồ sơ). Máy không ghi âm được thì ẩn luôn.
export async function renderDiary(el) {
  if (!canRecord()) { el.hidden = true; return; }
  const v = await loadDiary();
  if (!el.isConnected) return;
  const { first, last } = v;
  el.innerHTML = `<h3>🎙️ ${t("Nghe mình tiến bộ")}</h3>
    <p class="sub">${last ? t("Cùng một câu, hai thời điểm. Bạn nghe thấy khác gì không?") : first ? t("Đã giữ bản đầu tiên. Khoảng 2 tuần nữa ghi lại câu này để nghe sự khác biệt.") : t("Đọc câu dưới đây hôm nay, vài tuần sau đọc lại rồi nghe hai bản cạnh nhau. Không chấm điểm, chỉ để bạn tự nghe.")}</p>
    <div class="sent" style="font-size:18px">${DIARY_TEXT}</div>
    ${first ? `<div class="row"><button class="ghost" id="vd1">▶ ${fmt(first.d)}</button>${last ? `<button class="ghost" id="vd2">▶ ${fmt(last.d)}</button><button id="vdb">🔁 ${t("Nghe liền hai bản")}</button>` : ""}</div>` : ""}
    <div class="row"><button class="ghost" id="vds">🔊 ${t("Nghe mẫu")}</button><button class="${first ? "ghost" : ""}" id="vdr">🎙️ ${first ? t("Ghi lại") : t("Ghi giọng hôm nay")}</button></div>
    <div class="heard" id="vdm" aria-live="polite"></div>
    <p class="sub" style="margin:0">🔒 ${t("Bản ghi chỉ nằm trên máy này, không gửi đi đâu và không có trong file sao lưu.")}${first ? ` <button class="link" id="vdx">${t("Xóa bản ghi")}</button>` : ""}</p>`;
  const q = (s) => el.querySelector(s), msg = q("#vdm"), btn = q("#vdr");
  let ctl = null;
  const play = (fn) => () => { if (!ctl) fn(); }; // đang ghi thì không phát, kẻo thu luôn tiếng loa
  if (first) { q("#vd1").onclick = play(() => playRec(first)); q("#vdx").onclick = async () => { if (!confirm(t("Xóa các bản ghi giọng của bạn trên máy này?"))) return; stopAudio(); await kvSet(VOICE_KEY, null); renderDiary(el); }; }
  if (last) { q("#vd2").onclick = play(() => playRec(last)); q("#vdb").onclick = play(async () => { if (await playRec(first)) playRec(last); }); }
  q("#vds").onclick = play(() => { stopAudio(); speak(DIARY_TEXT, 0.85); });
  btn.onclick = async () => {
    if (ctl) { ctl.stop = true; return; }
    const my = (ctl = { alive: () => el.isConnected });
    stopAudio(); synth && synth.cancel();
    btn.textContent = "⏹ " + t("Dừng ghi"); btn.classList.add("recording");
    msg.textContent = t("Đọc theo mẫu… (tự dừng khi bạn ngừng nói)");
    let bad = "";
    try {
      const r = await record({ maxMs: 12000, silenceMs: 1500, ctl: my });
      release();
      if (!el.isConnected) return;
      const rec = { d: dayStr(Date.now()), type: r.blob.type, buf: await r.blob.arrayBuffer() };
      if (!(await kvSet(VOICE_KEY, diaryPut(v, rec)))) bad = t("Không lưu được bản ghi trên trình duyệt này.");
    } catch (e) {
      bad = e && e.name === "NotAllowedError" ? t("Hãy cho phép micro cho trang này để ghi âm.") : t("Không ghi âm được trên thiết bị này.");
    }
    ctl = null;
    if (!el.isConnected) return;
    await renderDiary(el);
    if (bad) { const m = el.querySelector("#vdm"); if (m) { m.className = "heard w-bad"; m.textContent = bad; } }
  };
}
// Lời mời nhỏ dưới màn tổng kết, chỉ hiện đúng lúc (xem engine/habit.js)
export async function inviteDiary(host, open) {
  if (!canRecord()) return;
  const kind = diaryInvite(await loadDiary(), activeDays(store.save));
  if (!kind || !host.isConnected) return;
  const el = document.createElement("div");
  el.className = "card"; el.id = "dinv";
  el.innerHTML = `<div>🎙️ ${kind === "first" ? t("Ghi giọng của bạn hôm nay, vài tuần sau nghe lại sẽ thấy khác.") : t("Đã 2 tuần kể từ lần ghi trước. Ghi lại rồi nghe xem mình khác thế nào!")}</div>
    <div class="row" style="justify-content:flex-start"><button class="ghost" id="dgo">${t("Nghe mình tiến bộ")} ›</button></div>`;
  el.querySelector("#dgo").onclick = open;
  host.after(el);
}
