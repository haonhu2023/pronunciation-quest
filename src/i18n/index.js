// Đa ngôn ngữ kiểu gettext: câu tiếng Việt trong code chính là khóa; ngôn ngữ khác tra từ điển.
// Ngôn ngữ được chọn MỘT lần khi tải trang (đổi ngôn ngữ = tải lại trang), nên dịch được cả hằng số cấp module.
import EN from "./en.js";

export const LANGS = { vi: "Tiếng Việt", en: "English" };
const DICTS = { en: EN };
// Hồ sơ tiếng mẹ đẻ: vi = người Việt (bộ lỗi riêng), intl = người học quốc tế (Lingua Franca Core)
export const L1S = ["vi", "intl", "east", "zh", "es"];
// Hồ sơ gợi ý theo ngôn ngữ của máy: ja/ko → Nhật–Hàn, zh → Trung, es/pt → Tây Ban Nha–Bồ Đào Nha
export function l1FromNav(nav = "") {
  if (/^vi\b/i.test(nav)) return "vi";
  if (/^(ja|ko)\b/i.test(nav)) return "east";
  if (/^zh\b/i.test(nav)) return "zh";
  if (/^(es|pt)\b/i.test(nav)) return "es";
  return "intl";
}
const navLang = () => (typeof navigator !== "undefined" && ((navigator.languages && navigator.languages[0]) || navigator.language)) || "";

function readSettings() {
  try { return (JSON.parse(localStorage.getItem("pq-save-v3")) || {}).settings || {}; } catch { return {}; }
}
export function detectLang() {
  if (typeof document === "undefined") return "vi"; // Node (unit test): tiếng Việt
  const st = readSettings();
  if (LANGS[st.lang]) return st.lang;
  const nav = (navigator.languages && navigator.languages[0]) || navigator.language || "";
  return /^vi\b/i.test(nav) ? "vi" : "en";
}
export let LANG = detectLang();
// Hồ sơ mặc định theo ngôn ngữ (người dùng đổi được trong Cài đặt)
export function detectL1() {
  if (typeof document === "undefined") return LANG === "vi" ? "vi" : "intl";
  const st = readSettings();
  if (L1S.includes(st.l1)) return st.l1;
  const g = l1FromNav(navLang());
  return LANG === "vi" ? "vi" : g === "vi" ? "intl" : g;
}
export let L1 = detectL1();
// Chỉ dùng cho kiểm thử
export function setLang(l, l1) { LANG = l; L1 = l1 || (l === "vi" ? "vi" : "intl"); }

export const MISSING = new Set();
export const fmt = (s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m)) : s);
// Chữ không có dấu tiếng Việt (TH → T, /θ/, tên riêng…) giữ nguyên ở mọi ngôn ngữ
const VI_RE = /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i;
// …trừ vài chữ tiếng Việt tình cờ không có dấu: vẫn phải dịch (nếu không giao diện tiếng Anh hiện "🔊 Nghe", "Tham gia")
export const VI_PLAIN = new Set(["Nghe", "Tham gia", "nhanh", "Sau", "{n}/3 sao", "{a}/{n} level · {s}★", "Qua level {n}!", "{n} xu", "xu", "Tai nghe"]);
export const hasVi = (s) => VI_RE.test(s) || VI_PLAIN.has(s);
export function t(s, vars) {
  let r = s;
  if (LANG !== "vi" && hasVi(s)) {
    const d = DICTS[LANG];
    if (d && Object.prototype.hasOwnProperty.call(d, s)) r = d[s];
    else MISSING.add(s);
  }
  return fmt(r, vars);
}
// Dịch sâu mọi chuỗi trong một đối tượng dữ liệu (bỏ qua khóa trong `skip`)
export function tx(o, skip = []) {
  if (typeof o === "string") return t(o);
  if (Array.isArray(o)) return o.map((x) => tx(x, skip));
  if (o && typeof o === "object") {
    const r = {};
    for (const k in o) r[k] = skip.includes(k) ? o[k] : tx(o[k], skip);
    return r;
  }
  return o;
}
// Trong tiếng Việt, hiện nghĩa tiếng Việt; ngôn ngữ khác không cần nghĩa dịch của câu tiếng Anh
export const gloss = (vi) => (LANG === "vi" ? vi : "");
