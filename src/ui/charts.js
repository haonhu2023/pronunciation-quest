// Thẻ tiến bộ (stat tile): tên nhóm · điểm hiện tại · thay đổi so với mốc đầu (▲/▼ + số có dấu) · sparkline.
import { t } from "../i18n/index.js";
// Một chuỗi mỗi thẻ nên không cần chú giải; số liệu đầy đủ có ở bảng bên dưới (tooltip chỉ để bổ sung).
import { esc } from "../engine/util.js";

const W = 160, H = 48, PAD = 6;
const ACCENT = "#38bdf8", TRACK = "#334155";
const fmtDay = (d) => { const [, m, dd] = d.split("-"); return `${+dd}/${+m}`; };

// Miền trục y cho sparkline: theo dữ liệu, rộng ít nhất 30 điểm (để dao động nhỏ không bị phóng đại), trong 0–100
export function yDomain(vals, minSpan = 30) {
  let lo = Math.min(...vals), hi = Math.max(...vals);
  const pad = Math.max(0, (minSpan - (hi - lo)) / 2);
  lo -= pad; hi += pad;
  if (lo < 0) { hi -= lo; lo = 0; }
  if (hi > 100) { lo -= hi - 100; hi = 100; }
  return [Math.max(0, lo), Math.min(100, hi)];
}
// Sparkline: thể hiện hình dạng xu hướng (mức điểm đọc ở con số lớn); điểm hiện tại là chấm ≥ 8px
export function sparkline(points, label) {
  if (!points.length) return "";
  const [lo, hi] = yDomain(points.map((p) => p.v));
  const x = (i) => (points.length === 1 ? W - PAD : PAD + (i * (W - 2 * PAD)) / (points.length - 1));
  const y = (v) => PAD + ((hi - v) * (H - 2 * PAD)) / (hi - lo);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`).join(" ");
  const last = points[points.length - 1];
  const dots = points.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="10" fill="transparent"><title>${fmtDay(p.d)}: ${t("{n} điểm", { n: p.v })}</title></circle>`).join("");
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="${esc(label)}: ${points.map((p) => p.v).join(", ")}">
    <line x1="${PAD}" x2="${W - PAD}" y1="${y(points[0].v).toFixed(1)}" y2="${y(points[0].v).toFixed(1)}" style="stroke:var(--track,${TRACK})" stroke-width="1"><title>${t("Mốc đầu: {n} điểm", { n: points[0].v })}</title></line>
    ${points.length > 1 ? `<path d="${line}" fill="none" style="stroke:var(--pri,${ACCENT})" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>` : ""}
    <circle cx="${x(points.length - 1).toFixed(1)}" cy="${y(last.v).toFixed(1)}" r="4" style="fill:var(--pri,${ACCENT});stroke:var(--ring,#0f172a)" stroke-width="2"/>
    ${dots}
  </svg>`;
}

// p: kết quả progressSince (có thể null)
export function progressTile(name, icon, p, points) {
  const v = p ? p.to : null;
  const delta = !p || p.points < 2 ? `<span class="dl flat">${t("mới đo 1 lần")}</span>`
    : p.delta > 0 ? `<span class="dl up">▲ +${p.delta}</span>`
    : p.delta < 0 ? `<span class="dl down">▼ ${p.delta}</span>` : `<span class="dl flat">■ 0</span>`;
  return `<div class="tile" tabindex="0">
    <div class="tl">${icon} ${esc(name)}</div>
    <div class="tv">${v == null ? "–" : v}<small>${v == null ? "" : "/100"}</small></div>
    <div class="td">${v == null ? `<span class="dl flat">${t("chưa có dữ liệu")}</span>` : `${delta}${p.points >= 2 ? ` <small>${t("từ {d}", { d: fmtDay(p.fromDay) })}</small>` : ""}`}</div>
    ${sparkline(points, name)}
  </div>`;
}

// Bảng số liệu: mỗi hàng một ngày, mỗi cột một nhóm
export function historyTable(hist, cats, names) {
  const rows = hist.slice(-30).reverse();
  return `<div class="tblwrap"><table class="htbl"><thead><tr><th>${t("Ngày")}</th>${cats.map((c) => `<th>${esc(names[c])}</th>`).join("")}</tr></thead>
    <tbody>${rows.map((h) => `<tr><td>${fmtDay(h.d)}</td>${cats.map((c) => `<td>${h.skill[c] ?? "–"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
