// Nghe nhiều giọng (HVPT – high variability phonetic training): mỗi lần nghe đổi giọng/tốc độ
// giúp người học nhận ra âm trong nhiều cách nói khác nhau, thay vì quen tai với một giọng duy nhất.
import { t, LANG } from "../i18n/index.js";
const ACCENTS_VI = {
  "en-US": "Anh-Mỹ", "en-GB": "Anh-Anh", "en-AU": "Anh-Úc", "en-CA": "Anh-Canada",
  "en-IN": "Anh-Ấn", "en-IE": "Anh-Ireland", "en-NZ": "Anh-New Zealand", "en-ZA": "Anh-Nam Phi"
};
const ACCENTS_EN = { "en-US": "US", "en-GB": "UK", "en-AU": "Australian", "en-CA": "Canadian", "en-IN": "Indian", "en-IE": "Irish", "en-NZ": "New Zealand", "en-ZA": "South African" };
export const ACCENTS = LANG === "vi" ? ACCENTS_VI : ACCENTS_EN;
export const RATES = [0.6, 0.75, 0.9];
const PITCHES = [0.9, 1, 1.15];
const normLang = (l = "") => l.replace("_", "-").replace(/^(\w\w)-(\w\w).*$/, (_, a, b) => `${a.toLowerCase()}-${b.toUpperCase()}`);

// Lọc giọng tiếng Anh có giọng vùng biết tên
export const englishVoices = (voices) => voices.filter((v) => ACCENTS[normLang(v.lang)]);

// Chọn một biến thể nghe. Có ≥ 2 giọng thì đổi giọng; chỉ 1 giọng thì đổi cao độ để vẫn có độ biến thiên.
export function pickVariant(voices, rand = Math.random) {
  const pool = englishVoices(voices);
  const pick = (a) => a[Math.min(a.length - 1, Math.floor(rand() * a.length))];
  const voice = pool.length ? pick(pool) : null;
  const rate = pick(RATES);
  const pitch = pool.length >= 2 ? 1 : pick(PITCHES);
  const accent = voice ? ACCENTS[normLang(voice.lang)] : ACCENTS["en-US"];
  const speed = rate <= 0.6 ? t("chậm") : rate >= 0.9 ? t("nhanh") : t("vừa");
  return { voice, rate, pitch, label: t("Giọng {a} · {s}", { a: accent, s: speed }) };
}
