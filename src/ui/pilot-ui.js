// Giao diện thí điểm: tham gia bằng mã (không tên), xuất báo cáo ẩn danh, thu bài đọc 10 câu (có đồng ý).
import { esc, dayStr } from "../engine/util.js";
import { store, CAT_NAME } from "../engine/game.js";
import { persist } from "../engine/storage.js";
import { validCode, buildReport, pilotSentences, AUDIO_KIND } from "../engine/pilot.js";
import { makeZip } from "../engine/zip.js";
import { scoreSentence } from "../engine/scoring.js";
import { interpret } from "../engine/azure-interpret.js";
import { azure } from "./azure-client.js";
import { SR, listen, speak } from "./audio.js";
import { canRecord, record, drawWave, release } from "./recorder.js";
import { $, app, nav, toast, downloadBlob } from "./dom.js";
import { t, gloss, LANG } from "../i18n/index.js";

export const APP_VERSION = "3.23.0";
const P = () => store.save.pilot;

export function pilotCardHTML() {
  const p = P();
  if (!p.code) return `<details class="card fold" id="pilot"><summary>🧪 ${t("Tham gia thí điểm")}</summary>
    <p class="sub">${t("Chỉ khi thầy cô mời. Nhập <b>mã người tham gia</b> thầy cô cấp (ví dụ L10A-07), <b>không nhập tên</b>.")}</p>
    <label>${t("Mã người tham gia")}<input id="pcode" autocomplete="off" maxlength="24" placeholder="L10A-07"></label>
    <label class="chk"><input type="checkbox" id="pconsent"> ${t("Tôi đồng ý chia sẻ số liệu luyện tập ẩn danh (không tên, không âm thanh) với thầy cô cho mục đích nghiên cứu.")}</label>
    <div class="row" style="justify-content:flex-start"><button id="pjoin">${t("Tham gia")}</button></div><div class="heard" id="pst" style="text-align:left"></div></details>`;
  return `<div class="card" id="pilot"><h3>🧪 ${t("Thí điểm · mã")} <code>${esc(p.code)}</code></h3>
    <p class="sub">${t("Tham gia từ {d}. Làm bài kiểm tra đầu vào, luyện khoảng 10 phút/ngày, làm lại bài kiểm tra sau 14 và 28 ngày, rồi gửi báo cáo cho thầy cô.", { d: esc(p.joined) })}</p>
    <div class="row" style="justify-content:flex-start"><button id="pexp">⬇️ ${t("Xuất báo cáo thí điểm")}</button>
      ${canRecord() ? `<button class="ghost" id="prec">🎙️ ${t("Thu bài đọc 10 câu")}</button>` : ""}</div>
    <p class="sub">${t("Báo cáo chỉ có mã và số liệu luyện tập. Bài đọc có ghi âm giọng bạn: chỉ thu khi bạn đồng ý, và chỉ rời máy khi bạn tự gửi file.")}</p>
    <div class="row" style="justify-content:flex-start"><button class="back" id="pleave" style="margin:0">${t("Rời thí điểm")}</button></div></div>`;
}
export function bindPilot(rerender) {
  const g = (id, fn) => { const el = $(id); if (el) el.onclick = fn; };
  g("#pjoin", () => {
    const code = $("#pcode").value.trim().toUpperCase();
    if (!validCode(code)) { $("#pst").innerHTML = `<span class="w-bad">${t("Mã gồm 2–24 ký tự: chữ không dấu, số, gạch ngang. Không dùng tên.")}</span>`; return; }
    if (!$("#pconsent").checked) { $("#pst").innerHTML = `<span class="w-bad">${t("Cần đồng ý chia sẻ số liệu ẩn danh để tham gia.")}</span>`; return; }
    store.save.pilot = { code, consent: true, joined: dayStr(Date.now()) };
    persist(store.save); toast(t("Đã tham gia thí điểm với mã {c}", { c: code })); rerender();
  });
  g("#pexp", () => {
    const r = buildReport(store.save, APP_VERSION);
    downloadBlob(new Blob([JSON.stringify(r, null, 1)], { type: "application/json" }), `pq-${LANG === "vi" ? "baocao" : "report"}-${r.code}-${dayStr(Date.now())}.json`);
  });
  g("#prec", () => recordSession(rerender));
  g("#pleave", () => {
    if (!confirm(t("Rời thí điểm? Tiến độ luyện tập vẫn giữ nguyên."))) return;
    store.save.pilot = {}; persist(store.save); rerender();
  });
}

