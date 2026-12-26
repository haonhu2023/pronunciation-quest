// 🔧 Sửa ngay: với mỗi lỗi, một cách TỰ KIỂM bằng cảm giác (tay, gương, hơi thở) để người học biết mình đã làm đúng chưa. Thuần.
import { t } from "../i18n/index.js";
import { phonesFromError } from "./err-phone.js";
import { itemKey, PASS } from "./srs.js";
import { WORLDS } from "../data/worlds.js";
import { ARPA } from "../data/arpa.js";
import { ipaOf } from "./phone-score.js";

// Phiên âm của một từ trong câu (câu không kèm IPA), để chỉ đúng âm: this → /ð/, pool → /uː/. Không biết thì "".
export function wordIpa(word) {
  const w = String(word || "").toLowerCase();
  return Object.prototype.hasOwnProperty.call(ARPA, w) ? ARPA[w].split(" ").map((p) => ipaOf(p.replace(/\d/, ""), /0/.test(p) ? 0 : 1)).join("") : "";
}

const throat = () => t("Đặt tay lên cổ: phải thấy rung."), noThroat = () => t("Đặt tay lên cổ: không được rung.");
const puff = () => t("Đưa lòng bàn tay trước miệng: phải thấy hơi bật ra.");
const BY_PHONE = {
  "θ": () => t("Soi gương: phải thấy đầu lưỡi ló ra giữa hai hàm răng."), "ð": () => t("Đầu lưỡi ló ra giữa hai hàm răng, và tay đặt lên cổ thấy rung."),
  "t": puff, "k": puff, "p": puff, "tʃ": puff,
  "d": throat, "g": throat, "b": throat, "z": throat, "ʒ": throat, "dʒ": throat, "s": noThroat, "ʃ": () => t("Môi chu ra như khi suỵt ai đó im lặng."),
  "v": () => t("Răng trên chạm môi dưới, và tay đặt lên cổ thấy rung."), "f": () => t("Răng trên chạm môi dưới, thổi hơi liên tục được 2 giây."),
  "l": () => t("Giữ âm này 2 giây: đầu lưỡi vẫn dính sau răng trên."), "r": () => t("Giữ âm này 2 giây: đầu lưỡi không chạm vào đâu cả."),
  "n": () => t("Bịt mũi lại: âm phải tắc ngay."), "m": () => t("Bịt mũi lại: âm phải tắc ngay."), "ŋ": () => t("Bịt mũi lại: âm phải tắc ngay."),
  "w": () => t("Soi gương: môi tròn như đang huýt sáo."),
  "iː": () => t("Cười nhẹ và đếm thầm một–hai trong lúc kéo dài."), "uː": () => t("Môi tròn và đếm thầm một–hai trong lúc kéo dài."),
  "ɪ": () => t("Đọc thật nhanh, gọn như gõ một nhịp tay."), "ʊ": () => t("Đọc thật nhanh, gọn như gõ một nhịp tay."), "ʌ": () => t("Đọc thật nhanh, gọn như gõ một nhịp tay."),
  "æ": () => t("Soi gương: miệng mở rộng chừng hai ngón tay."), "e": () => t("Miệng chỉ mở chừng một ngón tay.")
};
const ALIAS = { "ɡ": "g", "i": "iː", "u": "uː", "ɛ": "e", "ɹ": "r" };
const BY_KEY = {
  "Âm cuối hữu thanh → vô thanh": () => t("Kéo dài nguyên âm trước nó, tay đặt lên cổ thấy rung tới tận cuối từ."),
  "Âm cuối vô thanh → hữu thanh": () => t("Đọc nguyên âm thật ngắn, và cổ ngừng rung ở âm cuối."),
  "Chèn nguyên âm vào cụm": () => t("Vỗ tay theo từ: mỗi âm tiết một cái, không có cái vỗ nào thừa."),
  "Bỏ phụ âm trong cụm": () => t("Đọc rời từng phụ âm thật chậm, rồi ghép nhanh dần."),
  "-ed đọc thành /ɪd/": () => t("Vỗ tay theo từ: thêm -ed mà số cái vỗ không tăng là đúng."),
  "Nguyên âm đôi → đơn": () => t("Soi gương: miệng phải chuyển động trong lúc đọc nguyên âm."),
  "/ɜː/ → nguyên âm khác": () => t("Giữ âm này 2 giây: môi thả lỏng và đứng yên.")
};
// Trả về {check, target} hoặc null khi không có cách tự kiểm chắc chắn cho lỗi này
export function fixFor(err, ipa = "") {
  if (!err || !err.key) return null;
  const ph = phonesFromError(err.key, ipa, err.lost), target = ph && ph.target;
  const f = BY_KEY[err.key] || (target && BY_PHONE[ALIAS[target] || target]);
  return f ? { check: f(), target: target || null } : null;
}
// Từ từng đọc sai mà nay đã nhớ: có trong nhật ký lỗi, và đã đọc đúng lại ở ít nhất một lần ôn CÁCH NGÀY (hộp 3 trở lên), lần gần nhất vẫn đạt.
// Đọc sai rồi đúng ngay trong cùng buổi thì chưa tính.
export function fixedWords(save) {
  const wrong = new Set((save.errLog || []).map((e) => (e && e.word ? e.word.toLowerCase() : "")).filter(Boolean)), out = [];
  for (const w of WORLDS) for (const d of w.words || []) {
    const r = save.srs[itemKey({ type: "word", d, w: w.id })];
    if (r && r.b >= 3 && r.s >= PASS && wrong.has(d[0].toLowerCase()) && !out.includes(d[0])) out.push(d[0]);
  }
  return out;
}
