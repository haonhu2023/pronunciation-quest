// Bảng tổng hợp thí điểm cho giáo viên (pilot.html). Chạy hoàn toàn trên máy, không gửi dữ liệu đi đâu.
import { CAT_NAME } from "../engine/game.js";
import { errName } from "../engine/analyze.js";
import { parseReport, AUDIO_KIND } from "../engine/pilot.js";
import { readZip, textOf } from "../engine/zip.js";
import { summarize, agreement, toCSV, OK_RATING, MAX_FALSE_ALARM } from "../engine/cohort.js";
import { esc, dayStr } from "../engine/util.js";
import { t, LANG } from "../i18n/index.js";

// Chữ tĩnh trong pilot.html theo ngôn ngữ đang dùng
document.documentElement.lang = LANG;
document.title = t("Tổng hợp thí điểm") + " – Pronunciation Quest";
$0("h1").textContent = "🧪 " + t("Tổng hợp thí điểm");
const gl = $0("header a"); gl.textContent = t("Hướng dẫn"); gl.href = LANG === "vi" ? "guide.html#thi-diem" : "guide-en.html#pilot";
$0("#pilot-app h2").textContent = "📂 " + t("Thêm file của học sinh");
$0("#pilot-app .card .sub").innerHTML = t("Kéo thả hoặc chọn nhiều file cùng lúc: <b>báo cáo thí điểm</b> (.json) và <b>bài đọc</b> (.zip). Mọi xử lý diễn ra trên máy này, không gửi dữ liệu đi đâu.");
$0("#drop span").textContent = "⬇️ " + t("Thả file vào đây hoặc bấm để chọn");
function $0(s) { return document.querySelector(s); }

const $ = (s) => document.querySelector(s);
const reports = new Map();   // code → báo cáo (file mới hơn thay file cũ cùng mã)
const audios = new Map();    // "code/created" → {manifest, urls: {file: objectURL}}: mỗi lần đọc (trước, sau) là một mục riêng
const RKEY = "pq-ratings";
let ratings = {};
try { ratings = JSON.parse(localStorage.getItem(RKEY) || "{}"); } catch (e) {}
const saveRatings = () => { try { localStorage.setItem(RKEY, JSON.stringify(ratings)); } catch (e) {} };
const sessionOf = (m) => `${m.code}/${m.created || ""}`;
const whenOf = (m) => { const x = Date.parse(m.created); return Number.isNaN(x) ? "" : dayStr(x); };
// Bản cũ của trang lưu điểm theo "code/file" (không phân biệt lần đọc): chuyển cho lần đọc đầu tiên được nạp của người đó
function adoptOldRatings(m) {
  for (const it of m.items) {
    const old = `${m.code}/${it.file}`, now = `${sessionOf(m)}/${it.file}`;
    if (ratings[old] == null) continue;
    if (ratings[now] == null) ratings[now] = ratings[old];
    delete ratings[old];
  }
  saveRatings();
}
const pct = (x) => (x == null ? "–" : `${Math.round(x * 100)}%`);
const num = (x, unit = "") => (x == null ? "–" : `${x}${unit}`);
const goalIcon = (ok) => (ok == null ? t("⏳ chưa đủ dữ liệu") : ok ? t("✅ đạt mục tiêu") : t("❌ chưa đạt"));
function download(text, name, type = "text/csv;charset=utf-8") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + text], { type })); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
}

// ---------- Nạp file ----------
async function addFiles(list) {
  const msgs = [];
  for (const f of list) {
    try {
      if (/\.zip$/i.test(f.name) || f.type.includes("zip")) {
        const files = readZip(new Uint8Array(await f.arrayBuffer()));
        const m = JSON.parse(textOf(files.find((x) => x.name === "manifest.json").data));
        if (m.kind !== AUDIO_KIND) throw new Error(t("không phải bài đọc thí điểm"));
        const urls = {};
        for (const it of m.items) {
          const x = files.find((y) => y.name === it.file);
          if (x) urls[it.file] = URL.createObjectURL(new Blob([x.data], { type: /\.m4a$/.test(it.file) ? "audio/mp4" : /\.ogg$/.test(it.file) ? "audio/ogg" : "audio/webm" }));
        }
        const key = sessionOf(m), prev = audios.get(key);
        if (prev) Object.values(prev.urls).forEach((u) => URL.revokeObjectURL(u));
        adoptOldRatings(m);
        audios.set(key, { manifest: m, urls });
        msgs.push(`✅ ${f.name}: ${t("bài đọc của {c} ({n} câu)", { c: m.code, n: m.items.length })}`);
      } else {
        const r = parseReport(await f.text()), had = reports.get(r.code);
        if (had && String(had.exported || "") > String(r.exported || "")) { msgs.push(`ℹ️ ${f.name}: ${t("đã có báo cáo mới hơn của {c}, bỏ qua file này", { c: r.code })}`); continue; }
        reports.set(r.code, r);
        msgs.push(`✅ ${f.name}: ${t("báo cáo của {c}", { c: r.code })}`);
      }
    } catch (e) { msgs.push(`❌ ${f.name}: ${e.message}`); }
  }
  $("#loadmsg").innerHTML = msgs.map(esc).join("<br>") + `<br><b>${t("Đang có {a} báo cáo, {b} bài đọc.", { a: reports.size, b: audios.size })}</b>`;
  renderCohort(); renderRating();
}
$("#files").onchange = (e) => { addFiles([...e.target.files]); e.target.value = ""; };
const drop = $("#drop");
drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("over"); };
drop.ondragleave = () => drop.classList.remove("over");
drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("over"); addFiles([...e.dataTransfer.files]); };

