// Từ khóa lỗi (do analyze() hoặc interpret() sinh ra) suy ra âm đúng và âm người học đã phát ra,
// để hiện hình khẩu hình so sánh. Trả về null với lỗi không gắn với một âm cụ thể.
const BY_KEY = {
  "TH → T": ["θ", "t"], "TH → D": ["ð", "d"], "TH → S": ["θ", "s"], "TH → F": ["θ", "f"], "TH → Z": ["ð", "z"],
  "SH → S": ["ʃ", "s"], "S → SH": ["s", "ʃ"], "CH → SH": ["tʃ", "ʃ"], "J → CH": ["dʒ", "tʃ"],
  "Z → S": ["z", "s"], "S → Z": ["s", "z"],
  "R → L": ["r", "l"], "L → R": ["l", "r"], "L → N": ["l", "n"], "N → L": ["n", "l"],
  "V → W": ["v", "w"], "V → B": ["v", "b"], "W → V": ["w", "v"], "V → F": ["v", "f"],
  "F → P": ["f", "p"], "P → F": ["p", "f"], "P → B": ["p", "b"], "B → P": ["b", "p"],
  "Nguyên âm dài → ngắn": ["iː", "ɪ"], "Nguyên âm ngắn → dài": ["ɪ", "iː"],
  "Bỏ âm cuối": ["t", null], "Bỏ đuôi -ed": ["t", null], "Bỏ đuôi -s": ["s", null]
};
// Lỗi chỉ có lời khuyên bằng chữ (không gắn với một âm)
export const TEXT_ONLY = new Set(["Thêm /s/ thừa", "-ed đọc thành /ɪd/", "Chèn nguyên âm vào cụm", "Bỏ phụ âm trong cụm", "Sai trọng âm", "Bỏ sót từ", "Đọc đều đều", "Ngắt hơi sai chỗ", "Nguyên âm đôi → đơn", "/ɜː/ → nguyên âm khác", "Âm cuối hữu thanh → vô thanh", "Âm cuối vô thanh → hữu thanh"]);

// ipa: phiên âm của từ đang đọc (nếu biết), để chọn đúng biến thể, ví dụ "this" là /ð/ chứ không phải /θ/
// Âm cuối của một phiên âm IPA, ví dụ /maʊθ/ → θ, /dɑːɡz/ → z, /tʃeɪndʒ/ → dʒ
export function lastPhone(ipa) {
  const m = ipa.replace(/[\/ˈˌ]/g, "").match(/(tʃ|dʒ|[^ː])ː?$/);
  return m ? m[1] : null;
}
export const FINAL_KEYS = new Set(["Bỏ âm cuối", "Bỏ đuôi -ed", "Bỏ đuôi -s"]);
// Âm (gần đúng) của phần chữ cuối bị mất, khi không có phiên âm: "top" → p, "th" → θ, "ck" → k, "se" → s
const LETTER_PHONE = { th: "θ", sh: "ʃ", ch: "tʃ", ng: "ŋ", ck: "k", ph: "f", gh: "f", dge: "dʒ", ge: "dʒ", x: "s",
  p: "p", b: "b", t: "t", d: "d", k: "k", c: "k", g: "ɡ", f: "f", v: "v", s: "s", z: "z", l: "l", m: "m", n: "n", r: "r" };
export function phoneOfLetters(lost = "") {
  const w = lost.toLowerCase().replace(/e$/, (m) => (/(dg|g)e$/.test(lost) ? m : ""));
  for (const n of [3, 2, 1]) { const tail = w.slice(-n); if (LETTER_PHONE[tail]) return LETTER_PHONE[tail]; }
  return null;
}
export function phonesFromError(key, ipa = "", lost = "") {
  if (!key) return null;
  // Bỏ âm cuối: vẽ đúng âm cuối của từ đang đọc (theo phiên âm; không có thì đoán từ chữ bị mất)
  if (FINAL_KEYS.has(key) && ipa && lastPhone(ipa)) return { target: lastPhone(ipa), produced: null };
  if (FINAL_KEYS.has(key) && phoneOfLetters(lost)) return { target: phoneOfLetters(lost), produced: null };
  if (BY_KEY[key]) {
    let [target, produced] = BY_KEY[key];
    const swap = { "θ": "ð", "ð": "θ" }[target];
    if (swap && ipa.includes(swap) && !ipa.includes(target)) target = swap;
    // Nguyên âm dài/ngắn: pool, book là cặp /uː/–/ʊ/, không phải /iː/–/ɪ/ (theo phiên âm của từ)
    if (/^Nguyên âm (dài|ngắn) →/.test(key) && !/i/.test(ipa)) {
      if (target === "iː" && /u/.test(ipa)) return { target: "uː", produced: "ʊ" };
      if (target === "ɪ" && !/(^|[^aeɔ])ɪ/.test(ipa) && /(^|[^ao])ʊ/.test(ipa)) return { target: "ʊ", produced: "uː" };
    }
    return { target, produced };
  }
  let m = key.match(/^\/(.+?)\/ → \/(.+?)\/$/);
  if (m) return { target: m[1], produced: m[2] };
  m = key.match(/^Bỏ âm cuối \/(.+?)\/$/) || key.match(/^\/(.+?)\/ chưa chuẩn$/);
  if (m) return { target: m[1], produced: null };
  return null;
}
