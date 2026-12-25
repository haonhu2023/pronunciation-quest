// Chuyển phiên âm CMUdict (ARPAbet) sang IPA theo quy ước của game (giống từ điển cho người học, giọng Mỹ):
// iː ɪ uː ʊ e æ ʌ ə ɑː ɔː ɜːr ər eɪ aɪ ɔɪ aʊ oʊ; ˈ trọng âm chính, ˌ trọng âm phụ (chỉ với từ ≥ 2 âm tiết).
// Chỉ dùng khi phát triển (build dữ liệu, test), không đưa vào app.
import { dictionary } from "cmu-pronouncing-dictionary";
import { PRON_OVERRIDES } from "./lists.mjs";

const VOWEL = { AA: "ɑː", AE: "æ", AO: "ɔː", AW: "aʊ", AY: "aɪ", EH: "e", EY: "eɪ", IH: "ɪ", IY: "iː", OW: "oʊ", OY: "ɔɪ", UH: "ʊ", UW: "uː" };
const CONS = { B: "b", CH: "tʃ", D: "d", DH: "ð", F: "f", G: "ɡ", HH: "h", JH: "dʒ", K: "k", L: "l", M: "m", N: "n", NG: "ŋ",
  P: "p", R: "r", S: "s", SH: "ʃ", T: "t", TH: "θ", V: "v", W: "w", Y: "j", Z: "z", ZH: "ʒ" };
// Phụ âm đầu hợp lệ của tiếng Anh (để đặt dấu trọng âm đúng chỗ ngắt âm tiết)
const ONSETS = new Set(["P L", "P R", "B L", "B R", "T R", "D R", "K L", "K R", "G L", "G R", "F L", "F R", "TH R", "SH R",
  "S P", "S T", "S K", "S M", "S N", "S L", "S W", "T W", "D W", "K W", "G W", "P Y", "B Y", "K Y", "F Y", "M Y", "V Y", "HH Y",
  "S P R", "S T R", "S K R", "S P L", "S K W", "S K Y", "S P Y"]);

export function arpa(word) {
  const w = word.toLowerCase().replace(/[’]/g, "'");
  return (PRON_OVERRIDES[w] && PRON_OVERRIDES[w][0]) || dictionary[w] || null;
}
// Từ đồng âm trong CMUdict (missed → mist, right → write): máy ghi chữ nào cũng là đọc đúng. Từ một âm tiết thì bỏ qua số trọng âm.
const soundKey = (a) => (a.match(/\d/g) || []).length === 1 ? a.replace(/\d/, "") : a;
// Chỉ lấy cách đọc chính: cách đọc phụ gộp cả lỗi cần bắt (base ~ bass, will ~ we'll). Ngoại lệ là hai từ đọc hai kiểu thật.
const HETERONYMS = new Set(["read", "lead"]);
let bySound = null;
export function homophones(word) {
  if (!bySound) {
    bySound = new Map();
    for (const [w, a] of Object.entries(dictionary)) {
      const m = w.match(/^([a-z']+)(\(\d\))?$/), k = soundKey(a);
      if (m && (!m[2] || HETERONYMS.has(m[1]))) bySound.set(k, (bySound.get(k) || new Set()).add(m[1]));
    }
  }
  const w = word.toLowerCase(), a = arpa(w);
  return a ? [...(bySound.get(soundKey(a)) || [])].filter((x) => x !== w).sort() : [];
}
const isV = (t) => /\d$/.test(t);
function vowelIPA(t) {
  const base = t.slice(0, -1), s = t.slice(-1);
  if (base === "AH") return s === "0" ? "ə" : "ʌ";
  if (base === "ER") return s === "0" ? "ər" : "ɜːr";
  if (base === "IY" && s === "0") return "i";
  if (base === "UW" && s === "0") return "u";
  return VOWEL[base];
}
// Vị trí bắt đầu âm tiết của nguyên âm ở chỉ số vi (lùi qua các phụ âm tạo thành phụ âm đầu hợp lệ dài nhất)
function onsetStart(tokens, vi) {
  let j = vi;
  while (j > 0 && !isV(tokens[j - 1])) j--;
  const cons = tokens.slice(j, vi);
  for (let k = 0; k < cons.length; k++) {
    const cand = cons.slice(k);
    if (cand.length === 1 ? cand[0] !== "NG" : ONSETS.has(cand.join(" "))) return j + k;
  }
  return vi;
}
export function toIPA(arpaStr) {
  // "ER0" đứng ngay trước nguyên âm thì /r/ thuộc âm tiết sau: correct K ER0 EH1 K T → /kəˈrekt/
  const tokens = arpaStr.trim().split(/\s+/).flatMap((t, i, all) => (t === "ER0" && isV(all[i + 1] || "") ? ["AH0", "R"] : [t]));
  const vowels = tokens.map((t, i) => (isV(t) ? i : -1)).filter((i) => i >= 0);
  const marks = new Map();
  if (vowels.length > 1) for (const vi of vowels) {
    const s = tokens[vi].slice(-1);
    if (s === "1" || s === "2") marks.set(onsetStart(tokens, vi), s === "1" ? "ˈ" : "ˌ");
  }
  return "/" + tokens.map((t, i) => (marks.get(i) || "") + (isV(t) ? vowelIPA(t) : CONS[t])).join("") + "/";
}
export const ipaOf = (word) => { const a = arpa(word); return a ? toIPA(a) : null; };
// Số âm tiết và vị trí trọng âm chính (0-based) theo CMUdict
export function stressInfo(word) {
  const a = arpa(word);
  if (!a) return null;
  const v = a.split(" ").filter(isV);
  return { syllables: v.length, primary: v.findIndex((t) => t.endsWith("1")) };
}
// Cách đọc đuôi -ed / -s theo âm cuối trong CMUdict
export function endingOf(word, kind) {
  const a = arpa(word);
  if (!a) return null;
  const t = a.split(" "), last = t[t.length - 1], prev = t[t.length - 2] || "";
  if (kind === "ed") return /^(AH0|IH0)$/.test(prev) && last === "D" ? "/ɪd/" : last === "T" ? "/t/" : last === "D" ? "/d/" : null;
  return /^(AH0|IH0)$/.test(prev) && last === "Z" ? "/ɪz/" : last === "S" ? "/s/" : last === "Z" ? "/z/" : null;
}
// Từ trong câu (bỏ dấu câu); có trong CMUdict không
export const sentenceWords = (s) => s.toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
export const known = (w) => !!arpa(w);