// ---------- Tổng hợp nhóm ----------
// Biểu đồ "quả tạ": mỗi nhóm lỗi một hàng, chấm cam = trước, chấm xanh = sau, trục 0–100
// W: bề rộng thật của khung (vẽ đúng kích thước để chữ ≥ 12px và chấm ≥ 8px trên điện thoại)
function dumbbell(cats, W = 640) {
  const rows = Object.entries(cats).filter(([, c]) => c.n > 0);
  if (!rows.length) return `<p class="sub">${t("Chưa có ai làm lại bài kiểm tra sau ≥ 7 ngày nên chưa có điểm trước/sau.")}</p>`;
  // Lề trái vừa đủ cho nhãn dài nhất (≈ 7px mỗi ký tự ở cỡ 13px)
  const L = Math.min(W * 0.45, 16 + 7 * Math.max(...rows.map(([c]) => CAT_NAME[c].length))), R = 40, rowH = 34, H = rows.length * rowH + 36, x = (v) => L + ((W - L - R) * v) / 100;
  const grid = [0, 25, 50, 75, 100].map((v) => `<line x1="${x(v)}" x2="${x(v)}" y1="8" y2="${H - 22}" class="pl-grid"/><text x="${x(v)}" y="${H - 6}" class="pl-tick" text-anchor="middle">${v}</text>`).join("");
  const body = rows.map(([c, s], i) => {
    const y = 22 + i * rowH, up = s.delta >= 0;
    return `<g><title>${esc(CAT_NAME[c])}: ${t("trước {a} → sau {b} ({d} điểm, {n} người)", { a: s.pre, b: s.post, d: (up ? "+" : "") + s.delta, n: s.n })}</title>
      <text x="${L - 10}" y="${y + 4}" text-anchor="end" class="pl-lab">${esc(CAT_NAME[c])}</text>
      <line x1="${x(s.pre)}" x2="${x(s.post)}" y1="${y}" y2="${y}" class="pl-conn"/>
      <circle cx="${x(s.pre)}" cy="${y}" r="6" class="pl-pre"/><circle cx="${x(s.post)}" cy="${y}" r="6" class="pl-post"/>
      <text x="${W - R + 6}" y="${y + 4}" class="pl-val">${up ? "+" : ""}${s.delta}</text>
      <rect x="0" y="${y - rowH / 2}" width="${W}" height="${rowH}" fill="transparent"/></g>`;
  }).join("");
  return `<div class="pl-legend"><span><i class="pl-dot pl-pre"></i>${t("Trước (bài kiểm tra đầu)")}</span><span><i class="pl-dot pl-post"></i>${t("Sau (lần kiểm tra cuối, cách ≥ 7 ngày)")}</span></div>
    <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="pl-chart" role="img" aria-label="${t("Điểm trung bình trước và sau theo nhóm lỗi")}">${grid}${body}</svg>`;
}
let lastCats = null;
function drawDumbbell(cats) {
  lastCats = cats;
  const box = $("#dbl");
  if (box) box.innerHTML = dumbbell(cats, Math.round(Math.max(300, Math.min(820, box.clientWidth || 640))));
}
let rt = null;
addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => lastCats && drawDumbbell(lastCats), 150); });
function tile(label, value, note) {
  return `<div class="tile"><div class="tl">${label}</div><div class="tv">${value}</div><div class="td"><small>${note}</small></div></div>`;
}
function renderCohort() {
  const el = $("#cohort");
  if (!reports.size) { el.innerHTML = ""; return; }
  const s = summarize([...reports.values()]);
  el.innerHTML = `<div class="card"><h2>📊 ${t("Tổng quan · {n} người", { n: s.n })}</h2>
    <div class="tiles">
      ${tile(t("Giữ chân ngày 7"), pct(s.retention[7].rate), `${t("{n} người đủ 7 ngày · mục tiêu ≥ 40%", { n: s.retention[7].n })} · ${goalIcon(s.goals.d7)}`)}
      ${tile(t("Giữ chân ngày 28"), pct(s.retention[28].rate), t("{n} người đủ 28 ngày", { n: s.retention[28].n }))}
      ${tile(t("Phút mỗi ngày luyện"), num(s.medianMinPerActiveDay, "′"), t("trung vị, tính trên ngày có luyện"))}
      ${tile(t("Tăng ở 2 nhóm yếu nhất"), s.weakGain == null ? "–" : `${s.weakGain > 0 ? "+" : ""}${s.weakGain}`, `${t("{n} người có điểm sau · mục tiêu ≥ +10", { n: s.weakGainN })} · ${goalIcon(s.goals.weakGain)}`)}
    </div></div>
    <div class="card"><h3>${t("Điểm trước → sau theo nhóm lỗi")}</h3><div id="dbl"></div>
      <details class="tbl"><summary>${t("Xem bảng số liệu")}</summary><div class="tblwrap"><table class="htbl"><thead><tr><th>${t("Nhóm")}</th><th>${t("Số người")}</th><th>${t("Trước")}</th><th>${t("Sau")}</th><th>${t("Thay đổi")}</th><th>${t("Độ lệch")}</th><th>${t("% tiến bộ")}</th></tr></thead><tbody>
      ${Object.entries(s.cats).map(([c, v]) => `<tr><td>${esc(CAT_NAME[c])}</td><td>${v.n}</td><td>${num(v.pre)}</td><td>${num(v.post)}</td><td>${num(v.delta)}</td><td>${num(v.sd)}</td><td>${pct(v.improved)}</td></tr>`).join("")}
      </tbody></table></div></details></div>
    <div class="card"><h3>👥 ${t("Từng người")}</h3><div class="tblwrap"><table class="htbl" id="ptable"><thead><tr><th>${t("Mã")}</th><th>${t("Theo dõi")}</th><th>${t("Ngày luyện")}</th><th>${t("Phút/ngày")}</th><th>${t("Câu")}</th><th>${t("2 nhóm yếu nhất")}</th><th>${t("Tăng")}</th></tr></thead><tbody>
      ${s.participants.map((p) => `<tr><td>${esc(p.code)}</td><td>${t("{n} ngày", { n: p.observed })}</td><td>${p.activeDays}</td><td>${p.minPerActiveDay}′</td><td>${p.answers}</td><td>${p.weakCats.map((c) => esc(CAT_NAME[c])).join(", ")}</td><td>${num(p.weakGain)}</td></tr>`).join("")}
      </tbody></table></div>
      <div class="row" style="justify-content:flex-start"><button class="ghost" id="csv1">⬇️ ${t("Xuất CSV từng người")}</button></div></div>
    <div class="card"><h3>🩺 ${t("Lỗi gặp nhiều nhất (cả nhóm)")}</h3>${s.topErrors.length ? s.topErrors.map(([k, n]) => `<div class="stage"><span>${esc(errName(k))}</span><b>${t("{n} lần", { n })}</b></div>`).join("") : `<p class="sub">${t("Chưa có.")}</p>`}</div>`;
  drawDumbbell(s.cats);
  $("#csv1").onclick = () => download(toCSV([["ma", "ngay_theo_doi", "ngay_luyen", "phut_moi_ngay", "so_cau", "nhom_yeu", "tang_nhom_yeu",
    ...Object.keys(CAT_NAME).flatMap((c) => [`${c}_truoc`, `${c}_sau`])],
    ...s.participants.map((p) => [p.code, p.observed, p.activeDays, p.minPerActiveDay, p.answers, p.weakCats.join("+"), p.weakGain,
      ...Object.keys(CAT_NAME).flatMap((c) => [p.cats[c]?.pre, p.cats[c]?.post])])]), "thi-diem-tung-nguoi.csv");
}

