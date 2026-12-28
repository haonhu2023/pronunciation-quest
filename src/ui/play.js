// Trình chơi chung và cách hiển thị từng loại câu hỏi.
import { esc, shuffle, norm } from "../engine/util.js";
import { analyze } from "../engine/analyze.js";
import { scoreWord, scoreSentence, scorePair, scoreStress } from "../engine/scoring.js";
import { interpret } from "../engine/azure-interpret.js";
import { CAT_NAME, logErr, logErrs, logPhonemes, store } from "../engine/game.js";
import { review, PASS, itemKey } from "../engine/srs.js";
import { topicName } from "../engine/topics.js";
import { track } from "./rewards.js";
import { pickScorer, azureUsed, countAzure } from "../engine/scorer.js";
import { local } from "./local-model.js";
import { setting } from "../engine/events.js";
import { persist } from "../engine/storage.js";
import { dayStr } from "../engine/util.js";
import { feedback, moHTML, moLine } from "./fx.js";
import { azure } from "./azure-client.js";
import { speak, speakVaried, listen, synth, SR, canSpeak } from "./audio.js";
import { $, app, toast, focusCard } from "./dom.js";
import { canRecord, record, release, drawWave } from "./recorder.js";
import { phonesFromError } from "../engine/err-phone.js";
import { ACCIDENTS } from "../data/worlds.js";
import { compareHTML, resolvePhone, mouthSVG } from "./mouth.js";
import { fixFor, wordIpa } from "../engine/fix.js";
import { usageDiff, usageBuilds, usageTiles } from "../engine/usage.js";
import { t, gloss } from "../i18n/index.js";

// Ghi nhận một câu trả lời ở bất kỳ chế độ nào: lịch ôn tập, nhiệm vụ/huy hiệu, thời gian luyện.
// ms: thời gian làm câu đó.
export function recordAnswer(item, score, ms) {
  review(store.save, item, score);
  track("answer", { cat: item.cat, score, type: item.type, w: item.w });
  track("time", { secs: Math.round(ms / 1000) });
}
// mode: "stage" | "diag" | "review" | "boss" | "drill" (bộ chấm kết hợp dùng để quyết định có dùng
// Azure không; "drill" còn làm Mo nhắc đích danh từ vừa đọc sai, xem fx.js moLine())
export let currentMode = "stage";
export const setMode = (m) => { currentMode = m; };
// Buổi luyện tập (không phải màn tính sao): câu chưa đạt được hỏi lại một lần ở cuối buổi, tối đa RETRY_MAX câu.
// Điểm của buổi vẫn là điểm lần đầu; lịch ôn vẫn hẹn ngày mai.
const RETRY_MODES = new Set(["quick", "review", "drill", "topic", "usage"]), RETRY_MAX = 3;
const RECAP_MODES = new Set([...RETRY_MODES, "stage", "level"]), RECAP_MAX = 6;
// adapt(idx, scores, items): tùy chọn, được gọi sau mỗi câu và có thể thay phần đuôi `items` tại chỗ (độ khó thích ứng)
export function play({ items, onExit, onFinish, mode = "stage", adapt }) {
  const scores = [], fixed = new Set();
  let idx = 0, shownAt = 0, redo = null; // redo: danh sách câu đang làm lại (null = vòng chính)
  currentMode = mode;
  const finish = () => {
    onFinish(scores, items);
    if (RECAP_MODES.has(mode)) recap(items, scores, fixed);
  };
  const next = (score) => {
    const item = redo ? redo[idx] : items[idx];
    // Mọi câu trả lời đều được ghi nhận và lưu ngay, để không mất nếu người chơi thoát giữa chừng
    recordAnswer(item, score, performance.now() - shownAt);
    if (redo) { if (score >= PASS) fixed.add(itemKey(item)); }
    else {
      scores.push(score);
      if (adapt && idx + 1 < items.length) adapt(idx, scores, items);
    }
    idx++;
    if (idx < (redo || items).length) return show();
    if (!redo && RETRY_MODES.has(mode)) {
      const miss = items.filter((_, k) => scores[k] < PASS).slice(0, RETRY_MAX);
      if (miss.length) { redo = miss; idx = 0; return show(); }
    }
    finish();
  };
  function show() {
    const list = redo || items, item = list[idx], n = { i: idx + 1, n: list.length };
    shownAt = performance.now();
    app().innerHTML = `<button class="back" id="bk">✕ ${redo ? t("Bỏ qua") : t("Thoát")}</button>
      <div class="progress"><i style="width:${(idx / list.length) * 100}%"></i></div>
      <p class="sub" style="text-align:center">${redo ? `🔁 ${t("Làm lại câu sai {i}/{n}", n)}` : t("Câu {i}/{n}", n)} · ${item.cat === "topic" ? `💬 ${topicName(item.w)}` : item.cat === "usage" ? `🛠️ ${t("Sửa câu sai")}` : CAT_NAME[item.cat] || t("Tổng hợp")}</p>
      <p class="keys">${t("⌨️ 1/2/3 chọn · R nghe lại · Space micro · Enter tiếp tục")}</p>
      <div class="card" id="card"></div>`;
    $("#bk").onclick = redo ? finish : onExit; // buổi luyện đã xong: bỏ vòng làm lại vẫn được tính đủ thưởng
    if (window.__pq) window.__pq.lastItem = item; // móc cho kiểm thử
    RENDER[item.type](item, $("#card"), next);
    focusCard($("#card"));
  }
  show();
}
// Chữ và phiên âm của một câu hỏi, để nghe lại ở màn kết quả
const recapText = ({ type, d }) =>
  type === "listen" || type === "pairsay" ? { text: `${d[0]}, ${d[1]}`, ipa: `${d[2]} ≠ ${d[3]}` }
  : type === "accident" ? { text: d.say, ipa: "" }
  : { text: d[0], ipa: type === "word" ? d[1] : "" };
