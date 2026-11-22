// Từ khóa lỗi (do analyze() hoặc interpret() sinh ra) suy ra âm đúng và âm người học đã phát ra,
// để hiện hình khẩu hình so sánh. Trả về null với lỗi không gắn với một âm cụ thể.
const BY_KEY = {
  "TH → T": ["θ", "t"], "TH → D": ["ð", "d"], "TH → S": ["θ", "s"], "TH → F": ["θ", "f"], "TH → Z": ["ð", "z"],
  "SH → S": ["ʃ", "s"], "S → SH": ["s", "ʃ"], "CH → SH": ["tʃ", "ʃ"], "J → CH": ["dʒ", "tʃ"],
  "Z → S": ["z", "s"], "S → Z": ["s", "z"],
  "R → L": ["r", "l"], "L → R": ["l", "r"], "L → N": ["l", "n"], "N → L": ["n", "l"],
  "V → W": ["v", "w"], "V → B": ["v", "b"],
  "Nguyên âm dài → ngắn": ["iː", "ɪ"], "Nguyên âm ngắn → dài": ["ɪ", "iː"],
  "Bỏ âm cuối": ["t", null], "Bỏ đuôi -ed": ["t", null], "Bỏ đuôi -s": ["s", null]
};
// Lỗi chỉ có lời khuyên bằng chữ (không gắn với một âm)
export const TEXT_ONLY = new Set(["Thêm /s/ thừa", "-ed đọc thành /ɪd/", "Chèn nguyên âm vào cụm", "Bỏ phụ âm trong cụm", "Sai trọng âm", "Bỏ sót từ", "Đọc đều đều"]);

// ipa: phiên âm của từ đang đọc (nếu biết), để chọn đúng biến thể, ví dụ "this" là /ð/ chứ không phải /θ/
export function phonesFromError(key, ipa = "") {
  if (!key) return null;
  if (BY_KEY[key]) {
    let [target, produced] = BY_KEY[key];
    const swap = { "θ": "ð", "ð": "θ" }[target];
    if (swap && ipa.includes(swap) && !ipa.includes(target)) target = swap;
    return { target, produced };
  }
  let m = key.match(/^\/(.+?)\/ → \/(.+?)\/$/);
  if (m) return { target: m[1], produced: m[2] };
  m = key.match(/^Bỏ âm cuối \/(.+?)\/$/) || key.match(/^\/(.+?)\/ chưa chuẩn$/);
  if (m) return { target: m[1], produced: null };
  return null;
}