// ---------- Thu bài đọc 10 câu ----------
function recordSession(onExit) {
  nav("set");
  app().innerHTML = `<button class="back" id="bk">← ${t("Cài đặt")}</button><div class="card"><h2>🎙️ ${t("Bài đọc thí điểm")}</h2>
    <p>${t("Bạn sẽ đọc 10 câu. Mỗi câu được <b>ghi âm</b> và máy chấm. Cuối bài, bạn tải về một file .zip để gửi thầy cô; thầy cô (và người nghe khác) sẽ nghe và chấm mức “dễ hiểu” để kiểm tra độ chính xác của máy chấm.")}</p>
    <label class="chk"><input type="checkbox" id="acons"> ${t("Tôi đồng ý ghi âm giọng đọc của mình cho bài đọc này và tự gửi file cho thầy cô.")}</label>
    <div class="row"><button id="astart" disabled>${t("Bắt đầu")}</button></div></div>`;
  $("#bk").onclick = onExit;
  $("#acons").onchange = (e) => { $("#astart").disabled = !e.target.checked; };
  $("#astart").onclick = () => run();

  const items = pilotSentences(), results = [];
  const scorer = azure.enabled() ? "azure" : SR ? "browser" : "none";
  function run(k = 0) {
    if (k >= items.length) return finish();
    const it = items[k], text = it.d[0];
    app().innerHTML = `<button class="back" id="bk">✕ ${t("Dừng")}</button>
      <div class="progress"><i style="width:${(k / items.length) * 100}%"></i></div>
      <p class="sub" style="text-align:center">${t("Câu {i}/{n}", { i: k + 1, n: items.length })} · ${CAT_NAME[it.cat] || t("Tổng hợp")}</p>
      <div class="card" id="card"><div class="sent">${esc(text)}</div><div class="vi">${esc(gloss(it.d[1]))}</div>
        <div class="row"><button class="ghost" id="pl">🔊 ${t("Nghe mẫu")}</button></div>
        <div class="row"><button class="mic" id="rec" aria-label="${t("Đọc và ghi âm (phím Space)")}">🎙️</button></div>
        <div class="heard" id="fb" aria-live="polite">${t("Bấm micro, đọc to câu trên. Tự dừng khi bạn ngừng nói.")}</div></div>`;
    $("#bk").onclick = () => { release(); onExit(); };
    $("#pl").onclick = () => speak(text, 0.9);
    let ctl = null;
    $("#rec").onclick = async () => {
      if (ctl) { ctl.stop = true; return; }
      const card = $("#card");
      ctl = { alive: () => card.isConnected };
      $("#rec").classList.add("rec"); $("#fb").textContent = t("Đang ghi âm…");
      // Ghi âm và chấm chạy song song (trên một số điện thoại, bộ chấm có thể không nhận được âm thanh: khi đó điểm máy để trống)
      const sr = { alive: ctl.alive, stop: false }; // ghi âm xong thì kết thúc luôn lượt nhận dạng, để câu sau không vướng lượt trước
      const scoring = scorer === "azure" ? azure.assess(text, true) : scorer === "browser" ? listen(sr) : Promise.resolve(null);
      let rec;
      try { rec = await record({ maxMs: 9000, ctl }); }
      catch (e) { sr.stop = true; if (!card.isConnected) return; $("#rec").classList.remove("rec"); ctl = null; $("#fb").innerHTML = `<span class="w-bad">${t("Không ghi âm được: hãy cho phép micro.")}</span>`; return; }
      sr.stop = true;
      const r = await Promise.race([scoring, new Promise((res) => setTimeout(() => res(null), 4000))]);
      if (!card.isConnected) return; // đã rời bài đọc
      $("#rec").classList.remove("rec");
      let score = null, heard = "", errs = [];
      if (r && scorer === "browser" && r.alts && r.alts.length) { const s = scoreSentence(text, r.alts); score = s.score; heard = s.heard; errs = s.errs.map((e) => e.key); }
      if (r && scorer === "azure" && r.json) { const a = interpret(r.json, true); if (a) { score = a.score; errs = a.errs.map((e) => e.key); } }
      const ext = /mp4|aac|m4a/.test(rec.blob.type) ? "m4a" : /ogg/.test(rec.blob.type) ? "ogg" : "webm";
      results[k] = { i: k + 1, file: `${String(k + 1).padStart(2, "0")}.${ext}`, text, cat: it.cat, w: it.w, scorer, score, heard, errs, ms: rec.ms,
        blob: rec.blob };
      $("#fb").innerHTML = `<canvas class="wave"></canvas><div>${score == null ? t("Đã ghi âm (máy chưa chấm được câu này)") : t("Máy chấm: <b>{n}/100</b>", { n: score })}</div>
        <div class="row"><button class="ghost" id="again">🔁 ${t("Đọc lại")}</button><button id="nx">${k + 1 < items.length ? t("Câu tiếp →") : t("Hoàn tất")}</button></div>`;
      drawWave($("#fb .wave"), rec.buffer);
      ctl = null;
      $("#again").onclick = () => run(k);
      $("#nx").onclick = () => run(k + 1);
    };
  }
  async function finish() {
    const manifest = { app: "pronunciation-quest", kind: AUDIO_KIND, v: 1, version: APP_VERSION, code: P().code, created: new Date().toISOString(),
      items: results.map(({ blob, ...r }) => r) };
    const files = [{ name: "manifest.json", data: JSON.stringify(manifest, null, 1) }];
    for (const r of results) files.push({ name: r.file, data: new Uint8Array(await r.blob.arrayBuffer()) });
    const zip = new Blob([makeZip(files)], { type: "application/zip" });
    const name = `pq-${LANG === "vi" ? "baidoc" : "reading"}-${P().code}-${dayStr(Date.now())}.zip`;
    store.save.pilot.audio = dayStr(Date.now()); persist(store.save);
    app().innerHTML = `<div class="card" style="text-align:center"><h2>✅ ${t("Xong bài đọc!")}</h2>
      <p>${t("File <b>{f}</b> ({k} KB) chứa 10 bản ghi và điểm máy. Hãy gửi file này cho thầy cô.", { f: esc(name), k: Math.round(zip.size / 1024) })}</p>
      <div class="row"><button id="dl">⬇️ ${t("Tải file .zip")}</button><button class="ghost" id="back">${t("Về Cài đặt")}</button></div></div>`;
    $("#dl").onclick = () => downloadBlob(zip, name);
    $("#back").onclick = onExit;
    release();
  }
}
