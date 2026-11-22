// Bảng tổng hợp thí điểm cho giáo viên (pilot.html). Chạy hoàn toàn trên máy, không gửi dữ liệu đi đâu.
import { CAT_NAME } from "../engine/game.js";
import { parseReport, AUDIO_KIND } from "../engine/pilot.js";
import { readZip, textOf } from "../engine/zip.js";
import { summarize, agreement, toCSV, OK_RATING, MAX_FALSE_ALARM } from "../engine/cohort.js";
import { esc } from "../engine/util.js";

const $ = (s) => document.querySelector(s);
const reports = new Map();   // code → báo cáo (file mới hơn thay file cũ cùng mã)
const audios = new Map();    // code → {manifest, urls: {file: objectURL}}
const RKEY = "pq-ratings";
let ratings = {};
try { ratings = JSON.parse(localStorage.getItem(RKEY) || "{}"); } catch (e) {}
const saveRatings = () => { try { localStorage.setItem(RKEY, JSON.stringify(ratings)); } catch (e) {} };
const pct = (x) => (x == null ? "–" : `${Math.round(x * 100)}%`);
const num = (x, unit = "") => (x == null ? "–" : `${x}${unit}`);
const goalIcon = (ok) => (ok == null ? "⏳ chưa đủ dữ liệu" : ok ? "✅ đạt mục tiêu" : "❌ chưa đạt");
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
        if (m.kind !== AUDIO_KIND) throw new Error("không phải bài đọc thí điểm");
        const urls = {};
        for (const it of m.items) {
          const x = files.find((y) => y.name === it.file);
          if (x) urls[it.file] = URL.createObjectURL(new Blob([x.data], { type: /\.m4a$/.test(it.file) ? "audio/mp4" : /\.ogg$/.test(it.file) ? "audio/ogg" : "audio/webm" }));
        }
        audios.set(m.code, { manifest: m, urls });
        msgs.push(`✅ ${f.name}: bài đọc của ${m.code} (${m.items.length} câu)`);
      } else {
        const r = parseReport(await f.text());
        reports.set(r.code, r);
        msgs.push(`✅ ${f.name}: báo cáo của ${r.code}`);
      }
    } catch (e) { msgs.push(`❌ ${f.name}: ${e.message}`); }
  }
  $("#loadmsg").innerHTML = msgs.map(esc).join("<br>") + `<br><b>Đang có ${reports.size} báo cáo, ${audios.size} bài đọc.</b>`;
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
  if (!rows.length) return `<p class="sub">Chưa có ai làm lại bài kiểm tra sau ≥ 7 ngày nên chưa có điểm trước/sau.</p>`;
  // Lề trái vừa đủ cho nhãn dài nhất (≈ 7px mỗi ký tự ở cỡ 13px)
  const L = Math.min(W * 0.45, 16 + 7 * Math.max(...rows.map(([c]) => CAT_NAME[c].length))), R = 40, rowH = 34, H = rows.length * rowH + 36, x = (v) => L + ((W - L - R) * v) / 100;
  const grid = [0, 25, 50, 75, 100].map((v) => `<line x1="${x(v)}" x2="${x(v)}" y1="8" y2="${H - 22}" class="pl-grid"/><text x="${x(v)}" y="${H - 6}" class="pl-tick" text-anchor="middle">${v}</text>`).join("");
  const body = rows.map(([c, s], i) => {
    const y = 22 + i * rowH, up = s.delta >= 0;
    return `<g><title>${esc(CAT_NAME[c])}: trước ${s.pre} → sau ${s.post} (${up ? "+" : ""}${s.delta} điểm, ${s.n} người)</title>
      <text x="${L - 10}" y="${y + 4}" text-anchor="end" class="pl-lab">${esc(CAT_NAME[c])}</text>
      <line x1="${x(s.pre)}" x2="${x(s.post)}" y1="${y}" y2="${y}" class="pl-conn"/>
      <circle cx="${x(s.pre)}" cy="${y}" r="6" class="pl-pre"/><circle cx="${x(s.post)}" cy="${y}" r="6" class="pl-post"/>
      <text x="${W - R + 6}" y="${y + 4}" class="pl-val">${up ? "+" : ""}${s.delta}</text>
      <rect x="0" y="${y - rowH / 2}" width="${W}" height="${rowH}" fill="transparent"/></g>`;
  }).join("");
  return `<div class="pl-legend"><span><i class="pl-dot pl-pre"></i>Trước (bài kiểm tra đầu)</span><span><i class="pl-dot pl-post"></i>Sau (lần kiểm tra cuối, cách ≥ 7 ngày)</span></div>
    <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="pl-chart" role="img" aria-label="Điểm trung bình trước và sau theo nhóm lỗi">${grid}${body}</svg>`;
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
  el.innerHTML = `<div class="card"><h2>📊 Tổng quan · ${s.n} người</h2>
    <div class="tiles">
      ${tile("Giữ chân ngày 7", pct(s.retention[7].rate), `${s.retention[7].n} người đủ 7 ngày · mục tiêu ≥ 40% · ${goalIcon(s.goals.d7)}`)}
      ${tile("Giữ chân ngày 28", pct(s.retention[28].rate), `${s.retention[28].n} người đủ 28 ngày`)}
      ${tile("Phút mỗi ngày luyện", num(s.medianMinPerActiveDay, "′"), "trung vị, tính trên ngày có luyện")}
      ${tile("Tăng ở 2 nhóm yếu nhất", s.weakGain == null ? "–" : `${s.weakGain > 0 ? "+" : ""}${s.weakGain}`, `${s.weakGainN} người có điểm sau · mục tiêu ≥ +10 · ${goalIcon(s.goals.weakGain)}`)}
    </div></div>
    <div class="card"><h3>Điểm trước → sau theo nhóm lỗi</h3><div id="dbl"></div>
      <details class="tbl"><summary>Xem bảng số liệu</summary><div class="tblwrap"><table class="htbl"><thead><tr><th>Nhóm</th><th>Số người</th><th>Trước</th><th>Sau</th><th>Thay đổi</th><th>Độ lệch</th><th>% tiến bộ</th></tr></thead><tbody>
      ${Object.entries(s.cats).map(([c, v]) => `<tr><td>${esc(CAT_NAME[c])}</td><td>${v.n}</td><td>${num(v.pre)}</td><td>${num(v.post)}</td><td>${num(v.delta)}</td><td>${num(v.sd)}</td><td>${pct(v.improved)}</td></tr>`).join("")}
      </tbody></table></div></details></div>
    <div class="card"><h3>👥 Từng người</h3><div class="tblwrap"><table class="htbl" id="ptable"><thead><tr><th>Mã</th><th>Theo dõi</th><th>Ngày luyện</th><th>Phút/ngày</th><th>Câu</th><th>2 nhóm yếu nhất</th><th>Tăng</th></tr></thead><tbody>
      ${s.participants.map((p) => `<tr><td>${esc(p.code)}</td><td>${p.observed} ngày</td><td>${p.activeDays}</td><td>${p.minPerActiveDay}′</td><td>${p.answers}</td><td>${p.weakCats.map((c) => esc(CAT_NAME[c])).join(", ")}</td><td>${num(p.weakGain)}</td></tr>`).join("")}
      </tbody></table></div>
      <div class="row" style="justify-content:flex-start"><button class="ghost" id="csv1">⬇️ Xuất CSV từng người</button></div></div>
    <div class="card"><h3>🩺 Lỗi gặp nhiều nhất (cả nhóm)</h3>${s.topErrors.length ? s.topErrors.map(([k, n]) => `<div class="stage"><span>${esc(k)}</span><b>${n} lần</b></div>`).join("") : `<p class="sub">Chưa có.</p>`}</div>`;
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
  for (const [code, a] of audios) for (const it of a.manifest.items) items.push({ code, ...it, url: a.urls[it.file], rating: ratings[`${code}/${it.file}`] ?? null });
  const ag = agreement(items);
  el.innerHTML = `<div class="card"><h2>👂 Chấm độ dễ hiểu</h2>
    <p class="sub">Nghe từng câu và chấm <b>1–9</b>: 1 = không hiểu được, 9 = hiểu ngay, rất rõ. Chấm theo cảm nhận của người nghe, không nhìn điểm máy. Điểm chấm được lưu trên trình duyệt này.</p>
    ${[...audios].map(([code, a]) => `<h3>Mã ${esc(code)}</h3>${a.manifest.items.map((it) => { const k = `${code}/${it.file}`;
      return `<div class="rate" data-k="${esc(k)}"><div class="rtext"><b>${it.i}.</b> ${esc(it.text)} <small class="sub">· ${esc(CAT_NAME[it.cat] || "Tổng hợp")}</small></div>
        ${a.urls[it.file] ? `<audio controls preload="none" src="${a.urls[it.file]}"></audio>` : `<span class="sub">thiếu file âm thanh</span>`}
        <div class="scale" role="radiogroup" aria-label="Mức dễ hiểu câu ${it.i}">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<label><input type="radio" name="${esc(k)}" value="${n}" ${ratings[k] === n ? "checked" : ""}><span>${n}</span></label>`).join("")}</div></div>`; }).join("")}`).join("")}
    </div>
    <div class="card" id="agree"><h3>🎯 Máy chấm có khớp người nghe không?</h3>
      <p class="sub">Người nghe chấm ≥ ${OK_RATING} coi là "dễ hiểu". Máy "báo sai" khi điểm dưới ngưỡng. <b>Báo nhầm</b> = máy báo sai câu người nghe thấy dễ hiểu (gây nản, mục tiêu < ${MAX_FALSE_ALARM * 100}%). <b>Bỏ sót</b> = máy cho qua câu khó hiểu.</p>
      <p>Đã chấm <b>${ag.n}</b> câu có điểm máy (${ag.nGood} dễ hiểu, ${ag.nBad} khó hiểu)${ag.r != null ? ` · tương quan máy–người r = <b>${ag.r}</b>` : ""}.</p>
      ${ag.n ? `<div class="tblwrap"><table class="htbl"><thead><tr><th>Ngưỡng máy</th><th>Báo nhầm</th><th>Bỏ sót</th><th>Khớp</th></tr></thead><tbody>
        ${ag.rows.map((r) => `<tr class="${r.t === ag.recommend ? "best" : ""}"><td>${r.t}${r.t === ag.recommend ? " ⭐" : ""}</td><td>${pct(r.falseAlarm)}</td><td>${pct(r.miss)}</td><td>${pct(r.accuracy)}</td></tr>`).join("")}
        </tbody></table></div>
        <p>${ag.recommend != null ? `Đề xuất ngưỡng <b>${ag.recommend}</b> (game hiện dùng 75 cho "đạt"). Cần ít nhất vài chục câu từ nhiều học sinh để tin cậy.` : `Chưa có ngưỡng nào giữ báo nhầm dưới ${MAX_FALSE_ALARM * 100}%.`}</p>` : ""}
      <div class="row" style="justify-content:flex-start"><button class="ghost" id="csv2">⬇️ Xuất CSV điểm người nghe</button></div></div>`;
  el.querySelectorAll(".rate input").forEach((inp) => (inp.onchange = () => {
    ratings[inp.name] = +inp.value; saveRatings();
    const keep = scrollY; renderRating(); scrollTo(0, keep);
  }));
  $("#csv2").onclick = () => download(toCSV([["ma", "cau", "nhom", "cau_doc", "bo_cham", "diem_may", "diem_nguoi_nghe", "loi_may_phat_hien"],
    ...items.map((it) => [it.code, it.i, it.cat, it.text, it.scorer, it.score, ratings[`${it.code}/${it.file}`] ?? "", (it.errs || []).join("; ")])]), "thi-diem-diem-nguoi-nghe.csv");
}
window.__pilot = { reports, audios }; // để kiểm thử
