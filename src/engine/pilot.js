// Thí điểm: nhật ký theo ngày, báo cáo ẩn danh (không tên, không âm thanh), bài đọc 10 câu cố định.
import { WORLDS } from "../data/worlds.js";
import { dayStr } from "./util.js";
import { t } from "../i18n/index.js";

export const REPORT_KIND = "pq-pilot-report", AUDIO_KIND = "pq-pilot-audio", REPORT_V = 1;
export const DAYLOG_MAX = 120;
// Mã người tham gia: chữ, số, gạch ngang/dưới, 2–24 ký tự (không dùng tên thật)
export const validCode = (c) => typeof c === "string" && /^[A-Za-z0-9_-]{2,24}$/.test(c);

// Nhật ký ngày: cộng dồn theo sự kiện (gọi từ emit)
export function logDay(save, type, data = {}, now = Date.now()) {
  const d = dayStr(now), L = save.daylog;
  let e = L[L.length - 1];
  if (!e || e.d !== d) { e = { d, secs: 0, answers: 0, correct: 0, modes: {} }; L.push(e); if (L.length > DAYLOG_MAX) L.splice(0, L.length - DAYLOG_MAX); }
  if (type === "answer") { e.answers++; if (data.score >= 75) e.correct++; }
  else if (type === "time") e.secs += Math.max(0, Math.min(120, data.secs || 0));
  else e.modes[type] = (e.modes[type] || 0) + 1;
}

// Báo cáo ẩn danh để giáo viên tổng hợp
export function buildReport(save, version, now = new Date()) {
  const ph = {};
  for (const [p, o] of Object.entries(save.ph || {})) if (o.n) ph[p] = { n: o.n, avg: Math.round(o.sum / o.n) };
  return {
    app: "pronunciation-quest", kind: REPORT_KIND, v: REPORT_V, version,
    code: save.pilot.code, joined: save.pilot.joined, exported: now.toISOString(),
    diag: save.diag, hist: save.hist, daylog: save.daylog,
    errs: save.errs, ph, streak: save.streak, activeDays: save.daylog.filter((e) => e.answers > 0 || e.secs > 0).length
  };
}
export function parseReport(text) {
  let o;
  try { o = JSON.parse(text); } catch (e) { throw new Error(t("Không phải JSON")); }
  if (!o || o.kind !== REPORT_KIND) throw new Error(t("Không phải báo cáo thí điểm của Pronunciation Quest"));
  if (!validCode(o.code)) throw new Error(t("Mã người tham gia không hợp lệ"));
  for (const k of ["hist", "daylog"]) if (!Array.isArray(o[k])) throw new Error(t("Báo cáo thiếu {k}", { k }));
  return o;
}

// Bài đọc thí điểm: câu đầu tiên của mỗi thế giới (8 nhóm lỗi ban đầu) + 2 câu Boss tổng hợp → 10 câu cố định.
// Giữ cố định danh sách nhóm để bài đọc trước/sau của một đợt thí điểm luôn so sánh được, kể cả khi thêm thế giới mới.
export const PILOT_CATS = ["final", "ending", "cluster", "lrn", "sh", "vowel", "th", "stress", "mix"];
export function pilotSentences() {
  const out = [];
  for (const w of WORLDS.filter((x) => PILOT_CATS.includes(x.cat))) {
    const take = w.cat === "mix" ? 2 : 1;
    w.sentences.slice(0, take).forEach((d) => out.push({ type: "sent", d, cat: w.cat, w: w.id }));
  }
  return out;
}
