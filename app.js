(() => {
const $ = (s) => document.querySelector(s);
const app = $("#app");
const KEY = "pq-save-v2";
const CAT_NAME = { final: "Âm cuối", ending: "Đuôi -s/-ed", cluster: "Cụm phụ âm", lrn: "L–R–N", sh: "S–SH–Z–J", vowel: "Nguyên âm dài/ngắn", th: "Âm TH", stress: "Trọng âm" };
const RANKS = [[0, "🌱 Người mới"], [150, "🥉 Tập sự"], [400, "🥈 Khá"], [900, "🥇 Giỏi"], [1800, "💎 Chuẩn bản xứ"]];
const FIRST = {
  listen: { icon: "👂", name: "Nghe & phân biệt", desc: "Nghe 1 từ, chọn đúng trong cặp từ gần giống" },
  sort: { icon: "🧮", name: "Phân loại đuôi", desc: "Nghe từ, chọn cách đọc đúng của đuôi -s / -ed" },
  stress: { icon: "📢", name: "Tìm trọng âm", desc: "Nghe từ, chọn âm tiết được nhấn mạnh" }
};
const SPEAK = {
  words: { icon: "🗣️", name: "Đọc từ", desc: "Đọc to từng từ, máy chấm điểm và gọi tên lỗi" },
  sent: { icon: "💬", name: "Đọc câu", desc: "Đọc cả câu, xem từ nào bị sai" }
};
const firstKind = (w) => (w.sorts ? "sort" : w.stress ? "stress" : "listen");
const stagesOf = (w) => [firstKind(w), "words", "sent"];
const stageInfo = (k) => FIRST[k] || SPEAK[k];
const REAL = WORLDS.filter((w) => w.cat !== "mix");

// ---------- lưu trữ ----------
let save = { xp: 0, streak: 0, last: "", prog: {}, skill: {}, errs: {}, diag: "", ph: {} };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const dayStr = (t) => new Date(t).toISOString().slice(0, 10);
function touchStreak() {
  const t = dayStr(Date.now());
  if (save.last === t) return;
  save.streak = save.last === dayStr(Date.now() - 864e5) ? save.streak + 1 : 1;
  save.last = t;
}
function recordSkill(cat, score) {
  if (!CAT_NAME[cat]) return;
  const old = save.skill[cat];
  save.skill[cat] = old == null ? score : Math.round(old * 0.85 + score * 0.15);
}
const stars = (w, s) => (save.prog[w] && save.prog[w][s]) || 0;
const complete = (w) => stagesOf(w).every((s) => stars(w.id, s) >= 1);
const need = (w) => (100 - (save.skill[w.cat] ?? 50)) * PRIORITY[w.cat];
const recommended = () => (save.diag ? [...REAL].filter((w) => !complete(w)).sort((a, b) => need(b) - need(a)).slice(0, 3).map((w) => w.id) : []);
function unlocked(i) {
  const w = WORLDS[i];
  if (w.cat === "mix") return REAL.filter(complete).length >= 5;
  return i === 0 || complete(WORLDS[i - 1]) || recommended().includes(w.id) || complete(w);
}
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
  const vs = synth.getVoices();
  const v = vs.find((v) => v.lang === "en-US") || vs.find((v) => v.lang && v.lang.startsWith("en"));
  if (v) u.voice = v;
  synth.speak(u);
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const AZ = window.AzurePA;
const useAz = () => !!(AZ && AZ.enabled());
const canSpeak = () => !!SR || useAz();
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

// ---------- chấm điểm & chẩn đoán lỗi ----------
const norm = (s) => s.toLowerCase().replace(/[^a-z' ]/g, " ").replace(/\s+/g, " ").trim();
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
// [chữ trong từ đích, chữ máy nghe được, nhãn lỗi, lời khuyên]
const SUBS = [
  ["th", "t", "TH → T", "Đặt lưỡi giữa hai răng và thổi hơi, đừng chạm lưỡi vào lợi như /t/."],
  ["th", "d", "TH → D", "Âm /ð/: lưỡi giữa hai răng và rung cổ họng."],
  ["th", "s", "TH → S", "Thè đầu lưỡi ra giữa răng; /s/ thì lưỡi nằm sau răng."],
  ["th", "f", "TH → F", "Dùng lưỡi chứ không dùng môi dưới."],
  ["th", "z", "TH → Z", "Lưỡi giữa hai răng, không rít như /z/."],
  ["sh", "s", "SH → S", "Chu môi ra trước, lưỡi lùi lại để có âm /ʃ/ êm."],
  ["s", "sh", "S → SH", "Môi bẹt, đầu lưỡi gần chân răng để có /s/ sắc."],
  ["ch", "sh", "CH → SH", "/tʃ/ phải bật hơi (t+ʃ), không chỉ xì hơi."],
  ["j", "ch", "J → CH", "/dʒ/ có rung cổ họng."],
  ["z", "s", "Z → S", "Rung cổ họng khi đọc /z/ (đặt tay lên cổ để kiểm tra)."],
  ["se", "ce", "Z → S", "Chữ -se ở đây đọc /z/, có rung cổ họng."],
  ["s", "z", "S → Z", "/s/ không rung cổ họng."],
  ["r", "l", "R → L", "/r/: cuộn lưỡi, KHÔNG chạm vòm miệng."],
  ["wr", "l", "R → L", "/r/: cuộn lưỡi, KHÔNG chạm vòm miệng."],
  ["l", "r", "L → R", "/l/: đầu lưỡi chạm chân răng trên."],
  ["l", "n", "L → N", "/l/: hơi đi qua hai bên lưỡi, không qua mũi."],
  ["n", "l", "N → L", "/n/: hơi đi qua mũi."],
  ["kn", "l", "N → L", "/n/: hơi đi qua mũi."],
  ["v", "w", "V → W", "Răng trên chạm môi dưới cho /v/."],
  ["v", "b", "V → B", "/v/ là âm xát: răng trên chạm môi dưới, không mím môi."],
  ["ee", "i", "Nguyên âm dài → ngắn", "Kéo dài /iː/, căng môi như cười."],
  ["ea", "i", "Nguyên âm dài → ngắn", "Kéo dài /iː/, căng môi như cười."],
  ["i", "ee", "Nguyên âm ngắn → dài", "/ɪ/ ngắn và thả lỏng."],
  ["i", "ea", "Nguyên âm ngắn → dài", "/ɪ/ ngắn và thả lỏng."],
  ["oo", "u", "Nguyên âm dài → ngắn", "Kéo dài /uː/, chu môi tròn."],
  ["u", "oo", "Nguyên âm ngắn → dài", "/ʊ/ ngắn, môi thả lỏng."],
  ["a", "e", "/æ/ → /e/", "Há miệng rộng hơn cho /æ/."],
  ["e", "a", "/e/ → /æ/", "Há miệng vừa phải cho /e/."],
  ["a", "u", "/æ/ → /ʌ/", "/æ/ há rộng, kéo khóe môi ngang."],
  ["u", "a", "/ʌ/ → /æ/", "/ʌ/ ngắn, miệng mở nhẹ."]
];
const VOW = "aeiou";
function analyze(target, heard) {
  const t = norm(target), h = norm(heard);
  if (!t || !h || t === h) return null;
  if (t.startsWith(h) && h.length >= 2) {
    const lost = t.slice(h.length);
    if (/^(e?d)$/.test(lost)) return { key: "Bỏ đuôi -ed", msg: "Bạn bỏ mất đuôi -ed. Đọc rõ /t/, /d/ hoặc /ɪd/ ở cuối." };
    if (/^(e?s)$/.test(lost)) return { key: "Bỏ đuôi -s", msg: "Bạn bỏ mất đuôi -s. Giữ âm /s/, /z/ hoặc /ɪz/ ở cuối." };
    return { key: "Bỏ âm cuối", msg: `Bạn bỏ mất âm cuối “${lost}”. Bật nhẹ hoặc giữ âm cuối thật rõ.` };
  }
  if (h === t + "s" || h === t + "es") return { key: "Thêm /s/ thừa", msg: "Bạn thêm âm /s/ thừa ở cuối từ." };
  if (/ed$/.test(t) && (h === t.slice(0, -2) + "id" || h === t.slice(0, -1) + "id" || h === t.slice(0, -2) + "ead"))
    return { key: "-ed đọc thành /ɪd/", msg: "Đuôi -ed ở đây không đọc /ɪd/. Chỉ đọc /ɪd/ sau t, d." };
  // Thử thay thế âm: lần 1 khớp chính xác, lần 2 cho lệch 1 ký tự (vì máy ghi chính tả: she → "see", very → "berry")
  const subs = (tol) => {
    for (const [a, b, key, tip] of SUBS) {
      if (tol && a.length === 1 && b.length === 1 && VOW.includes(a)) continue; // tránh khớp bừa nguyên âm
      let p = t.indexOf(a);
      while (p !== -1) {
        const c = t.slice(0, p) + b + t.slice(p + a.length);
        if (c === h || (tol && c.length >= 2 && h.length >= 2 && lev(c, h) <= tol)) return { key, msg: `Lỗi ${key}: máy nghe thành “${h}”. ${tip}` };
        p = t.indexOf(a, p + 1);
      }
    }
    return null;
  };
  const exact = subs(0);
  if (exact) return exact;
  const groups = (s) => (s.match(/[aeiouy]+/g) || []).length;
  const epen = { key: "Chèn nguyên âm vào cụm", msg: "Bạn chèn thêm nguyên âm vào cụm phụ âm (kiểu sport → support). Ghép các phụ âm sát nhau, không thêm 'ơ'." };
  for (let i = 0; i < h.length; i++) if (VOW.includes(h[i]) && h.slice(0, i) + h.slice(i + 1) === t) return epen;
  for (let i = 0; i < t.length; i++)
    if (!VOW.includes(t[i]) && t.slice(0, i) + t.slice(i + 1) === h)
      return { key: "Bỏ phụ âm trong cụm", msg: `Bạn bỏ mất phụ âm “${t[i]}”. Đọc đủ từng phụ âm trong cụm.` };
  const fuzzy = subs(1);
  if (fuzzy) return fuzzy;
  // Âm cuối bị nuốt nhưng máy viết thành từ đồng âm (seat → "see", bike → "buy")
  const base = t.length > 3 ? t.replace(/e$/, "") : t; // bỏ "e" câm: bike → bik
  const m = base.match(/[^aeiouy]+$/);
  const stem = m ? base.slice(0, -m[0].length) : "";
  if (m && stem && h.length < t.length && lev(stem, h) <= (h.length >= 3 ? 2 : 1))
    return { key: "Bỏ âm cuối", msg: `Có vẻ bạn bỏ mất âm cuối “${m[0]}” (máy nghe thành “${h}”). Bật nhẹ hoặc giữ âm cuối thật rõ.` };
  if (h.length > t.length && groups(h) > groups(t) && lev(h, t) <= 2) return epen;
  return null;
}
function logErr(e) { if (e) save.errs[e.key] = (save.errs[e.key] || 0) + 1; }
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
  let best = { score: -1 };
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
    if (score > best.score) best = { score, marks, heard: a, aw };
  }
  const errs = [];
  tw.forEach((w, k) => {
    if (best.marks[k]) return;
    for (const h of best.aw) {
      if (tw.includes(h)) continue;
      const e = analyze(w, h);
      if (e && !errs.some((x) => x.key === e.key)) { errs.push({ ...e, word: w }); break; }
    }
  });
  return { ...best, words: tw, errs };
}
const toStars = (avg) => (avg >= 90 ? 3 : avg >= 75 ? 2 : avg >= 55 ? 1 : 0);
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const starStr = (n) => "★".repeat(n) + "☆".repeat(3 - n);

// ---------- tạo danh sách câu hỏi ----------
function stageItems(w, kind) {
  const it = (type, d) => ({ type, d, cat: w.cat });
  if (kind === "listen") return shuffle(w.pairs).slice(0, 5).map((d) => it("listen", d));
  if (kind === "sort") return shuffle(w.sorts).slice(0, 8).map((d) => it("sort", d));
  if (kind === "stress") return shuffle(w.stress).slice(0, 6).map((d) => it("stress", d));
  if (kind === "words") return shuffle(w.words).slice(0, 6).map((d) => it("word", d));
  return w.sentences.map((d) => it("sent", d));
}
function diagItems() {
  const out = [];
  for (const w of REAL) {
    const it = (type, d) => ({ type, d, cat: w.cat });
    if (w.stress) { const [a, b] = shuffle(w.stress); out.push(it("stress", a), it("stress", b)); }
    else if (w.sorts) {
      out.push(it("sort", pick(w.sorts.filter((s) => s[2] === "ed" && s[1] !== "/ɪd/"))));
      out.push(canSpeak() ? it("word", pick(w.words)) : it("sort", pick(w.sorts.filter((s) => s[2] === "s"))));
    } else {
      const [a, b] = shuffle(w.pairs);
      out.push(it("listen", a), canSpeak() ? it("word", pick(w.words)) : it("listen", b));
    }
  }
  return shuffle(out);
}
function weakItems() {
  const ws = [...REAL].sort((a, b) => need(b) - need(a)).slice(0, 2);
  const out = [];
  for (const w of ws) {
    out.push(...stageItems(w, firstKind(w)).slice(0, 2));
    out.push(...stageItems(w, "words").slice(0, 2));
  }
  return shuffle(out);
}

// ---------- trình chơi chung ----------
function play({ items, onExit, onFinish }) {
  const scores = [];
  let idx = 0;
  const next = (score) => { scores.push(score); idx++; idx >= items.length ? onFinish(scores, items) : show(); };
  function show() {
    const item = items[idx];
    app.innerHTML = `<button class="back" id="bk">✕ Thoát</button>
      <div class="progress"><i style="width:${(idx / items.length) * 100}%"></i></div>
      <p class="sub" style="text-align:center">Câu ${idx + 1}/${items.length} · ${CAT_NAME[item.cat] || "Tổng hợp"}</p>
      <div class="card" id="card"></div>`;
    $("#bk").onclick = onExit;
    RENDER[item.type](item, $("#card"), next);
  }
  show();
}
const nextBtn = (done, score, label = "Tiếp tục →") => {
  const b = document.createElement("div"); b.className = "row";
  b.innerHTML = `<button id="nx">${label}</button>`;
  b.querySelector("#nx").onclick = () => done(score);
  return b;
};
const RENDER = {
  listen(item, card, done) {
    const [a, b, ia, ib] = item.d;
    const target = Math.random() < 0.5 ? a : b;
    const opts = shuffle([[a, ia], [b, ib]]);
    card.innerHTML = `<p class="sub" style="text-align:center">Bạn nghe thấy từ nào?</p>
      <div class="row"><button class="ghost" id="rp">🔊 Nghe lại</button><button class="ghost" id="sl">🐢 Chậm</button></div>
      <div class="row">${opts.map((o) => `<button class="opt" data-w="${o[0]}">${o[0]}</button>`).join("")}</div><div class="heard" id="fb"></div>`;
    card.querySelector("#rp").onclick = () => speak(target, 0.75);
    card.querySelector("#sl").onclick = () => speak(target, 0.5);
    setTimeout(() => speak(target, 0.75), 300);
    card.querySelectorAll(".opt").forEach((btn) => (btn.onclick = () => {
      const ok = btn.dataset.w === target;
      card.querySelectorAll(".opt").forEach((x) => { x.disabled = true; if (x.dataset.w === target) x.classList.add("ok"); });
      const fb = card.querySelector("#fb");
      fb.innerHTML = `<div class="score ${ok ? "good" : "low"}">${ok ? "✅ Chính xác!" : "❌ Đáp án: " + target}</div>
        <div class="ipa">${opts.map((o) => `${o[0]} ${o[1]}`).join("  ≠  ")}</div>`;
      fb.appendChild(nextBtn(done, ok ? 100 : 0));
    }));
  },
  sort(item, card, done) {
    const [word, ans, kind] = item.d;
    const opts = kind === "ed" ? ["/t/", "/d/", "/ɪd/"] : ["/s/", "/z/", "/ɪz/"];
    card.innerHTML = `<div class="bigword">${esc(word)}</div>
      <p class="sub" style="text-align:center">Đuôi <b>-${kind === "ed" ? "ed" : "s"}</b> trong từ này đọc là?</p>
      <div class="row"><button class="ghost" id="rp">🔊 Nghe</button></div>
      <div class="row">${opts.map((o) => `<button class="opt" data-o="${o}">${o}</button>`).join("")}</div><div class="heard" id="fb"></div>`;
    card.querySelector("#rp").onclick = () => speak(word, 0.7);
    card.querySelectorAll(".opt").forEach((btn) => (btn.onclick = () => {
      const ok = btn.dataset.o === ans;
      card.querySelectorAll(".opt").forEach((x) => { x.disabled = true; if (x.dataset.o === ans) x.classList.add("ok"); });
      if (!ok && btn.dataset.o === "/ɪd/") logErr({ key: "-ed đọc thành /ɪd/" });
      const rule = kind === "ed" ? "/ɪd/ chỉ sau t, d · /t/ sau p, k, f, s, sh, ch · /d/ với các âm còn lại"
        : "/ɪz/ sau s, z, sh, ch, j · /s/ sau p, t, k, f · /z/ với các âm còn lại";
      const fb = card.querySelector("#fb");
      fb.innerHTML = `<div class="score ${ok ? "good" : "low"}">${ok ? "✅ Đúng!" : "❌ Đáp án: " + ans}</div><div>${rule}</div>`;
      fb.appendChild(nextBtn(done, ok ? 100 : 0));
      speak(word, 0.7);
    }));
  },
  stress(item, card, done) {
    const [word, syl, idx, vi] = item.d;
    const parts = syl.split("|");
    card.innerHTML = `<div class="bigword">${esc(word)}</div><div class="vi">${esc(vi)}</div>
      <p class="sub" style="text-align:center">Nghe và chọn âm tiết được NHẤN MẠNH</p>
      <div class="row"><button class="ghost" id="rp">🔊 Nghe</button><button class="ghost" id="sl">🐢 Chậm</button></div>
      <div class="row">${parts.map((p, k) => `<button class="opt" data-k="${k}">${esc(p)}</button>`).join("")}</div><div class="heard" id="fb"></div>`;
    card.querySelector("#rp").onclick = () => speak(word, 0.8);
    card.querySelector("#sl").onclick = () => speak(word, 0.5);
    setTimeout(() => speak(word, 0.8), 300);
    card.querySelectorAll(".opt").forEach((btn) => (btn.onclick = () => {
      const ok = +btn.dataset.k === idx;
      card.querySelectorAll(".opt").forEach((x) => { x.disabled = true; if (+x.dataset.k === idx) x.classList.add("ok"); });
      if (!ok) logErr({ key: "Sai trọng âm" });
      const shown = parts.map((p, k) => (k === idx ? p.toUpperCase() : p)).join("·");
      const fb = card.querySelector("#fb");
      fb.innerHTML = `<div class="score ${ok ? "good" : "low"}">${ok ? "✅ Đúng!" : "❌ Chưa đúng"}</div><div class="ipa">${esc(shown)}</div>`;
      fb.appendChild(nextBtn(done, ok ? 100 : 0));
    }));
  },
  word(item, card, done) { speakItem(item, card, done, false); },
  sent(item, card, done) { speakItem(item, card, done, true); }
};
const scCls = (v) => (v >= 80 ? "good" : v >= 60 ? "mid" : "low");
function phChips(w) {
  if (!w) return "";
  if (w.type === "Omission") return `<div class="diag">“${esc(w.w)}”: bị bỏ sót</div>`;
  return `<div class="phs"><b>${esc(w.w)}</b> ${w.phs.map((x) => `<span class="ph ${scCls(x.acc)}" title="${x.acc}/100">/${esc(x.p)}/<small>${x.acc}${x.got && x.acc < 60 ? ` → /${esc(x.got)}/` : ""}</small></span>`).join("")}</div>`;
}
function azHtml(a, isSent) {
  const s = a.sub, f = (v) => (v == null ? "–" : Math.round(v));
  const subs = `<div class="subs"><span>Độ chuẩn <b>${f(s.acc)}</b></span>${isSent ? `<span>Trôi chảy <b>${f(s.flu)}</b></span><span>Đầy đủ <b>${f(s.comp)}</b></span>${s.pros != null ? `<span>Ngữ điệu <b>${f(s.pros)}</b></span>` : ""}` : ""}</div>`;
  const words = isSent ? `<div class="sent" style="font-size:20px">${a.words.map((w, k) => `<span class="wd ${w.type === "Omission" ? "low" : scCls(w.acc)}" data-wi="${k}">${esc(w.w)}</span>`).join(" ")}</div>
    <div class="sub" style="font-size:13px">Bấm vào một từ để xem điểm từng âm</div>` : "";
  const minPh = (w) => Math.min(w.acc, ...w.phs.map((x) => x.acc));
  const worst = isSent ? a.words.filter((w) => w.type !== "Omission" && w.phs.length).sort((x, y) => minPh(x) - minPh(y))[0] : a.words[0];
  return `<div class="azbadge">Azure · chấm từng âm</div>${subs}${words}<div id="phbox">${phChips(worst)}</div>` +
    a.errs.map((e) => `<div class="diag">🩺 ${e.word ? `<b>${esc(e.word)}</b>: ` : ""}${esc(e.msg)}</div>`).join("");
}
function speakItem(item, card, done, isSent) {
  const text = item.d[0];
  let tries = 0, best = 0;
  card.innerHTML = (isSent ? `<div class="sent">${esc(text)}</div><div class="vi">${esc(item.d[1])}</div>`
      : `<div class="bigword">${esc(text)}</div><div class="ipa">${esc(item.d[1])}</div><div class="vi">${esc(item.d[2])}</div>`) +
    `<div class="row"><button class="ghost" id="pl">🔊 Nghe mẫu</button><button class="ghost" id="sl">🐢 Nghe chậm</button></div>
     <div class="row">${canSpeak() ? `<button class="mic" id="mic">🎙️</button>` : `<button class="ghost" data-self="40">😬 Chưa tốt</button><button class="ghost" data-self="75">🙂 Khá</button><button class="ghost ok" data-self="100">😎 Chuẩn</button>`}</div>
     <div class="heard" id="fb">${canSpeak() ? (useAz() ? "Bấm micro và đọc to. Azure sẽ chấm từng âm" : "Bấm micro và đọc to, rõ ràng") : "Đọc to, nghe mẫu rồi tự đánh giá"}</div>`;
  const fb = card.querySelector("#fb");
  card.querySelector("#pl").onclick = () => speak(text, 0.9);
  card.querySelector("#sl").onclick = () => speak(text, 0.55);
  if (!isSent) setTimeout(() => speak(text, 0.85), 300);
  const result = (score, html) => {
    best = Math.max(best, score);
    const cls = score >= 75 ? "good" : score >= 55 ? "mid" : "low";
    const last = score >= 75 || tries >= 2;
    fb.innerHTML = `<div class="score ${cls}">${score}/100</div>${html}
      <div class="row">${last ? "" : `<button class="ghost" id="rt">🔁 Thử lại</button>`}<button id="nx">${last ? "Tiếp tục →" : "Bỏ qua"}</button></div>`;
    if (!last) fb.querySelector("#rt").onclick = () => { fb.textContent = "Bấm micro và đọc lại"; };
    fb.querySelector("#nx").onclick = () => done(best);
  };
  card.querySelectorAll("[data-self]").forEach((b) => (b.onclick = () => { tries = 2; result(+b.dataset.self, ""); }));
  if (!canSpeak()) return;
  const mic = card.querySelector("#mic");
  mic.onclick = async () => {
    if (mic.classList.contains("rec")) return;
    synth && synth.cancel();
    mic.classList.add("rec"); fb.textContent = "Đang nghe...";
    if (useAz()) {
      const r = await AZ.assess(text, isSent);
      mic.classList.remove("rec");
      if (r.error) { fb.innerHTML = `<span class="w-bad">${esc(r.error)}</span>${SR ? ` <button class="ghost" id="fbk">Dùng chấm của trình duyệt</button>` : ""}`;
        const f = fb.querySelector("#fbk"); if (f) f.onclick = () => { AZ.set({ on: false }); toast("Đã tắt Azure, dùng chấm của trình duyệt"); fb.textContent = "Bấm micro và đọc lại"; }; return; }
      const a = r.json && AZ.interpret(r.json, isSent);
      if (r.nomatch || !a || !a.words.length) { fb.textContent = "Không nghe rõ. Bấm micro và đọc lại, to và rõ hơn nhé."; return; }
      tries++;
      a.errs.forEach(logErr);
      a.phStats.forEach(([p, v]) => { const o = (save.ph[p] = save.ph[p] || { n: 0, sum: 0 }); o.n++; o.sum += v; });
      result(a.score, azHtml(a, isSent));
      fb.querySelectorAll("[data-wi]").forEach((el) => (el.onclick = () => {
        const box = fb.querySelector("#phbox"); box.innerHTML = phChips(a.words[+el.dataset.wi]);
      }));
      return;
    }
    const r = await listen();
    mic.classList.remove("rec");
    if (r.error === "not-allowed" || r.error === "service-not-allowed") { fb.innerHTML = `<span class="w-bad">Hãy cho phép micro cho trang này rồi thử lại.</span>`; return; }
    if (!r.alts || !r.alts.length) { fb.textContent = "Không nghe rõ. Bấm micro và đọc lại, to và rõ hơn nhé."; return; }
    tries++;
    if (isSent) {
      const s = scoreSentence(text, r.alts);
      s.errs.forEach(logErr);
      result(s.score, `<div class="sent" style="font-size:20px">${s.words.map((w, k) => `<span class="${s.marks[k] ? "w-ok" : "w-bad"}">${w}</span>`).join(" ")}</div>
        <div>Máy nghe: “${esc(s.heard)}”</div>${s.errs.map((e) => `<div class="diag">🩺 <b>${esc(e.word)}</b>: ${esc(e.msg)}</div>`).join("")}`);
    } else {
      const s = scoreWord(text, r.alts);
      const e = s.score < 85 ? analyze(text, s.heard) : null;
      logErr(e);
      result(s.score, `<div>Máy nghe: “${esc(s.heard)}”</div>${e ? `<div class="diag">🩺 ${esc(e.msg)}</div>` : s.score < 75 ? `<div class="diag">Nghe mẫu chậm rồi thử lại, chú ý mẹo của thế giới này.</div>` : ""}`);
    }
  };
}

// ---------- màn hình ----------
function nav(active) {
  header();
  document.querySelectorAll("nav button").forEach((b) => b.classList.toggle("on", b.dataset.go === active));
}
function home() {
  nav("home");
  const rec = recommended();
  app.innerHTML = (!save.diag ? `<div class="card hero"><h2>🩺 Bắt đầu bằng bài kiểm tra đầu vào</h2>
      <p>16 câu (khoảng 4 phút) để đo <b>lỗi phát âm thực tế của bạn</b> ở 8 nhóm lỗi người Việt hay mắc nhất. Game sẽ xếp lộ trình ưu tiên riêng cho bạn.</p>
      <button id="go-diag">Kiểm tra ngay</button></div>`
    : `<div class="card hero"><b>🎯 Lộ trình của bạn:</b> ${rec.length ? rec.map((id, k) => `${k + 1}. ${WORLDS.find((w) => w.id === id).title}`).join(" · ") : "đã hoàn thành mọi thế giới!"}
      <div class="row" style="justify-content:flex-start"><button id="go-weak">⚡ Luyện điểm yếu (8 câu)</button><button class="ghost" id="go-prof">Xem hồ sơ</button></div></div>`) +
    `<h2>Bản đồ cấp độ</h2><p class="sub">Thứ tự theo mức ảnh hưởng tới việc người nghe hiểu bạn (xem "Cơ sở"). Thế giới được đề xuất sẽ mở khóa sớm.</p>` +
    WORLDS.map((w, i) => {
      const ok = unlocked(i);
      const total = stagesOf(w).reduce((s, st) => s + stars(w.id, st), 0);
      const r = rec.indexOf(w.id);
      const sk = save.skill[w.cat];
      return `<div class="card world ${ok ? "" : "locked"}" data-i="${i}">
        <div class="ico">${ok ? w.icon : "🔒"}</div>
        <div class="meta"><b>${w.title}</b> <small>· ${w.level}</small> ${r >= 0 ? `<span class="badge">🎯 Ưu tiên #${r + 1}</span>` : ""}<br>
        <small>${w.sounds}${sk != null ? ` · kỹ năng ${sk}%` : ""}</small></div>
        <div class="stars"><small>${total}/9 ★</small></div></div>`;
    }).join("") +
    (canSpeak() ? "" : `<div class="warn">Trình duyệt này không hỗ trợ nhận dạng giọng nói. Hãy dùng Chrome/Edge, hoặc bật Azure trong ⚙️ Cài đặt để được chấm tự động. Hiện tại bài kiểm tra chỉ dùng câu nghe và phần đọc chuyển sang tự đánh giá.</div>`);
  const g = (id, fn) => { const el = $(id); if (el) el.onclick = fn; };
  g("#go-diag", startDiag); g("#go-weak", startWeak); g("#go-prof", profile);
  app.querySelectorAll(".world:not(.locked)").forEach((el) => (el.onclick = () => worldScreen(+el.dataset.i)));
  app.querySelectorAll(".world.locked").forEach((el) => (el.onclick = () => toast(WORLDS[+el.dataset.i].cat === "mix" ? "Hoàn thành 5 thế giới để mở Boss" : "Hoàn thành thế giới trước để mở khóa")));
}
function worldScreen(i) {
  const w = WORLDS[i];
  nav("home");
  app.innerHTML = `<button class="back" id="bk">← Bản đồ</button>
    <h2>${w.icon} ${w.title}</h2><p class="sub">${w.level} · ${w.sounds}</p>
    <div class="tipbox evid">📚 <b>Vì sao cần luyện:</b> ${w.evidence}</div>
    <div class="tipbox">💡 <b>Mẹo phát âm:</b> ${w.tip}</div>` +
    stagesOf(w).map((k) => { const s = stageInfo(k); return `<div class="card stage"><div><b>${s.icon} ${s.name}</b><br><small class="sub">${s.desc}</small></div>
      <div style="text-align:right"><div class="stars">${starStr(stars(w.id, k))}</div><button data-s="${k}">Chơi</button></div></div>`; }).join("");
  $("#bk").onclick = home;
  app.querySelectorAll("button[data-s]").forEach((b) => (b.onclick = () => startStage(i, b.dataset.s)));
}
function startStage(i, kind) {
  const w = WORLDS[i];
  play({ items: stageItems(w, kind), onExit: () => worldScreen(i), onFinish: (scores) => {
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    recordSkill(w.cat, avg);
    const st = toStars(avg), prev = stars(w.id, kind);
    const wasDone = complete(w);
    const gain = Math.round(avg / 10) + st * 10 + (st > prev ? (st - prev) * 20 : 0);
    save.prog[w.id] = save.prog[w.id] || {};
    if (st > prev) save.prog[w.id][kind] = st;
    save.xp += gain; touchStreak(); persist(); header();
    const msg = st === 3 ? "Xuất sắc! 🎉" : st === 2 ? "Rất tốt!" : st === 1 ? "Qua màn!" : "Chưa qua, luyện thêm nhé 💪";
    const nowDone = !wasDone && complete(w);
    app.innerHTML = `<div class="card" style="text-align:center"><h2>${msg}</h2>
      <div class="stars" style="font-size:44px">${starStr(st)}</div>
      <div class="score ${st >= 2 ? "good" : st ? "mid" : "low"}">${avg}/100</div>
      <p class="sub">+${gain} XP · kỹ năng ${CAT_NAME[w.cat] || "tổng hợp"}: ${save.skill[w.cat] ?? "–"}%</p>
      ${nowDone ? `<p>🏁 Hoàn thành <b>${w.title}</b>! Thế giới tiếp theo đã mở.</p>` : ""}
      <div class="row"><button class="ghost" id="again">🔁 Chơi lại</button><button id="back">Về thế giới</button></div></div>`;
    $("#again").onclick = () => startStage(i, kind);
    $("#back").onclick = () => worldScreen(i);
  } });
}
function startDiag() {
  nav("diag");
  app.innerHTML = `<div class="card"><h2>🩺 Bài kiểm tra đầu vào</h2>
    <p>Bài gồm 16 câu, mỗi nhóm lỗi 2 câu: nghe phân biệt cặp từ, đọc từ để máy chấm, phân loại đuôi -ed/-s và tìm trọng âm.</p>
    <p class="sub">Hãy làm ở nơi yên tĩnh, đeo tai nghe nếu có. Đừng đoán: nếu không chắc, cứ chọn theo cảm nhận để kết quả phản ánh đúng trình độ của bạn.</p>
    <div class="row"><button id="start">Bắt đầu</button></div></div>`;
  $("#start").onclick = () => play({ items: diagItems(), onExit: home, onFinish: (scores, items) => {
    const by = {};
    items.forEach((it, k) => (by[it.cat] = by[it.cat] || []).push(scores[k]));
    for (const c in by) save.skill[c] = Math.round(by[c].reduce((a, b) => a + b, 0) / by[c].length);
    save.diag = dayStr(Date.now());
    save.xp += 30; touchStreak(); persist();
    profile(true);
  } });
}
function startWeak() {
  play({ items: weakItems(), onExit: home, onFinish: (scores, items) => {
    const by = {};
    items.forEach((it, k) => (by[it.cat] = by[it.cat] || []).push(scores[k]));
    for (const c in by) recordSkill(c, Math.round(by[c].reduce((a, b) => a + b, 0) / by[c].length));
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    save.xp += 10 + Math.round(avg / 5); touchStreak(); persist();
    toast(`Luyện xong: ${avg}/100 · +${10 + Math.round(avg / 5)} XP`);
    profile();
  } });
}
function profile(fromDiag) {
  nav("prof");
  if (!save.diag) {
    app.innerHTML = `<div class="card"><h2>📊 Hồ sơ phát âm</h2><p>Bạn chưa làm bài kiểm tra đầu vào.</p><button id="d">Kiểm tra ngay</button></div>`;
    $("#d").onclick = startDiag; return;
  }
  const rows = REAL.map((w) => ({ w, sk: save.skill[w.cat] ?? null })).sort((a, b) => need(b.w) - need(a.w));
  const errs = Object.entries(save.errs).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const phRows = Object.entries(save.ph).filter(([, o]) => o.n >= 3).map(([p, o]) => [p, Math.round(o.sum / o.n), o.n]).sort((a, b) => a[1] - b[1]).slice(0, 8);
  const rec = recommended();
  app.innerHTML = `<div class="card"><h2>📊 Hồ sơ phát âm ${fromDiag ? "– kết quả kiểm tra" : ""}</h2>
    <p class="sub">Kiểm tra ngày ${save.diag}. Điểm được cập nhật mỗi khi bạn luyện. Danh sách xếp theo mức cần ưu tiên = (100 − điểm) × mức ảnh hưởng.</p>
    ${rows.map(({ w, sk }) => { const v = sk ?? 0; const c = v >= 80 ? "var(--ok)" : v >= 55 ? "var(--gold)" : "var(--bad)";
      return `<div class="bar"><span>${w.icon} ${CAT_NAME[w.cat]}</span><div class="track"><i style="width:${v}%;background:${c}"></i></div><b>${sk ?? "–"}%</b></div>`; }).join("")}
    </div>
    ${phRows.length ? `<div class="card"><h3>🔬 Âm vị yếu nhất (Azure)</h3><p class="sub">Điểm trung bình của từng âm qua các lần đọc. Chỉ tính âm đã đọc ít nhất 3 lần.</p>
      ${phRows.map(([p, v, n]) => `<div class="bar"><span>/${esc(p)}/ <small class="sub">${n} lần</small></span><div class="track"><i style="width:${v}%;background:${v >= 80 ? "var(--ok)" : v >= 60 ? "var(--gold)" : "var(--bad)"}"></i></div><b>${v}</b></div>`).join("")}</div>` : ""}
    <div class="card"><h3>🩺 Lỗi máy phát hiện nhiều nhất</h3>${errs.length ? errs.map(([k, n]) => `<div class="stage"><span>${esc(k)}</span><b>${n} lần</b></div>`).join("")
      : `<p class="sub">Chưa có dữ liệu. Các lỗi sẽ được ghi lại khi bạn luyện đọc.</p>`}</div>
    <div class="card"><h3>🎯 Đề xuất</h3>${rec.length ? rec.map((id, k) => { const w = WORLDS.find((x) => x.id === id);
      return `<div class="stage"><span>${k + 1}. ${w.icon} <b>${w.title}</b> <small class="sub">${w.level}</small></span><button data-w="${WORLDS.indexOf(w)}">Luyện</button></div>`; }).join("") : "<p>Bạn đã hoàn thành tất cả. Hãy thử Boss!</p>"}
      <div class="row"><button class="ghost" id="re">🔁 Kiểm tra lại</button><button id="map">Về bản đồ</button></div></div>`;
  app.querySelectorAll("button[data-w]").forEach((b) => (b.onclick = () => worldScreen(+b.dataset.w)));
  $("#re").onclick = startDiag; $("#map").onclick = home;
}
function research() {
  nav("res");
  app.innerHTML = `<div class="card"><h2>📚 Cơ sở xây dựng cấp độ</h2>
    <p>Các cấp độ được xếp theo hai tiêu chí: <b>(1)</b> mức bằng chứng nghiên cứu rằng người Việt hay mắc lỗi đó, và <b>(2)</b> mức lỗi đó làm người nghe khó hiểu, dựa trên lý thuyết <i>tải chức năng</i>. Theo Munro & Derwing (2006), tập trung vào lỗi tải cao giúp người nghe hiểu bạn tốt hơn.</p>
    <p class="sub">Lưu ý: phần lớn nghiên cứu về người Việt có mẫu nhỏ. Vì vậy game dùng thêm bài kiểm tra đầu vào để đo lỗi thực tế của chính bạn.</p></div>` +
    REAL.map((w) => `<div class="card"><b>${w.icon} ${w.title}</b> <small class="sub">${w.level} · mức ưu tiên ${Math.round(PRIORITY[w.cat] * 100)}%</small><p style="margin:6px 0 0">${w.evidence}</p></div>`).join("") +
    `<div class="card"><h3>Nguồn chính</h3><ul class="src">
      <li><a href="https://www.researchgate.net/publication/29753057" target="_blank" rel="noopener">Difficulties for Vietnamese when pronouncing English: Final consonants</a></li>
      <li><a href="https://www.researchgate.net/publication/386332761" target="_blank" rel="noopener">English pronunciation problems among Vietnamese learners: an empirical study</a></li>
      <li><a href="https://www.academia.edu/31932060" target="_blank" rel="noopener">Influence of Vietnamese pronunciation on English final consonants</a></li>
      <li><a href="https://www.researchgate.net/publication/366187719" target="_blank" rel="noopener">Common mistakes in pronouncing English consonant clusters (Vietnamese learners)</a></li>
      <li><a href="https://www.researchgate.net/publication/396040388" target="_blank" rel="noopener">Problems in the pronunciation of English consonant clusters (English-majored students)</a></li>
      <li><a href="https://www.researchgate.net/publication/305722396" target="_blank" rel="noopener">Pronunciation of /ð/ and /θ/ by adult Vietnamese EFL learners</a></li>
      <li><a href="https://www.researchgate.net/publication/352245663" target="_blank" rel="noopener">The problem of pronouncing the English th sounds of Vietnamese learners</a></li>
      <li><a href="https://www.researchgate.net/publication/277126864" target="_blank" rel="noopener">Mistake or Vietnamese English</a></li>
      <li><a href="https://patrickhayeck.wordpress.com/resources/common-pronunciation-problems/vietnamese-pronunciation-problems/" target="_blank" rel="noopener">Vietnamese pronunciation problems (classroom notes)</a></li>
      <li><a href="https://www.frontiersin.org/articles/10.3389/fcomm.2021.627378" target="_blank" rel="noopener">Sewell (2021): Functional load in L2 pronunciation</a></li>
      <li><a href="https://iastate.pressbooks.pub/teachingpronunciation/chapter/chapter-2-pronunciation-in-language-teaching/" target="_blank" rel="noopener">Levis: Pronunciation in language teaching</a></li>
    </ul></div>`;
}

function settings(msg) {
  nav("set");
  const c = AZ ? AZ.cfg : null;
  if (!c) { app.innerHTML = `<div class="card">Không tải được azure.js</div>`; return; }
  app.innerHTML = `<div class="card"><h2>⚙️ Cài đặt chấm điểm</h2>
    <p>Đang dùng: <b>${useAz() ? "Azure Pronunciation Assessment (chấm từng âm vị)" : SR ? "Nhận dạng giọng nói của trình duyệt" : "Tự đánh giá"}</b></p>
    <label class="chk"><input type="checkbox" id="on" ${c.on ? "checked" : ""}> Dùng Azure để chấm phát âm</label>
    <div class="seg"><label><input type="radio" name="mode" value="token" ${c.mode === "token" ? "checked" : ""}> Token server (khuyên dùng)</label>
      <label><input type="radio" name="mode" value="key" ${c.mode === "key" ? "checked" : ""}> Nhập key trực tiếp</label></div>
    <div id="m-token" ${c.mode === "token" ? "" : "hidden"}><label>URL token server<input id="turl" value="${esc(c.tokenUrl)}"></label>
      <p class="sub">Chạy <code>node server.js</code> kèm biến môi trường <code>AZURE_SPEECH_KEY</code>, <code>AZURE_SPEECH_REGION</code>. Key được giữ trên server; trình duyệt chỉ nhận token sống 10 phút.</p></div>
    <div id="m-key" ${c.mode === "key" ? "" : "hidden"}>
      <div class="warn">Key sẽ lưu trong trình duyệt này. Chỉ dùng trên máy cá nhân, KHÔNG dùng khi đưa game lên mạng cho người khác.</div>
      <label>Key Azure Speech<input id="akey" type="password" autocomplete="off" value="${esc(c.key)}"></label>
      <label>Region (ví dụ southeastasia, eastus)<input id="areg" value="${esc(c.region)}"></label></div>
    <div class="row" style="justify-content:flex-start"><button id="sv">Lưu</button><button class="ghost" id="ts">Kiểm tra kết nối</button></div>
    <div class="heard" id="st" style="text-align:left">${msg ? esc(msg) : ""}</div></div>
    <div class="card"><h3>Lấy key Azure</h3><ol class="src"><li>Vào portal.azure.com → tạo tài nguyên <b>Speech</b> (gói Free F0 có hạn mức miễn phí hằng tháng).</li>
      <li>Mở tài nguyên → <b>Keys and Endpoint</b> → chép <b>KEY 1</b> và <b>Location/Region</b>.</li>
      <li>Chọn region gần (southeastasia) để giảm độ trễ.</li></ol></div>`;
  app.querySelectorAll("input[name=mode]").forEach((r) => (r.onchange = () => { $("#m-token").hidden = r.value !== "token"; $("#m-key").hidden = r.value !== "key"; }));
  const read = () => ({ on: $("#on").checked, mode: app.querySelector("input[name=mode]:checked").value,
    tokenUrl: $("#turl").value.trim() || "api/speech-token", key: $("#akey").value.trim(), region: $("#areg").value.trim().toLowerCase() });
  $("#sv").onclick = () => { AZ.set(read()); settings("Đã lưu." + (AZ.cfg.on && !AZ.enabled() ? " Chưa đủ thông tin để bật Azure." : "")); };
  $("#ts").onclick = async () => {
    AZ.set(read()); $("#st").textContent = "Đang kiểm tra...";
    try { $("#st").innerHTML = `<span class="w-ok">✅ ${esc(await AZ.test())}</span>`; }
    catch (e) { $("#st").innerHTML = `<span class="w-bad">❌ ${esc(e.message)}</span>`; }
  };
}
document.querySelectorAll("nav button").forEach((b) => (b.onclick = () => ({ home, diag: startDiag, prof: () => profile(), res: research, set: () => settings() })[b.dataset.go]()));
$("#logo").onclick = home;
if (synth) synth.getVoices();
home();
if (AZ) AZ.autodetect().then((ok) => { if (ok) { toast("Đã bật chấm từng âm bằng Azure"); if (document.querySelector(".world")) home(); } });
window.__pq = { analyze, scoreSentence }; // để kiểm thử
})();
