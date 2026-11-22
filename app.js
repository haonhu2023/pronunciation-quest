(() => {
const $ = (s) => document.querySelector(s);
const app = $("#app");
const KEY = "pq-save-v1";
const STAGES = [
  { id: "listen", icon: "👂", name: "Nghe & phân biệt", desc: "Nghe 1 từ, chọn đúng trong cặp từ gần giống" },
  { id: "words", icon: "🗣️", name: "Đọc từ", desc: "Đọc to từng từ, máy sẽ chấm điểm" },
  { id: "sent", icon: "💬", name: "Đọc câu", desc: "Đọc cả câu / tongue twister" }
];
const RANKS = [[0, "🌱 Người mới"], [100, "🥉 Tập sự"], [300, "🥈 Khá"], [700, "🥇 Giỏi"], [1500, "💎 Chuẩn bản xứ"]];

// ---------- lưu trữ ----------
let save = { xp: 0, streak: 0, last: "", prog: {} };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const today = () => new Date().toISOString().slice(0, 10);
function touchStreak() {
  const t = today();
  if (save.last === t) return;
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  save.streak = save.last === y ? save.streak + 1 : 1;
  save.last = t;
}
const stars = (w, s) => (save.prog[w] && save.prog[w][s]) || 0;
const unlocked = (i) => i === 0 || STAGES.every((s) => stars(WORLDS[i - 1].id, s.id) >= 1);
function header() {
  $("#st-streak").textContent = save.streak;
  $("#st-xp").textContent = save.xp;
  $("#st-rank").textContent = [...RANKS].reverse().find((r) => save.xp >= r[0])[1];
}
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2200);
}