// ---------- Chấm độ dễ hiểu (người nghe) và độ khớp với máy ----------
function renderRating() {
  const el = $("#rating");
  if (!audios.size) { el.innerHTML = ""; return; }
  const items = [];
  const sessions = [...audios].sort(([a], [b]) => (a < b ? -1 : 1)); // theo mã, rồi theo ngày đọc
  for (const [key, a] of sessions) for (const it of a.manifest.items) items.push({ ...it, code: a.manifest.code, when: whenOf(a.manifest), rating: ratings[`${key}/${it.file}`] ?? null });
  const ag = agreement(items);
  el.innerHTML = `<div class="card"><h2>👂 ${t("Chấm độ dễ hiểu")}</h2>
    <p class="sub">${t("Nghe từng câu và chấm <b>1–9</b>: 1 = không hiểu được, 9 = hiểu ngay, rất rõ. Chấm theo cảm nhận của người nghe, không nhìn điểm máy. Điểm chấm được lưu trên trình duyệt này.")}</p>
    ${sessions.map(([key, a]) => `<h3>${t("Mã")} ${esc(a.manifest.code)} <small class="sub">· ${esc(whenOf(a.manifest))}</small></h3>${a.manifest.items.map((it) => { const k = `${key}/${it.file}`;
      return `<div class="rate" data-k="${esc(k)}"><div class="rtext"><b>${+it.i}.</b> ${esc(it.text)} <small class="sub">· ${esc(CAT_NAME[it.cat] || t("Tổng hợp"))}</small></div>
        ${a.urls[it.file] ? `<audio controls preload="none" src="${a.urls[it.file]}"></audio>` : `<span class="sub">${t("thiếu file âm thanh")}</span>`}
        <div class="scale" role="radiogroup" aria-label="${t("Mức dễ hiểu câu {i}", { i: +it.i })}">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<label><input type="radio" name="${esc(k)}" value="${n}" ${ratings[k] === n ? "checked" : ""}><span>${n}</span></label>`).join("")}</div></div>`; }).join("")}`).join("")}
    </div>
    <div class="card" id="agree"><h3>🎯 ${t("Máy chấm có khớp người nghe không?")}</h3>
      <p class="sub">${t("Người nghe chấm ≥ {r} coi là “dễ hiểu”. Máy “báo sai” khi điểm dưới ngưỡng. <b>Báo nhầm</b> = máy báo sai câu người nghe thấy dễ hiểu (gây nản, mục tiêu < {m}%). <b>Bỏ sót</b> = máy cho qua câu khó hiểu.", { r: OK_RATING, m: MAX_FALSE_ALARM * 100 })}</p>
      <p>${t("Đã chấm <b>{n}</b> câu có điểm máy ({g} dễ hiểu, {b} khó hiểu)", { n: ag.n, g: ag.nGood, b: ag.nBad })}${ag.r != null ? ` · ${t("tương quan máy–người r = <b>{r}</b>", { r: ag.r })}` : ""}.</p>
      ${ag.n ? `<div class="tblwrap"><table class="htbl"><thead><tr><th>${t("Ngưỡng máy")}</th><th>${t("Báo nhầm")}</th><th>${t("Bỏ sót")}</th><th>${t("Khớp")}</th></tr></thead><tbody>
        ${ag.rows.map((r) => `<tr class="${r.t === ag.recommend ? "best" : ""}"><td>${r.t}${r.t === ag.recommend ? " ⭐" : ""}</td><td>${pct(r.falseAlarm)}</td><td>${pct(r.miss)}</td><td>${pct(r.accuracy)}</td></tr>`).join("")}
        </tbody></table></div>
        <p>${ag.recommend != null ? t("Đề xuất ngưỡng <b>{t}</b> (game hiện dùng 75 cho “đạt”). Cần ít nhất vài chục câu từ nhiều học sinh để tin cậy.", { t: ag.recommend }) : t("Chưa có ngưỡng nào giữ báo nhầm dưới {m}%.", { m: MAX_FALSE_ALARM * 100 })}</p>` : ""}
      <div class="row" style="justify-content:flex-start"><button class="ghost" id="csv2">⬇️ ${t("Xuất CSV điểm người nghe")}</button></div></div>`;
  el.querySelectorAll(".rate input").forEach((inp) => (inp.onchange = () => {
    ratings[inp.name] = +inp.value; saveRatings();
    const keep = scrollY; renderRating(); scrollTo(0, keep);
  }));
  $("#csv2").onclick = () => download(toCSV([["ma", "ngay_doc", "cau", "nhom", "cau_doc", "bo_cham", "diem_may", "diem_nguoi_nghe", "loi_may_phat_hien"],
    ...items.map((it) => [it.code, it.when, it.i, it.cat, it.text, it.scorer, it.score, it.rating ?? "", (it.errs || []).join("; ")])]), "thi-diem-diem-nguoi-nghe.csv");
}
window.__pilot = { reports, audios }; // để kiểm thử