// Thêm dưới màn kết quả: những câu chưa đạt, bấm để nghe lại mẫu
function recap(items, scores, fixed) {
  const miss = [...new Map(items.filter((_, k) => scores[k] < PASS).map((it) => [itemKey(it), it]))].slice(0, RECAP_MAX);
  if (!miss.length) return;
  const el = document.createElement("div");
  el.className = "card recap";
  el.innerHTML = `<h3>👂 ${t("Nghe lại câu chưa đạt")}</h3>${miss.map(([k, it]) => {
    const { text, ipa } = recapText(it);
    return `<button class="rcp" data-say="${esc(text)}"><span>🔊 <b>${esc(text)}</b> <small>${esc(ipa)}</small></span>${fixed.has(k) ? `<small class="w-ok">✓ ${t("đã sửa được")}</small>` : ""}</button>`;
  }).join("")}`;
  el.querySelectorAll(".rcp").forEach((b) => (b.onclick = () => speak(b.dataset.say, 0.7)));
  app().appendChild(el);
}
const nextBtn = (done, score, label = t("Tiếp tục →")) => {
  const b = document.createElement("div"); b.className = "row";
  b.innerHTML = `<button id="nx">${label}</button>`;
  b.querySelector("#nx").onclick = () => done(score);
  return b;
};
// Tự phát mẫu sau khi thẻ hiện ra; người chơi đã rời màn (hoặc sang câu khác) thì thôi
const autoplay = (card, say) => setTimeout(() => { if (card.isConnected && !micBusy(card)) say(); }, 300);
// Micro đang mở (chấm hoặc ghi âm): không phát mẫu, nếu không máy sẽ nghe và chấm luôn giọng mẫu; cũng không mở micro lần hai
const micBusy = (card) => !!card.querySelector(".mic.rec, .recording");
export const RENDER = {
  listen(item, card, done) {
    const [a, b, ia, ib] = item.d;
    const target = Math.random() < 0.5 ? a : b;
    if (window.__pq) window.__pq.lastTarget = target; // móc cho kiểm thử tự động (không nghe được âm thanh)
    const opts = shuffle([[a, ia], [b, ib]]);
    card.innerHTML = `<p class="sub" style="text-align:center">${t("Bạn nghe thấy từ nào?")}</p>
      <div class="row"><button class="ghost" id="rp">🔊 ${t("Nghe lại")}</button><button class="ghost" id="sl">🐢 ${t("Chậm")}</button></div><div class="voice" id="vlab"></div>
      <div class="row">${opts.map((o) => `<button class="opt" data-w="${o[0]}">${o[0]}</button>`).join("")}</div><div class="heard" id="fb" aria-live="polite"></div>`;
    card.querySelector("#rp").onclick = () => speakVaried(target, { labelEl: card.querySelector("#vlab") });
    card.querySelector("#sl").onclick = () => speakVaried(target, { slow: true, labelEl: card.querySelector("#vlab") });
    autoplay(card, () => speakVaried(target, { labelEl: card.querySelector("#vlab") }));
    card.querySelectorAll(".opt").forEach((btn) => (btn.onclick = () => {
      const ok = btn.dataset.w === target;
      feedback(ok);
      card.querySelectorAll(".opt").forEach((x) => { x.disabled = true; if (x.dataset.w === target) x.classList.add("ok"); });
      const fb = card.querySelector("#fb");
      fb.innerHTML = `<div class="score ${ok ? "good" : "low"}">${ok ? t("✅ Chính xác!") : t("❌ Đáp án: {a}", { a: target })}</div>
        <div class="ipa">${opts.map((o) => `${o[0]} ${o[1]}`).join("  ≠  ")}</div>`;
      fb.appendChild(nextBtn(done, ok ? 100 : 0));
    }));
  },
  sort(item, card, done) {
    const [word, ans, kind] = item.d;
    const opts = kind === "ed" ? ["/t/", "/d/", "/ɪd/"] : ["/s/", "/z/", "/ɪz/"];
    card.innerHTML = `<div class="bigword">${esc(word)}</div>
      <p class="sub" style="text-align:center">${t("Đuôi <b>-{k}</b> trong từ này đọc là?", { k: kind === "ed" ? "ed" : "s" })}</p>
      <div class="row"><button class="ghost" id="rp">🔊 ${t("Nghe")}</button></div><div class="voice" id="vlab"></div>
      <div class="row">${opts.map((o) => `<button class="opt" data-o="${o}">${o}</button>`).join("")}</div><div class="heard" id="fb" aria-live="polite"></div>`;
    card.querySelector("#rp").onclick = () => speakVaried(word, { labelEl: card.querySelector("#vlab") });
    card.querySelectorAll(".opt").forEach((btn) => (btn.onclick = () => {
      const ok = btn.dataset.o === ans;
      feedback(ok);
      card.querySelectorAll(".opt").forEach((x) => { x.disabled = true; if (x.dataset.o === ans) x.classList.add("ok"); });
      if (!ok && btn.dataset.o === "/ɪd/") logErr({ key: "-ed đọc thành /ɪd/", word });
      const rule = kind === "ed" ? t("/ɪd/ chỉ sau t, d · /t/ sau p, k, f, s, sh, ch · /d/ với các âm còn lại")
        : t("/ɪz/ sau s, z, sh, ch, j · /s/ sau p, t, k, f · /z/ với các âm còn lại");
      const fb = card.querySelector("#fb");
      fb.innerHTML = `<div class="score ${ok ? "good" : "low"}">${ok ? t("✅ Đúng!") : t("❌ Đáp án: {a}", { a: ans })}</div><div>${rule}</div>`;
      fb.appendChild(nextBtn(done, ok ? 100 : 0));
      speakVaried(word, { labelEl: card.querySelector("#vlab") });
    }));
  },
  stress(item, card, done) {
    const [word, syl, idx, vi] = item.d;
    const parts = syl.split("|");
    card.innerHTML = `<div class="bigword">${esc(word)}</div><div class="vi">${esc(gloss(vi))}</div>
      <p class="sub" style="text-align:center">${t("Nghe và chọn âm tiết được NHẤN MẠNH")}</p>
      <div class="row"><button class="ghost" id="rp">🔊 ${t("Nghe")}</button><button class="ghost" id="sl">🐢 ${t("Chậm")}</button></div><div class="voice" id="vlab"></div>
      <div class="row">${parts.map((p, k) => `<button class="opt" data-k="${k}">${esc(p)}</button>`).join("")}</div><div class="heard" id="fb" aria-live="polite"></div>`;
    card.querySelector("#rp").onclick = () => speakVaried(word, { labelEl: card.querySelector("#vlab") });
    card.querySelector("#sl").onclick = () => speakVaried(word, { slow: true, labelEl: card.querySelector("#vlab") });
    autoplay(card, () => speakVaried(word, { labelEl: card.querySelector("#vlab") }));
    card.querySelectorAll(".opt").forEach((btn) => (btn.onclick = () => {
      const ok = +btn.dataset.k === idx;
      feedback(ok);
      card.querySelectorAll(".opt").forEach((x) => { x.disabled = true; if (+x.dataset.k === idx) x.classList.add("ok"); });
      if (!ok) logErr({ key: "Sai trọng âm", word });
      const shown = parts.map((p, k) => (k === idx ? p.toUpperCase() : p)).join("·");
      const fb = card.querySelector("#fb");
      fb.innerHTML = `<div class="score ${ok ? "good" : "low"}">${ok ? t("✅ Đúng!") : t("❌ Chưa đúng")}</div><div class="ipa">${esc(shown)}</div>`;
      fb.appendChild(nextBtn(done, ok ? 100 : 0));
    }));
  },
  // 🥁 Nhấn câu: chạm các từ mang nghĩa được NHẤN (từ chức năng đọc nhẹ). Chấm theo quy tắc, không chấm giọng đọc
  sstress(item, card, done) {
    const [sentence, strong, vi] = item.d, words = sentence.split(" "), picked = new Set();
    card.innerHTML = `<p class="sub" style="text-align:center">${t("Nghe câu, chạm các từ mang nghĩa được nhấn mạnh")}</p>
      <div class="wtaps" id="wt" role="group">${words.map((w, i) => `<button class="wtap" data-i="${i}" aria-pressed="false">${esc(w)}</button>`).join("")}</div>
      <div class="vi">${esc(gloss(vi))}</div>
      <div class="row"><button class="ghost" id="rp">🔊 ${t("Nghe")}</button><button class="ghost" id="sl">🐢 ${t("Chậm")}</button><button id="ck">${t("Kiểm tra")}</button></div><div class="voice" id="vlab"></div>
      <div class="heard" id="fb" aria-live="polite"></div>`;
    card.querySelector("#rp").onclick = () => speakVaried(sentence, { labelEl: card.querySelector("#vlab") });
    card.querySelector("#sl").onclick = () => speakVaried(sentence, { slow: true, labelEl: card.querySelector("#vlab") });
    autoplay(card, () => speakVaried(sentence, { labelEl: card.querySelector("#vlab") }));
    const taps = [...card.querySelectorAll(".wtap")];
    taps.forEach((b) => (b.onclick = () => {
      const i = +b.dataset.i, on = !picked.has(i);
      on ? picked.add(i) : picked.delete(i);
      b.setAttribute("aria-pressed", String(on)); b.classList.toggle("on", on);
    }));
    card.querySelector("#ck").onclick = (ev) => {
      ev.currentTarget.disabled = true;
      const r = scoreStress(strong, [...picked], words.length);
      feedback(r.score >= 75);
      taps.forEach((b) => {
        const i = +b.dataset.i; b.disabled = true;
        b.classList.toggle("ok", strong.includes(i) && picked.has(i));
        b.classList.toggle("bad", r.wrong.includes(i));
        b.classList.toggle("miss", r.missed.includes(i));
      });
      if (r.err) logErr({ key: r.err.key, word: words[r.err.index] });
      const shown = words.map((w, i) => (strong.includes(i) ? w.toUpperCase() : w)).join(" ");
      const fb = card.querySelector("#fb");
      fb.innerHTML = `<div class="score ${r.score >= 75 ? "good" : r.score >= 55 ? "mid" : "low"}">${r.score}/100</div>
        ${moHTML(moLine(r.score, { errKey: r.err && r.err.key, word: r.err && words[r.err.index], mode: currentMode }))}
        <div class="ipa">${esc(shown)}</div>
        <div class="diag">${t("Từ mang nghĩa (danh từ, động từ, tính từ, phủ định) được nhấn; từ nhỏ như the, a, to, can, was đọc lướt.")}</div>`;
      fb.appendChild(nextBtn(done, r.score));
    };
  },
  // 🚑 Tai nạn phát âm: nghe một người nói câu bạn muốn nói (có khi đúng, có khi "tai nạn"), đoán người bản xứ hiểu gì
  accident(item, card, done) {
    const a = item.d, wrong = Math.random() < 0.5, spoken = wrong ? a.wrong : a.say;
    if (window.__pq) { window.__pq.lastItem = item; window.__pq.lastTarget = wrong ? "bad" : "ok"; } // móc cho kiểm thử
    const opts = shuffle([["ok", t(a.okVi)], ["bad", t(a.badVi)]]);
    card.innerHTML = `<div class="acc"><div class="sub">🚑 ${t("Tai nạn phát âm · Bạn muốn nói:")}</div>
      <div class="sent">${esc(a.say)}</div><div class="vi">${esc(t(a.okVi))}</div>
      <p class="sub" style="text-align:center">${t("🎧 Nghe người này nói. Người bản xứ sẽ hiểu là…")}</p>
      <div class="row"><button class="ghost" id="rp">🔊 ${t("Nghe lại")}</button><button class="ghost" id="sl">🐢 ${t("Chậm")}</button></div><div class="voice" id="vlab"></div>
      <div class="col">${opts.map(([k, t]) => `<button class="opt wide" data-k="${k}">${esc(t)}</button>`).join("")}</div>
      <div class="heard" id="fb" aria-live="polite"></div></div>`;
    const say = (slow) => speakVaried(spoken, { slow, labelEl: card.querySelector("#vlab") });
    card.querySelector("#rp").onclick = () => say(false);
    card.querySelector("#sl").onclick = () => say(true);
    autoplay(card, () => say(false));
    const fb = card.querySelector("#fb");
    bindMouth(fb);
    card.querySelectorAll(".opt").forEach((btn) => (btn.onclick = () => {
      const ok = (btn.dataset.k === "bad") === wrong;
      feedback(ok);
      card.querySelectorAll(".opt").forEach((x) => { x.disabled = true; if ((x.dataset.k === "bad") === wrong) x.classList.add("ok"); });
      const e = analyze(a.pair[0], a.pair[1]);
      fb.innerHTML = `<div class="score ${ok ? "good" : "low"}">${ok ? t("✅ Tai thính đó!") : t("❌ Nghe lại nhé!")}</div>
        <div class="acccard ${wrong ? "crash" : "safe"}"><div class="accemo">${wrong ? a.emoji : "✅"}</div>
          <div>${wrong ? `${t("Người này nói <b>“{s}”</b>", { s: esc(a.wrong) })}<br>→ ${esc(t(a.badVi))}` : `${t("Người này nói chuẩn <b>“{s}”</b>", { s: esc(a.say) })}<br>→ ${esc(t(a.okVi))}`}</div></div>
        <div class="ipa">${esc(a.pair[0])} ${esc(a.ipa[0])} ≠ ${esc(a.pair[1])} ${esc(a.ipa[1])}</div>
        ${e ? errHtml(e, a.ipa[0]) : ""}${moHTML(moLine(ok ? 95 : 40, { errKey: wrong ? e && e.key : null }))}`;
      fb.appendChild(nextBtn(done, ok ? 100 : 0));
      track("accident", { id: a.id });
    }));
  },
  // 🛠️ Sửa câu sai: lần đầu chọn câu đúng, đã đúng rồi thì lần sau tự ghép câu; xem lý do, rồi đọc to. Điểm là điểm chọn/ghép (biết dùng đúng); đọc to để nhớ, lỗi phát âm vẫn được ghi.
  usage(item, card, done) {
    const [good, bad, vi, why] = item.d, [pre, g, b, post] = usageDiff(good, bad), mean = gloss(vi);
    const mark = (x, cls) => [esc(pre), x && `<span class="${cls}">${esc(x)}</span>`, esc(post)].filter(Boolean).join(" ");
    const build = usageBuilds(store.save, item);
    card.innerHTML = `${mean ? `<div class="sub" style="text-align:center">${t("Bạn muốn nói:")}</div><div class="want">${esc(mean)}</div>` : ""}
      <div id="ask"><p class="sub" style="text-align:center">${build ? t("Lần này tự ghép câu nhé. Có thể có từ thừa!") : t("Câu nào đúng?")}</p>
      ${build ? `<div class="wtaps line" id="ln" role="group" aria-label="${t("Câu của bạn")}"></div><div class="wtaps" id="bank" role="group" aria-label="${t("Các từ để chọn")}">${usageTiles(good, bad).map((w) => `<button class="wtap">${esc(w)}</button>`).join("")}</div>
        <div class="row"><button id="ck" disabled>${t("Kiểm tra")}</button></div>`
      : `<div class="col">${shuffle([["ok", good], ["bad", bad]]).map(([k, s]) => `<button class="opt wide" data-k="${k}">${esc(s)}</button>`).join("")}</div>`}</div>
      <div class="heard" id="fb" aria-live="polite"></div>`;
    // said: câu người chơi tự ghép (chỉ khi ghép sai), để thấy đúng chỗ mình sai
    const result = (ok, said) => {
      const score = ok ? 100 : 0, fb = card.querySelector("#fb");
      feedback(ok);
      card.querySelector("#ask").hidden = true; // thẻ kết quả đã có đủ câu
      fb.innerHTML = `<div class="score ${ok ? "good" : "low"}">${ok ? t("✅ Đúng!") : t("❌ Chưa đúng")}</div>
        <div class="use"><div>✅ ${mark(g, "w-ok")}</div><div class="no">❌ <s>${said ? esc(said) : mark(b, "w-bad")}</s></div><p>💡 ${esc(t(why))}</p></div>
        <div class="row"><button id="say">🎙️ ${t("Đọc to câu đúng")}</button><button class="ghost" id="nx">${t("Tiếp tục →")}</button></div>`;
      fb.querySelector("#nx").onclick = () => done(score);
      fb.querySelector("#say").onclick = () => { RENDER.sent({ type: "sent", d: [good, vi], cat: item.cat, w: item.w }, card, () => done(score)); focusCard(card); };
      speak(good, 0.9);
    };
    card.querySelectorAll(".opt").forEach((btn) => (btn.onclick = () => result(btn.dataset.k === "ok")));
    if (!build) return;
    const ln = card.querySelector("#ln"), bank = card.querySelector("#bank"), ck = card.querySelector("#ck");
    // Chạm từ để đưa lên câu, chạm lại để trả xuống
    card.querySelectorAll(".wtap").forEach((w) => (w.onclick = () => { (w.parentElement === bank ? ln : bank).appendChild(w); w.focus({ preventScroll: true }); ck.disabled = !ln.children.length; }));
    ck.onclick = () => { const said = [...ln.children].map((w) => w.textContent).join(" "), ok = said === good; result(ok, ok ? "" : said); };
  },
  word(item, card, done) { speakItem(item, card, done, false); },
  // 🎯 Nói cho máy phân biệt: đọc liền cả hai từ của một cặp, máy phải nghe ra đúng từng từ
  pairsay(item, card, done) {
    const [a, b, ia, ib] = item.d;
    let tries = 0, best = 0, deaf = 0, fix = null; // fix: cách tự kiểm của lỗi vừa mắc, giữ trên màn hình trong lần đọc lại
    card.innerHTML = `<div class="sub" style="text-align:center">🎯 ${t("Nói cho máy phân biệt: đọc lần lượt cả hai từ")}</div>
      <div class="bigword pairw"><span>${esc(a)}</span> <span class="vs" aria-hidden="true"></span> <span>${esc(b)}</span></div>
      <div class="ipa">${esc(ia)} · ${esc(ib)}</div>
      <div class="row"><button class="ghost" id="pl">🔊 ${t("Nghe mẫu")}</button><button class="ghost" id="sl">🐢 ${t("Nghe chậm")}</button></div>
      <div class="row">${canSpeak() && SR ? `<button class="mic" id="mic" aria-label="${t("Bấm để đọc (phím Space)")}">🎙️</button>` : selfRow()}</div>
      <div class="heard" id="fb" aria-live="polite">${SR ? t("Bấm micro rồi đọc: “{a} … {b}”", { a: esc(a), b: esc(b) }) : t("Ghi âm, nghe lại so với mẫu rồi tự đánh giá")}</div>
      <div class="shadow" id="shadow" ${SR ? "hidden" : ""}></div>`;
    const fb = card.querySelector("#fb"), shadow = card.querySelector("#shadow");
    const text = `${a}, ${b}`;
    shadowUI(shadow, text, true);
    bindMouth(fb);
    card.querySelector("#pl").onclick = () => micBusy(card) || speak(text, 0.8);
    card.querySelector("#sl").onclick = () => micBusy(card) || speak(text, 0.5);
    autoplay(card, () => speak(text, 0.8));
    const result = (score, html, err, ipa) => {
      const errKey = err && err.key, word = err && err.word && err.word.split(", ")[0];
      fix = score < 75 ? fixFor(err, ipa || wordIpa(word)) : null;
      best = Math.max(best, score);
      const last = score >= 75 || tries >= 2;
      feedback(score >= 75);
      fb.innerHTML = `<div class="score ${score >= 75 ? "good" : score >= 55 ? "mid" : "low"}">${score}/100</div>${moHTML(moLine(score, { errKey, word, mode: currentMode }))}${html}${fixHTML(fix, word)}
        <div class="row">${last ? "" : `<button id="rt">🔁 ${t("Thử lại")}</button>`}<button ${last ? "" : 'class="ghost" '}id="nx">${last ? t("Tiếp tục →") : t("Bỏ qua")}</button></div>`;
      if (!last) fb.querySelector("#rt").onclick = () => mic.onclick(); // một chạm là đọc lại luôn
      fb.querySelector("#nx").onclick = () => { release(); done(best); };
      shadow.hidden = false;
    };
    const bindSelf = (root) => root.querySelectorAll("[data-self]").forEach((x) => (x.onclick = () => { tries = 2; result(+x.dataset.self, ""); }));
    bindSelf(card);
    const mic = card.querySelector("#mic");
    if (!mic) return;
    let ctl = null;
    mic.onclick = async () => {
      if (mic.classList.contains("rec")) { ctl.stop = true; return; } // bấm lần nữa: chốt câu vừa đọc
      if (micBusy(card)) return;
      ctl = { alive: () => card.isConnected };
      synth && synth.cancel();
      mic.classList.add("rec"); fb.innerHTML = t("Đang nghe...") + cueHTML(fix);
      const r = await listen(ctl);
      if (!card.isConnected) return; // đã rời màn: bỏ kết quả
      mic.classList.remove("rec");
      if (srFailed(r, fb, bindSelf)) return;
      if (!r.alts || !r.alts.length) { notHeard(++deaf, fb, bindSelf); return; }
      tries++;
      const s = scorePair(a, b, r.alts);
      logErr(s.err);
      const half = (w, h) => `<span class="${h.score >= 75 ? "w-ok" : "w-bad"}">${esc(w)} → “${esc(h.heard || "…")}”</span>`;
      result(s.score, `<div class="pairres">${half(a, s.A)}<br>${half(b, s.B)}</div>
        ${s.swap ? `<div class="diag">${t("Máy nghe hai từ thành một: người nghe sẽ không biết bạn muốn nói từ nào.")}</div>` : ""}
        ${s.err ? errHtml(s.err, s.err.word === a ? ia : ib) : ""}${accidentBubble([s.A.heard || ""], a) || accidentBubble([s.B.heard || ""], b)}`, s.err, s.err && (s.err.word === a ? ia : ib));
    };
  },
  sent(item, card, done) { speakItem(item, card, done, true); }
};
const scCls = (v) => (v >= 80 ? "good" : v >= 60 ? "mid" : "low");
function phChips(w) {
  if (!w) return "";
  if (w.type === "Omission") return `<div class="diag">${t("“{w}”: bị bỏ sót", { w: esc(w.w) })}</div>`;
  return `<div class="phs"><b>${esc(w.w)}</b> ${w.phs.map((x) => `<span class="ph ${scCls(x.acc)}" title="${x.acc}/100">/${esc(x.p)}/<small>${x.acc}${x.got && x.acc < 60 ? ` → /${esc(x.got)}/` : ""}</small></span>`).join("")}</div>`;
}
// Khi đọc mà máy nghe ra đúng "từ tai nạn" của một mục ACCIDENTS (ví dụ rice → lice): hiện bong bóng 🚑
function accidentBubble(alts, text) {
  const words = (x) => new Set(norm(x).split(" ").filter(Boolean));
  const target = words(text), heard = words(alts[0] || "");
  const a = ACCIDENTS.find((x) => target.has(x.pair[0]) && !heard.has(x.pair[0]) && heard.has(x.pair[1]));
  if (!a) return "";
  track("accident", { id: a.id });
  const exact = text.trim().toLowerCase() === a.say.toLowerCase();
  return `<div class="acccard crash"><div class="accemo">${a.emoji}</div><div><b>🚑 ${t("Tai nạn phát âm!")}</b> ${t("Máy nghe “{a}” thành <b>“{b}”</b>", { a: esc(a.pair[0]), b: esc(a.pair[1]) })}${exact ? `<br>→ ${esc(t(a.badVi))}` : ""}</div></div>`;
}
// Một dòng lỗi, kèm nút xem khẩu hình nếu lỗi gắn với một âm cụ thể
function errHtml(e, ipa = "") {
  const ph = phonesFromError(e.key, ipa || wordIpa((e.word || "").split(", ")[0]), e.lost);
  const btn = ph && resolvePhone(ph.target)
    ? ` <button class="mbtn" data-t="${esc(ph.target)}" data-p="${esc(ph.produced || "")}">👄 ${t("Xem khẩu hình")}</button><div class="mbox" hidden></div>` : "";
  return `<div class="diag">🩺 ${e.word ? `<b>${esc(e.word)}</b>: ` : ""}${esc(e.msg)}${btn}</div>`;
}
// 🔧 Sửa ngay: hình miệng của âm đúng, một cách tự kiểm, và nghe chậm RIÊNG từ bị sai (không phải cả câu)
function fixHTML(fix, word) {
  if (!fix) return "";
  const svg = fix.target ? mouthSVG(fix.target, { color: "#4ade80", size: 110 }) : "";
  return `<div class="fix">${svg}<div><b>🔧 ${t("Sửa ngay")}</b><div class="cue">✋ ${fix.check}</div>
    ${word ? `<button class="ghost small fixsay" data-say="${esc(word)}">🐢 ${t("Nghe chậm “{w}”", { w: esc(word) })}</button>` : ""}</div></div>`;
}
const cueHTML = (fix) => (fix ? `<div class="cue">✋ ${fix.check}</div>` : "");
// Bấm "Xem khẩu hình": mở/đóng hình so sánh ngay dưới dòng lỗi
function bindMouth(root) {
  root.addEventListener("click", (ev) => {
    const say = ev.target.closest(".fixsay");
    if (say) { if (!root.parentElement || !micBusy(root.parentElement)) speak(say.dataset.say, 0.55); return; }
    const b = ev.target.closest(".mbtn");
    if (!b) return;
    const box = b.nextElementSibling;
    if (!box.innerHTML) box.innerHTML = compareHTML(b.dataset.t, b.dataset.p || null);
    box.hidden = !box.hidden;
    b.textContent = box.hidden ? "👄 " + t("Xem khẩu hình") : "👄 " + t("Ẩn khẩu hình");
  });
}
function azHtml(a, isSent, which = "azure") {
  const s = a.sub, f = (v) => (v == null ? "–" : Math.round(v));
  // Bộ chấm trên máy chỉ chấm độ chuẩn từng âm (không có trôi chảy, đầy đủ, ngữ điệu)
  const subs = `<div class="subs"><span>${t("Độ chuẩn")} <b>${f(s.acc)}</b></span>${isSent && which === "azure" ? `<span>${t("Trôi chảy")} <b>${f(s.flu)}</b></span><span>${t("Đầy đủ")} <b>${f(s.comp)}</b></span>${s.pros != null ? `<span>${t("Ngữ điệu")} <b>${f(s.pros)}</b></span>` : ""}` : ""}</div>`;
  const words = isSent ? `<div class="sent" style="font-size:20px">${a.words.map((w, k) => `<span class="wd ${w.type === "Omission" ? "low" : scCls(w.acc)}" data-wi="${k}">${esc(w.w)}</span>`).join(" ")}</div>
    <div class="sub" style="font-size:13px">${t("Bấm vào một từ để xem điểm từng âm")}</div>` : "";
  const minPh = (w) => Math.min(w.acc, ...w.phs.map((x) => x.acc));
  const worst = isSent ? a.words.filter((w) => w.type !== "Omission" && w.phs.length).sort((x, y) => minPh(x) - minPh(y))[0] : a.words[0];
  return `<div class="azbadge">${which === "local" ? "🧠 " + t("Trên máy") : "Azure"} · ${t("chấm từng âm")}</div>${subs}${words}<div id="phbox">${phChips(worst)}</div>` +
    a.errs.map((e) => errHtml(e)).join(""); // không dùng map(errHtml): map truyền chỉ số vào ipa
}
// Khối "Ghi để so sánh": ghi giọng mình, xem dạng sóng, nghe xen kẽ với mẫu
function shadowUI(el, text, isSent) {
  if (!canRecord()) { el.innerHTML = ""; return; }
  el.innerHTML = `<div class="row"><button class="ghost" id="recb">🎙️ ${t("Ghi để so sánh với mẫu")}</button></div><div id="shw"></div>`;
  const btn = el.querySelector("#recb"), out = el.querySelector("#shw");
  let ctl = null;
  btn.onclick = async () => {
    if (ctl) { ctl.stop = true; return; }
    if (el.parentElement && micBusy(el.parentElement)) return;
    ctl = { alive: () => el.isConnected };
    synth && synth.cancel();
    btn.textContent = "⏹ " + t("Dừng ghi"); btn.classList.add("recording");
    out.innerHTML = `<div class="sub">${t("Đọc theo mẫu… (tự dừng khi bạn ngừng nói)")}</div>`;
    try {
      const r = await record({ maxMs: isSent ? 8000 : 4000, ctl });
      if (!el.isConnected) return; // đã rời màn: bỏ bản ghi
      track("record");
      out.innerHTML = `<canvas class="wave" aria-label="${t("Dạng sóng giọng bạn")}"></canvas>
        <div class="row"><button class="ghost" id="pme">▶ ${t("Giọng mình")}</button><button class="ghost" id="pmo">▶ ${t("Mẫu")}</button><button class="ghost" id="pab">🔁 ${t("Mẫu rồi mình")}</button></div>
        <audio id="myv" src="${r.url}" preload="auto"></audio>`;
      drawWave(out.querySelector(".wave"), r.buffer);
      const me = out.querySelector("#myv");
      const playMe = () => new Promise((res) => { me.currentTime = 0; me.onended = res; me.play().catch(res); });
      out.querySelector("#pme").onclick = playMe;
      out.querySelector("#pmo").onclick = () => speak(text, 0.9);
      out.querySelector("#pab").onclick = async () => { await speak(text, 0.9); await playMe(); };
    } catch (e) {
      out.innerHTML = `<span class="err">${e && e.name === "NotAllowedError" ? t("Hãy cho phép micro cho trang này để ghi âm.") : t("Không ghi âm được trên thiết bị này.")}</span>`;
    }
    ctl = null; btn.textContent = "🎙️ " + t("Ghi lại"); btn.classList.remove("recording");
  };
}
// Chọn bộ chấm cho lần đọc này (xem engine/scorer.js)
function chooseScorer(item, force) {
  const s = store.save;
  return pickScorer({ azureOn: azure.enabled(), hasSR: !!SR, mode: currentMode, skill: s.skill[item.cat], force,
    used: azureUsed(s, dayStr(Date.now())), limit: setting(s, "azLimit"), localOn: local.enabled() });
}
// Nhận dạng của trình duyệt báo lỗi: nói rõ nguyên nhân thay vì "không nghe rõ". Chrome gửi giọng lên máy chủ để nhận
// dạng nên khi mất mạng sẽ báo "network": khi đó mời tự đánh giá (ghi âm vẫn chạy offline). Trả về true nếu đã xử lý.
// Micro không dùng được: nói rõ cách sửa VÀ luôn có lối đi tiếp (ghi âm hoặc tự đánh giá), không để người học kẹt ở một câu
const stuck = (msg, fb, bindSelf, help = "") => {
  fb.innerHTML = `<div class="err">${msg}</div>${help ? `<p>${help}</p>` : ""}${help === null ? "" : `<p class="sub">${t("Chưa sửa được ngay? Đọc to, so với mẫu rồi tự đánh giá để đi tiếp:")}</p>`}${selfButtons()}`;
  bindSelf(fb);
  const sh = fb.parentElement && fb.parentElement.querySelector("#shadow"); if (sh) sh.hidden = false;
  return true;
};
const micHelp = () => {
  const { userAgent: ua } = navigator;
  if (/iphone|ipad|ipod/i.test(ua)) return t("Trên iPhone: bấm biểu tượng cạnh địa chỉ trang → Cài đặt trang web → Micro → Cho phép.");
  if (matchMedia("(display-mode: standalone)").matches) return t("Mở Cài đặt của máy → Ứng dụng → app này (hoặc Chrome) → Quyền → Micro → Cho phép.");
  return t("Bấm biểu tượng ổ khóa hoặc cài đặt cạnh địa chỉ trang → Quyền → Micro → Cho phép, rồi bấm micro lại.");
};
const isDenied = (e) => /^(service-)?not-allowed$|NotAllowed/.test(e || "");
// Không nghe rõ: lần đầu chỉ mời đọc lại; từ lần thứ hai mở lối tự đánh giá
function notHeard(n, fb, bindSelf) {
  const msg = t("Không nghe rõ. Bấm micro và đọc lại, to và rõ hơn nhé.");
  if (n < 2) fb.textContent = msg; else stuck(msg, fb, bindSelf, t("Thử đưa micro lại gần, tắt nhạc, hoặc rút tai nghe Bluetooth."));
}
function srFailed(r, fb, bindSelf) {
  const e = r.error;
  if (isDenied(e)) return stuck(t("Hãy cho phép micro cho trang này rồi thử lại."), fb, bindSelf, micHelp());
  if (e === "audio-capture") return stuck(t("Không tìm thấy micro. Kiểm tra micro hoặc tai nghe rồi thử lại."), fb, bindSelf);
  if (e === "network") return stuck(t("Chấm bằng giọng cần mạng (trình duyệt gửi giọng lên máy chủ để nhận dạng). Đang ngoại tuyến: ghi âm, nghe lại so với mẫu rồi tự đánh giá nhé."), fb, bindSelf, null); // lời nhắn đã mời tự đánh giá
  return false;
}
const selfRow = () => `<button class="ghost" data-self="40">😬 ${t("Chưa tốt")}</button><button class="ghost" data-self="75">🙂 ${t("Khá")}</button><button class="ghost ok" data-self="100">😎 ${t("Chuẩn")}</button>`;
const selfButtons = () => `<div class="row">${selfRow()}</div>`;
function speakItem(item, card, done, isSent) {
  const text = item.d[0];
  let tries = 0, best = 0, deaf = 0, force = false, fix = null;
  const planned = chooseScorer(item, false);
  card.innerHTML = (isSent ? `<div class="sent">${esc(text)}</div><div class="vi">${esc(gloss(item.d[1]))}</div>`
      : `<div class="bigword">${esc(text)}</div><div class="ipa">${esc(item.d[1])}</div><div class="vi">${esc(gloss(item.d[2]))}</div>`) +
    `<div class="row"><button class="ghost" id="pl">🔊 ${t("Nghe mẫu")}</button><button class="ghost" id="sl">🐢 ${t("Nghe chậm")}</button></div>
     <div class="row">${canSpeak() ? `<button class="mic" id="mic" aria-label="${t("Bấm để đọc (phím Space)")}">🎙️</button>` : selfRow()}</div>
     <div class="heard" id="fb" aria-live="polite">${canSpeak() ? (planned === "azure" ? t("Bấm micro và đọc to. Azure sẽ chấm từng âm") : planned === "local" ? t("Bấm micro và đọc to. Máy sẽ chấm từng âm ngay trên thiết bị") : t("Bấm micro và đọc to, rõ ràng")) : t("Ghi âm, nghe lại so với mẫu rồi tự đánh giá")}</div>
     <div class="shadow" id="shadow" ${canSpeak() ? "hidden" : ""}></div>`;
  const fb = card.querySelector("#fb");
  const shadow = card.querySelector("#shadow");
  shadowUI(shadow, text, isSent);
  bindMouth(fb);
  card.querySelector("#pl").onclick = () => micBusy(card) || speak(text, 0.9);
  card.querySelector("#sl").onclick = () => micBusy(card) || speak(text, 0.55);
  if (!isSent) autoplay(card, () => speak(text, 0.85));
  const result = (score, html, err, ipa) => {
      const errKey = err && err.key, word = err && err.word && err.word.split(", ")[0];
      fix = score < 75 ? fixFor(err, ipa || wordIpa(word)) : null;
    best = Math.max(best, score);
    const cls = score >= 75 ? "good" : score >= 55 ? "mid" : "low";
    const last = score >= 75 || tries >= 2;
    feedback(score >= 75);
    fb.innerHTML = `<div class="score ${cls}">${score}/100</div>${moHTML(moLine(score, { errKey, word, mode: currentMode }))}${html}${fixHTML(fix, word)}
      <div class="row">${last ? "" : `<button id="rt">🔁 ${t("Thử lại")}</button>`}<button ${last ? "" : 'class="ghost" '}id="nx">${last ? t("Tiếp tục →") : t("Bỏ qua")}</button></div>`;
    if (!last) fb.querySelector("#rt").onclick = () => mic.onclick(); // một chạm là đọc lại luôn
    fb.querySelector("#nx").onclick = () => { release(); done(best); };
    shadow.hidden = false; // sau khi chấm mới mở phần ghi âm, để không tranh micro với bộ nhận dạng
  };
  const bindSelf = (root) => root.querySelectorAll("[data-self]").forEach((b) => (b.onclick = () => { tries = 2; result(+b.dataset.self, ""); }));
  bindSelf(card);
  if (!canSpeak()) return;
  const mic = card.querySelector("#mic");
  let ctl = null;
  mic.onclick = async () => {
    if (mic.classList.contains("rec")) { ctl.stop = true; return; } // bấm lần nữa: chốt câu vừa đọc
    if (micBusy(card)) return;
    ctl = { alive: () => card.isConnected };
    synth && synth.cancel();
    const which = chooseScorer(item, force);
    force = false;
    if (which === "self") { // hết lượt Azure và trình duyệt không có nhận dạng: tự đánh giá
      fb.innerHTML = `<div>${t("Hôm nay đã hết lượt chấm Azure. Ghi âm, nghe lại rồi tự đánh giá nhé:")}</div>${selfButtons()}`;
      bindSelf(fb); shadow.hidden = false; return;
    }
    mic.classList.add("rec"); fb.innerHTML = t("Đang nghe...") + cueHTML(fix);
    if (which === "azure" || which === "local") {
      const onStage = (st) => { fb.innerHTML = st === "load" ? t("Đang nạp mô hình chấm (lần đầu mất vài giây)...") : st === "score" ? t("Đang chấm từng âm...") : t("Đang nghe...") + cueHTML(fix); };
      const r = which === "local" ? await local.assess(text, isSent, onStage, ctl) : await azure.assess(text, isSent);
      mic.classList.remove("rec");
      if (which === "azure" && !r.error) { countAzure(store.save, dayStr(Date.now())); persist(store.save); } // lượt Azure đã dùng thì vẫn tính
      if (!card.isConnected) return; // đã rời màn: bỏ kết quả
      if (r.error) { stuck(esc(r.error), fb, bindSelf, r.error === t("Hãy cho phép micro cho trang này rồi thử lại.") ? micHelp() : ""); fb.insertAdjacentHTML("beforeend", `${SR ? ` <button class="ghost" id="fbk">${t("Dùng chấm của trình duyệt")}</button>` : ""}`);
        const f = fb.querySelector("#fbk"); if (f) f.onclick = () => {
          if (which === "local") { local.set({ on: false }); toast(t("Đã tắt chấm trên máy, dùng chấm của trình duyệt")); }
          else { azure.set({ on: false }); toast(t("Đã tắt Azure, dùng chấm của trình duyệt")); }
          fb.textContent = t("Bấm micro và đọc lại"); }; return; }
      const a = r.json && interpret(r.json, isSent);
      if (r.nomatch || !a || !a.words.length) { notHeard(++deaf, fb, bindSelf); return; }
      tries++;
      logErrs(a.errs);
      logPhonemes(a.phStats);
      result(a.score, azHtml(a, isSent, which), a.errs[0], isSent ? "" : item.d[1]);
      fb.querySelectorAll("[data-wi]").forEach((el) => (el.onclick = () => {
        const box = fb.querySelector("#phbox"); box.innerHTML = phChips(a.words[+el.dataset.wi]);
      }));
      return;
    }
    const r = await listen(ctl);
    if (!card.isConnected) return; // đã rời màn: bỏ kết quả
    mic.classList.remove("rec");
    if (srFailed(r, fb, bindSelf)) return;
    if (!r.alts || !r.alts.length) { notHeard(++deaf, fb, bindSelf); return; }
    tries++;
    if (isSent) {
      const s = scoreSentence(text, r.alts);
      logErrs(s.errs);
      result(s.score, `<div class="sent" style="font-size:20px">${s.words.map((w, k) => `<span class="${s.marks[k] ? "w-ok" : "w-bad"}">${w}</span>`).join(" ")}</div>
        <div>${t("Máy nghe: “{h}”", { h: esc(s.heard) })}</div>${s.errs.map((e) => errHtml(e)).join("")}${accidentBubble(r.alts, text)}`, s.errs[0]);
      offerDeep();
    } else {
      const s = scoreWord(text, r.alts);
      const e = s.score < 85 ? analyze(text, s.heard) : null;
      if (e) e.word = text;
      logErr(e);
      result(s.score, `<div>${t("Máy nghe: “{h}”", { h: esc(s.heard) })}</div>${e ? errHtml(e, item.d[1]) : s.score < 75 ? `<div class="diag">${t("Nghe mẫu chậm rồi thử lại, chú ý mẹo của thế giới này.")}</div>` : ""}${accidentBubble(r.alts, text)}`, e, item.d[1]);
      offerDeep();
    }
  };
  // Sau khi trình duyệt chấm: cho phép "Chấm kỹ" bằng Azure (từng âm) nếu còn lượt
  function offerDeep() {
    if (chooseScorer(item, true) !== "azure") return;
    const row = fb.querySelector(".row:last-of-type");
    const b = document.createElement("button");
    b.className = "ghost"; b.id = "deep"; b.textContent = "🔬 " + t("Chấm kỹ (Azure)");
    b.onclick = () => { force = true; fb.innerHTML = `<div>${t("Bấm micro và đọc lại: lần này Azure sẽ chấm từng âm.")}</div>`; };
    row.prepend(b);
  }
}
