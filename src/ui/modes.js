// Chế độ chơi nhanh: ⚡ Tốc độ (60 giây, combo) và ❤️ Sinh tồn (3 mạng, khó dần).
import { esc, shuffle } from "../engine/util.js";
import { store, CAT_NAME } from "../engine/game.js";
import { SPEED_SECS, comboMult, speedPool, SURVIVAL_LIVES, survivalTier, survivalItem,
  BOSSES, BOSS_HP, BOSS_SHIELDS, SHIELD_BREAK, bossHit, bossSentences, bossTurn, bossLine } from "../engine/modes.js";
import { persist } from "../engine/storage.js";
import { speakVaried, synth } from "./audio.js";
import { $, app, nav, focusCard, toast } from "./dom.js";
import { useShield } from "../engine/shop.js";
import { RENDER, recordAnswer, setMode } from "./play.js";
import { track, streak } from "./rewards.js";
import { feedback, sfx, buzz, celebrate } from "./fx.js";
import { t } from "../i18n/index.js";

const hook = (k, v) => { if (window.__pq) window.__pq[k] = v; }; // móc cho kiểm thử tự động

// ---------- ⚡ Tốc độ ----------
export function speedMode(onExit) {
  nav("home");
  setMode("speed");
  const pool = speedPool();
  if (!pool.length) { onExit(); return; }
  let i = 0, score = 0, combo = 0, right = 0, total = 0, ended = false, timer = null, shownAt = 0;
  const t0 = performance.now();
  app().innerHTML = `<button class="back" id="bk">✕ ${t("Thoát")}</button>
    <div class="card speed"><div class="srow"><b>⚡ ${t("Tốc độ")}</b><span id="sc">${t("{n} điểm", { n: 0 })}</span><span id="cb" class="combo">x1</span></div>
    <div class="progress timebar"><i id="tb" style="width:100%"></i></div>
    <p class="sub" style="text-align:center">${t("Nghe và chọn thật nhanh! Đúng liên tiếp để nhân điểm.")}</p>
    <div class="row"><button class="ghost" id="rp">🔊 ${t("Nghe lại")}</button></div><div class="voice" id="vlab"></div>
    <div class="row" id="opts"></div><div class="heard" id="fb" aria-live="polite"></div></div>`;
  const bar = $("#tb"); // còn trên trang = ván này còn đang mở
  const stop = () => { ended = true; clearInterval(timer); synth && synth.cancel(); };
  $("#bk").onclick = () => { stop(); onExit(); };
  const next = () => {
    if (ended || !bar.isConnected) return;
    const item = pool[i++ % pool.length];
    const [a, b] = item.d, target = Math.random() < 0.5 ? a : b;
    hook("lastTarget", target);
    $("#opts").innerHTML = shuffle([a, b]).map((w) => `<button class="opt" data-w="${esc(w)}">${esc(w)}</button>`).join("");
    $("#fb").textContent = "";
    const say = () => speakVaried(target, { labelEl: $("#vlab") });
    $("#rp").onclick = say; say();
    shownAt = performance.now();
    $("#opts").querySelectorAll(".opt").forEach((btn) => (btn.onclick = () => {
      if (ended) return;
      const ok = btn.dataset.w === target;
      total++;
      $("#opts").querySelectorAll(".opt").forEach((x) => { x.disabled = true; if (x.dataset.w === target) x.classList.add("ok"); });
      feedback(ok);
      if (ok) { right++; combo++; score += comboMult(combo); } else { combo = 0; btn.classList.add("bad"); }
      $("#sc").textContent = t("{n} điểm", { n: score });
      $("#cb").textContent = `x${comboMult(combo)}`;
      $("#fb").innerHTML = ok ? `<span class="w-ok">+${comboMult(combo)}</span>` : `<span class="w-bad">${t("Đáp án: {a}", { a: esc(target) })}</span>`;
      recordAnswer(item, ok ? 100 : 0, performance.now() - shownAt);
      setTimeout(next, ok ? 350 : 900);
    }));
  };
  timer = setInterval(() => {
    if (!bar.isConnected) { stop(); return; } // rời màn bằng thanh điều hướng: dừng hẳn, không ghi đè màn khác khi hết giờ
    const left = SPEED_SECS - (performance.now() - t0) / 1000;
    bar.style.width = `${Math.max(0, (left / SPEED_SECS) * 100)}%`;
    if (left <= 0) { stop(); finish(); }
  }, 100);
  next();
  function finish() {
    const prev = store.save.best.speed || 0, xp = score * 2;
    store.save.xp += xp; streak(); persist(store.save);
    track("speed", { score });
    celebrate();
    app().innerHTML = `<div class="card" style="text-align:center"><h2>⚡ ${t("Hết giờ!")}</h2>
      <div class="score good">${t("{n} điểm", { n: score })}</div>
      <p>${t("{a}/{b} câu đúng", { a: right, b: total })} · ${score > prev ? `🏆 <b>${t("Kỷ lục mới!")}</b>` : t("Kỷ lục: {n} điểm", { n: prev })}</p>
      <p class="sub">+${xp} XP</p>
      <div class="row"><button class="ghost" id="again">🔁 ${t("Chơi lại")}</button><button id="back">${t("Về bản đồ")}</button></div></div>`;
    $("#again").onclick = () => speedMode(onExit); $("#back").onclick = onExit;
  }
}