// ---------- âm thanh & nhận dạng ----------
const synth = window.speechSynthesis;
function speak(text, rate = 0.85) {
  if (!synth) return toast("Trình duyệt không hỗ trợ đọc mẫu");
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US"; u.rate = rate;
  const v = synth.getVoices().find((v) => v.lang === "en-US") || synth.getVoices().find((v) => v.lang.startsWith("en"));
  if (v) u.voice = v;
  synth.speak(u);
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listen() {
  return new Promise((resolve) => {
    const r = new SR();
    r.lang = "en-US"; r.maxAlternatives = 5; r.interimResults = false;
    let done = false;
    const fin = (v) => { if (!done) { done = true; resolve(v); } };
    r.onresult = (e) => fin({ alts: [...e.results[0]].map((a) => a.transcript) });
    r.onerror = (e) => fin({ error: e.error });
    r.onnomatch = () => fin({ alts: [] });
    r.onend = () => fin({ alts: [] });
    try { r.start(); } catch (e) { fin({ error: "start" }); }
  });
}

// ---------- chấm điểm ----------
const norm = (s) => s.toLowerCase().replace(/[^a-z' ]/g, " ").replace(/\s+/g, " ").trim();
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function scoreWord(target, alts) {
  const t = norm(target);
  if (!alts.length) return { score: 0, heard: "" };
  if (norm(alts[0]) === t) return { score: 100, heard: alts[0] };
  if (alts.some((a) => norm(a) === t)) return { score: 85, heard: alts[0] };
  const best = Math.max(...alts.map((a) => 1 - lev(norm(a), t) / Math.max(t.length, norm(a).length)));
  return { score: Math.round(Math.min(60, best * 70)), heard: alts[0] };
}
function scoreSentence(target, alts) {
  const tw = norm(target).split(" ");
  let best = { score: 0, marks: tw.map(() => false), heard: alts[0] || "" };
  for (const a of alts) {
    const aw = norm(a).split(" ");
    const L = Array.from({ length: tw.length + 1 }, () => Array(aw.length + 1).fill(0));
    for (let i = 1; i <= tw.length; i++) for (let j = 1; j <= aw.length; j++)
      L[i][j] = tw[i - 1] === aw[j - 1] ? L[i - 1][j - 1] + 1 : Math.max(L[i - 1][j], L[i][j - 1]);
    const marks = tw.map(() => false);
    for (let i = tw.length, j = aw.length; i > 0 && j > 0;) {
      if (tw[i - 1] === aw[j - 1]) { marks[i - 1] = true; i--; j--; }
      else if (L[i - 1][j] >= L[i][j - 1]) i--; else j--;
    }
    const score = Math.round((L[tw.length][aw.length] / tw.length) * 100);
    if (score > best.score) best = { score, marks, heard: a };
  }
  best.words = tw;
  return best;
}
const toStars = (avg) => (avg >= 90 ? 3 : avg >= 75 ? 2 : avg >= 55 ? 1 : 0);
const shuffle = (a) => [...a].sort(() => Math.random() - 0.5);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const starStr = (n) => "★".repeat(n) + "☆".repeat(3 - n);

// ---------- màn hình ----------
function home() {
  header();
  app.innerHTML = `<h2>Chọn thế giới</h2><p class="sub">Vượt qua từng thế giới để mở khóa cấp độ tiếp theo. Mỗi thế giới có 3 thử thách.</p>` +
    WORLDS.map((w, i) => {
      const ok = unlocked(i);
      const total = STAGES.reduce((s, st) => s + stars(w.id, st.id), 0);
      return `<div class="card world ${ok ? "" : "locked"}" data-i="${i}">
        <div class="ico">${ok ? w.icon : "🔒"}</div>
        <div class="meta"><b>${w.title}</b> <small>· ${w.level}</small><br><small>${w.sounds}</small></div>
        <div class="stars">${starStr(Math.round(total / 3)).slice(0, 3)} <small>${total}/9</small></div></div>`;
    }).join("") +
    (SR ? "" : `<div class="warn">Trình duyệt này không hỗ trợ nhận dạng giọng nói. Hãy dùng Chrome hoặc Edge để được chấm điểm tự động; hiện tại bạn sẽ tự đánh giá khi đọc.</div>`);
  app.querySelectorAll(".world:not(.locked)").forEach((el) => (el.onclick = () => worldScreen(+el.dataset.i)));
}
function worldScreen(i) {
  const w = WORLDS[i];
  header();
  app.innerHTML = `<button class="back" id="bk">← Quay lại</button>
    <h2>${w.icon} ${w.title}</h2><p class="sub">${w.sounds}</p>
    <div class="tipbox">💡 <b>Mẹo phát âm:</b> ${w.tip}</div>` +
    STAGES.map((s) => `<div class="card stage"><div><b>${s.icon} ${s.name}</b><br><small class="sub">${s.desc}</small></div>
      <div style="text-align:right"><div class="stars">${starStr(stars(w.id, s.id))}</div><button data-s="${s.id}">Chơi</button></div></div>`).join("");
  $("#bk").onclick = home;
  app.querySelectorAll("button[data-s]").forEach((b) => (b.onclick = () => startStage(i, b.dataset.s)));
}
function startStage(i, kind) {
  const w = WORLDS[i];
  const items = kind === "listen" ? shuffle(w.pairs).slice(0, 5) : kind === "words" ? shuffle(w.words).slice(0, 6) : w.sentences;
  const scores = [];
  let idx = 0;
  const bar = () => `<div class="progress"><i style="width:${(idx / items.length) * 100}%"></i></div>`;
  const next = () => { idx++; idx >= items.length ? finish(i, kind, scores) : show(); };
  const head = () => `<button class="back" id="bk">✕ Thoát</button>${bar()}`;
  const bindExit = () => ($("#bk").onclick = () => worldScreen(i));

  function show() { kind === "listen" ? showListen() : showSpeak(); }

  function showListen() {
    const [a, b, ia, ib] = items[idx];
    const pickA = Math.random() < 0.5;
    const target = pickA ? a : b;
    const opts = shuffle([[a, ia], [b, ib]]);
    app.innerHTML = head() + `<div class="card"><p class="sub" style="text-align:center">Bạn nghe thấy từ nào?</p>
      <div class="row"><button class="ghost" id="rp">🔊 Nghe lại</button></div>
      <div class="row">${opts.map((o) => `<button class="opt" data-w="${o[0]}">${o[0]}</button>`).join("")}</div>
      <div class="heard" id="fb"></div></div>`;
    bindExit();
    $("#rp").onclick = () => speak(target, 0.7);
    setTimeout(() => speak(target, 0.7), 300);
    app.querySelectorAll(".opt").forEach((btn) => (btn.onclick = () => {
      const right = btn.dataset.w === target;
      scores.push(right ? 100 : 0);
      app.querySelectorAll(".opt").forEach((x) => (x.disabled = true));
      const ipa = opts.map((o) => `${o[0]} ${o[1]}`).join("  ≠  ");
      $("#fb").innerHTML = `<div class="score ${right ? "good" : "low"}">${right ? "✅ Chính xác!" : "❌ Đáp án: " + target}</div><div class="ipa">${ipa}</div>
        <div class="row"><button id="nx">Tiếp tục →</button></div>`;
      $("#nx").onclick = next;
    }));
  }

  function showSpeak() {
    const it = items[idx];
    const isSent = kind === "sent";
    const text = it[0];
    let tries = 0, best = 0;
    app.innerHTML = head() + `<div class="card">
      ${isSent ? `<div class="sent">${esc(text)}</div><div class="vi">${esc(it[1])}</div>` :
        `<div class="bigword">${esc(text)}</div><div class="ipa">${esc(it[1])}</div><div class="vi">${esc(it[2])}</div>`}
      <div class="row"><button class="ghost" id="pl">🔊 Nghe mẫu</button><button class="ghost" id="sl">🐢 Nghe chậm</button></div>
      <div class="row">${SR ? `<button class="mic" id="mic">🎙️</button>` : `<button class="ghost" data-self="40">😬 Chưa tốt</button><button class="ghost" data-self="75">🙂 Khá</button><button class="ghost ok" data-self="100">😎 Chuẩn</button>`}</div>
      <div class="heard" id="fb">${SR ? "Bấm micro và đọc to" : "Đọc to, nghe mẫu rồi tự đánh giá"}</div></div>`;
    bindExit();
    $("#pl").onclick = () => speak(text, 0.9);
    $("#sl").onclick = () => speak(text, 0.55);
    if (!isSent) setTimeout(() => speak(text, 0.85), 300);
    const result = (score, html) => {
      best = Math.max(best, score);
      const cls = score >= 75 ? "good" : score >= 55 ? "mid" : "low";
      const last = score >= 75 || tries >= 2;
      $("#fb").innerHTML = `<div class="score ${cls}">${score}/100</div>${html}
        <div class="row">${last ? "" : `<button class="ghost" id="rt">🔁 Thử lại</button>`}<button id="nx">${last ? "Tiếp tục →" : "Bỏ qua"}</button></div>`;
      if (!last) $("#rt").onclick = () => { $("#fb").textContent = "Bấm micro và đọc lại"; };
      $("#nx").onclick = () => { scores.push(best); next(); };
    };
    app.querySelectorAll("[data-self]").forEach((b) => (b.onclick = () => { tries = 2; result(+b.dataset.self, ""); }));
    if (!SR) return;
    $("#mic").onclick = async () => {
      synth && synth.cancel();
      const mic = $("#mic"); mic.classList.add("rec"); $("#fb").textContent = "Đang nghe...";
      tries++;
      const r = await listen();
      mic.classList.remove("rec");
      if (r.error === "not-allowed" || r.error === "service-not-allowed") { $("#fb").innerHTML = `<span class="w-bad">Hãy cho phép micro cho trang này rồi thử lại.</span>`; return; }
      if (!r.alts || !r.alts.length) { $("#fb").textContent = "Không nghe rõ. Bấm micro và đọc lại, to và rõ hơn nhé."; tries--; return; }
      if (isSent) {
        const s = scoreSentence(text, r.alts);
        const html = `<div class="sent" style="font-size:20px">${s.words.map((w, k) => `<span class="${s.marks[k] ? "w-ok" : "w-bad"}">${w}</span>`).join(" ")}</div>
          <div>Máy nghe: “${esc(s.heard)}”</div>`;
        result(s.score, html);
      } else {
        const s = scoreWord(text, r.alts);
        result(s.score, `<div>Máy nghe: “${esc(s.heard)}”${s.score < 75 ? " → xem lại mẹo phát âm" : ""}</div>`);
      }
    };
  }
  show();
}
function finish(i, kind, scores) {
  const w = WORLDS[i];
  const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  const st = toStars(avg);
  const prev = stars(w.id, kind);
  const gain = Math.round(avg / 10) + st * 10 + (st > prev ? (st - prev) * 20 : 0);
  save.prog[w.id] = save.prog[w.id] || {};
  if (st > prev) save.prog[w.id][kind] = st;
  save.xp += gain;
  touchStreak(); persist(); header();
  const msg = st === 3 ? "Xuất sắc! 🎉" : st === 2 ? "Rất tốt!" : st === 1 ? "Qua màn!" : "Chưa qua, luyện thêm nhé 💪";
  const nextUnlock = unlocked(i + 1) && i + 1 < WORLDS.length && st >= 1 && STAGES.every((s) => stars(w.id, s.id) >= 1);
  app.innerHTML = `<div class="card" style="text-align:center"><h2>${msg}</h2>
    <div class="stars" style="font-size:44px">${starStr(st)}</div>
    <div class="score ${st >= 2 ? "good" : st ? "mid" : "low"}">${avg}/100</div>
    <p class="sub">+${gain} XP</p>${nextUnlock ? `<p>🔓 Đã mở khóa: <b>${WORLDS[i + 1].title}</b></p>` : ""}
    <div class="row"><button class="ghost" id="again">🔁 Chơi lại</button><button id="back">Về thế giới</button></div></div>`;
  $("#again").onclick = () => startStage(i, kind);
  $("#back").onclick = () => worldScreen(i);
}

$("#logo").onclick = home;
if (synth) synth.getVoices();
home();
})();
