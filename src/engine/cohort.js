// Tổng hợp thí điểm (thuần, test được bằng Node): giữ chân, thời gian luyện, điểm trước/sau, độ khớp máy–người nghe.
import { CAT_NAME } from "./game.js";

const DAY = 864e5;
const toT = (d) => Date.parse(`${d}T12:00:00Z`);
export const daysBetween = (a, b) => Math.round((toT(b) - toT(a)) / DAY);
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
export function median(a) {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
const sd = (a) => { if (a.length < 2) return null; const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
const r1 = (x) => (x == null ? null : Math.round(x * 10) / 10);

const active = (e) => e.answers > 0 || e.secs > 0;
const startDay = (r) => r.joined || (r.daylog.find(active) || r.daylog[0] || {}).d || r.diag;
// exported theo giờ UTC, daylog theo giờ máy: lấy ngày muộn hơn để không thiếu một ngày khi xuất vào buổi sáng ở Việt Nam
const endDay = (r) => [r.exported ? r.exported.slice(0, 10) : "", (r.daylog[r.daylog.length - 1] || {}).d || ""].sort()[1] || undefined;

// Điểm trước (mốc đầu) và sau (mốc cuối cách mốc đầu ≥ minGap ngày) của một nhóm
export function prePost(r, cat, minGap = 7) {
  const s = r.hist.filter((h) => h.skill && h.skill[cat] != null);
  if (!s.length) return null;
  const pre = s[0], last = s[s.length - 1];
  if (daysBetween(pre.d, last.d) < minGap) return { pre: pre.skill[cat], post: null };
  return { pre: pre.skill[cat], post: last.skill[cat] };
}

// Phân tích từng người
export function participant(r) {
  const start = startDay(r), end = endDay(r), act = r.daylog.filter(active);
  const secs = r.daylog.reduce((n, e) => n + (e.secs || 0), 0);
  const cats = {};
  for (const c of Object.keys(CAT_NAME)) { const p = prePost(r, c); if (p) cats[c] = p; }
  // 2 nhóm yếu nhất theo điểm trước
  const weak = Object.entries(cats).sort((a, b) => a[1].pre - b[1].pre).slice(0, 2);
  const weakGains = weak.filter(([, p]) => p.post != null).map(([, p]) => p.post - p.pre);
  const lastActive = act.length ? act[act.length - 1].d : null;
  return {
    code: r.code, start, end, observed: start && end ? daysBetween(start, end) : 0,
    activeDays: act.length, minutes: Math.round(secs / 60), minPerActiveDay: act.length ? r1(secs / 60 / act.length) : 0,
    lastActiveDay: lastActive && start ? daysBetween(start, lastActive) : null,
    answers: act.reduce((n, e) => n + e.answers, 0), cats,
    weakCats: weak.map(([c]) => c), weakGain: weakGains.length ? r1(mean(weakGains)) : null
  };
}

// Tổng hợp nhóm. Giữ chân ngày k = tỉ lệ người còn luyện vào ngày thứ k trở đi, chỉ tính người đã theo dõi đủ k ngày.
export function summarize(reports) {
  const ps = reports.map(participant);
  const retention = {};
  for (const k of [1, 7, 28]) {
    const elig = ps.filter((p) => p.observed >= k);
    retention[k] = { n: elig.length, rate: elig.length ? elig.filter((p) => p.lastActiveDay != null && p.lastActiveDay >= k).length / elig.length : null };
  }
  const cats = {};
  for (const c of Object.keys(CAT_NAME)) {
    const pairs = ps.map((p) => p.cats[c]).filter((x) => x && x.post != null);
    const deltas = pairs.map((x) => x.post - x.pre);
    cats[c] = { n: pairs.length, pre: r1(mean(pairs.map((x) => x.pre))), post: r1(mean(pairs.map((x) => x.post))),
      delta: r1(mean(deltas)), sd: r1(sd(deltas)), improved: pairs.length ? deltas.filter((d) => d > 0).length / pairs.length : null };
  }
  const errs = {};
  for (const r of reports) for (const [k, n] of Object.entries(r.errs || {})) errs[k] = (errs[k] || 0) + n;
  const weak = ps.map((p) => p.weakGain).filter((x) => x != null);
  const weakGain = r1(mean(weak));
  return {
    n: ps.length, participants: ps, retention, cats,
    medianMinPerActiveDay: r1(median(ps.map((p) => p.minPerActiveDay))),
    weakGain, weakGainN: weak.length,
    topErrors: Object.entries(errs).sort((a, b) => b[1] - a[1]).slice(0, 8),
    // So với mục tiêu thành công của kế hoạch thí điểm
    goals: {
      weakGain: weakGain == null ? null : weakGain >= 10,
      d7: retention[7].rate == null ? null : retention[7].rate >= 0.4
    }
  };
}

// ---------- Độ khớp máy chấm – người nghe ----------
// items: [{score: điểm máy 0–100, rating: điểm "dễ hiểu" 1–9}]; người nghe coi là dễ hiểu khi rating ≥ OK_RATING.
// Máy "báo sai" khi score < ngưỡng. Báo nhầm = máy báo sai câu mà người nghe thấy dễ hiểu; bỏ sót = ngược lại.
export const OK_RATING = 6, THRESHOLDS = [50, 55, 60, 65, 70, 75, 80], MAX_FALSE_ALARM = 0.15;
export function agreement(items, thresholds = THRESHOLDS) {
  const valid = items.filter((x) => x.score != null && x.rating != null);
  const good = valid.filter((x) => x.rating >= OK_RATING), bad = valid.filter((x) => x.rating < OK_RATING);
  const rows = thresholds.map((t) => {
    const fa = good.length ? good.filter((x) => x.score < t).length / good.length : null;
    const miss = bad.length ? bad.filter((x) => x.score >= t).length / bad.length : null;
    const acc = valid.length ? valid.filter((x) => (x.score >= t) === (x.rating >= OK_RATING)).length / valid.length : null;
    return { t, falseAlarm: fa, miss, accuracy: acc };
  });
  // Đề xuất: ngưỡng có độ chính xác cao nhất trong các ngưỡng giữ báo nhầm < 15%
  const ok = rows.filter((r) => r.falseAlarm != null && r.falseAlarm < MAX_FALSE_ALARM);
  const best = ok.sort((a, b) => b.accuracy - a.accuracy || b.t - a.t)[0] || null;
  return { n: valid.length, nGood: good.length, nBad: bad.length, rows: rows.sort((a, b) => a.t - b.t), recommend: best ? best.t : null, r: pearson(valid) };
}
function pearson(v) {
  if (v.length < 3) return null;
  const mx = mean(v.map((x) => x.score)), my = mean(v.map((x) => x.rating));
  let sxy = 0, sxx = 0, syy = 0;
  for (const { score: x, rating: y } of v) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }
  return sxx && syy ? Math.round((sxy / Math.sqrt(sxx * syy)) * 100) / 100 : null;
}

// CSV (dấu phẩy, có ngoặc kép khi cần)
export function toCSV(rows) {
  const q = (v) => { const s = v == null ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return rows.map((r) => r.map(q).join(",")).join("\n") + "\n";
}