// ---------- ❤️ Sinh tồn ----------
export function survivalMode(onExit) {
  nav("home");
  setMode("survival");
  let lives = SURVIVAL_LIVES, correct = 0, shownAt = 0;
  const seen = new Set();
  const show = () => {
    const item = survivalItem(correct, seen);
    hook("lastItem", item);
    const tier = survivalTier(correct);
    app().innerHTML = `<button class="back" id="bk">✕ ${t("Thoát")}</button>
      <div class="srow surv"><span class="hearts">${"❤️".repeat(lives)}${"🖤".repeat(SURVIVAL_LIVES - lives)}</span>
        <span>${t("Bậc {n}", { n: tier })} · ${CAT_NAME[item.cat]}</span><b>${t("{n} câu", { n: correct })}</b></div>
      <div class="card" id="card"></div>`;
    $("#bk").onclick = onExit;
    shownAt = performance.now();
    focusCard($("#card"));
    RENDER[item.type](item, $("#card"), (score) => {
      recordAnswer(item, score, performance.now() - shownAt);
      if (score >= 75) correct++; else lives--;
      lives > 0 ? show() : finish();
    });
  };
  show();
  function finish() {
    const prev = store.save.best.survival || 0, xp = correct * 3;
    store.save.xp += xp; streak(); persist(store.save);
    track("survival", { streak: correct });
    app().innerHTML = `<div class="card" style="text-align:center"><h2>❤️ ${t("Hết mạng!")}</h2>
      <div class="score ${correct >= 8 ? "good" : "mid"}">${t("Trụ được {n} câu", { n: correct })}</div>
      <p>${correct > prev ? `🏆 <b>${t("Kỷ lục mới!")}</b>` : t("Kỷ lục: {n} câu", { n: prev })} · ${t("đạt bậc {n}", { n: survivalTier(correct) })}</p>
      <p class="sub">+${xp} XP</p>
      <div class="row"><button class="ghost" id="again">🔁 ${t("Chơi lại")}</button><button id="back">${t("Về bản đồ")}</button></div></div>`;
    $("#again").onclick = () => survivalMode(onExit); $("#back").onclick = onExit;
  }
}

// ---------- ⚔️ Boss ----------
// Đọc câu để gây sát thương; dưới 60 điểm mất 1 khiên. Trận boss dùng Azure để chấm nếu có (xem bộ chấm kết hợp).
// opts.onEnd(won, shields): do Đường chinh phục gọi; khi có thì Đường chinh phục tự tính XP và màn kết quả
export function bossBattle(w, onExit, opts = {}) {
  nav("home");
  setMode("boss");
  const B = BOSSES[w.cat];
  const list = bossSentences(w);
  // 🛡️ Khiên Boss mua ở cửa hàng: tự dùng 1 cái khi vào trận
  const extra = useShield(store.save);
  if (extra) { persist(store.save); toast(t("🛡️ Dùng 1 khiên Boss: trận này có thêm 1 khiên")); }
  const maxSh = BOSS_SHIELDS + extra;
  let k = 0, state = { hp: BOSS_HP, shields: maxSh }, shownAt = 0, lastHit = null;
  const show = () => {
    const item = list[k++ % list.length];
    const pct = (state.hp / BOSS_HP) * 100;
    app().innerHTML = `<button class="back" id="bk">✕ ${t("Bỏ chạy")}</button>
      <div class="card bossbox"><div class="bossface ${lastHit ? "hit" : ""}">${B.icon}</div>
        <div class="bossname">${B.name}</div>
        <div class="hp"><i style="width:${pct}%"></i></div>
        <div class="bossay" aria-live="polite">💬 “${esc(bossLine(w.cat, { hp: state.hp }))}”</div>
        <div class="srow"><small class="sub">${lastHit != null ? `💥 ${t("Gây {n} sát thương!", { n: lastHit })}` : t("Đọc câu để tấn công!")}</small>
          <span class="shields" title="${t("Khiên")}">${"🛡️".repeat(state.shields)}${"▫️".repeat(Math.max(0, maxSh - state.shields))}</span></div></div>
      <p class="sub" style="text-align:center">${t("Đọc câu thật chuẩn để tấn công! Dưới {n} điểm sẽ mất 1 khiên.", { n: SHIELD_BREAK })}</p>
      <div class="card" id="card"></div>`;
    $("#bk").onclick = onExit;
    shownAt = performance.now();
    focusCard($("#card"));
    RENDER.sent(item, $("#card"), (score) => {
      recordAnswer(item, score, performance.now() - shownAt);
      state = bossTurn(state, score);
      lastHit = bossHit(score);
      sfx("hit"); buzz("hit");
      state.result ? finish(state.result === "win") : show();
    });
  };
  show();
  function finish(won) {
    if (opts.onEnd) {
      streak(); track("boss", { w: w.id, won });
      if (won) celebrate();
      return opts.onEnd(won, state.shields);
    }
    const first = won && !store.save.boss[w.id], xp = won ? (first ? 100 : 30) : 10;
    store.save.xp += xp; streak(); persist(store.save);
    track("boss", { w: w.id, won });
    if (won) celebrate();
    app().innerHTML = `<div class="card" style="text-align:center"><div class="bossface ${won ? "dead" : ""}">${B.icon}</div>
      <div class="bossay">💬 “${esc(bossLine(w.cat, { result: won ? "win" : "lose" }))}”</div>
      <h2>${won ? `🏆 ${t("Đã hạ {b}!", { b: B.name })}` : t("{b} thắng lần này…", { b: B.name })}</h2>
      <p>${won ? (first ? t("Lần đầu đánh bại boss này!") : t("Bạn lại thắng!")) : t("Đọc chậm, rõ từng âm rồi thử lại nhé. Xem mẹo phát âm ở màn thế giới.")}</p>
      <p class="sub">+${xp} XP</p>
      <div class="row"><button class="ghost" id="again">${won ? "⚔️ " + t("Đánh lại") : "🔁 " + t("Thử lại")}</button><button id="back">${t("Về thế giới")}</button></div></div>`;
    $("#again").onclick = () => bossBattle(w, onExit, opts); $("#back").onclick = onExit;
  }
}
