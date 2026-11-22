// Hồ sơ theo tiếng mẹ đẻ: mỗi nhóm người học có lỗi phát âm và thứ tự ưu tiên riêng.
//  - vi:   người Việt (nghiên cứu về người học Việt Nam, xem tools/lists.mjs)
//  - intl: người học quốc tế – theo Lingua Franca Core (Jenkins 2000) và tải chức năng (Munro & Derwing 2006)
// Thế giới giữ nguyên nội dung luyện; hồ sơ đổi mức ưu tiên, cấp độ hiển thị và phần "Vì sao cần luyện".
import { WORLDS, PRIORITY as VI_PRIORITY } from "./worlds.js";
import { L1, t } from "../i18n/index.js";

export const PROFILES = {
  vi: { name: "Người Việt học tiếng Anh", priority: VI_PRIORITY },
  intl: {
    name: "Người học quốc tế (mọi tiếng mẹ đẻ)",
    priority: { final: 0.9, cluster: 0.9, vowel: 0.85, lrn: 0.85, stress: 0.85, ending: 0.8, sh: 0.75, vb: 0.75, th: 0.4 },
    level: { final: 1, cluster: 1, vowel: 2, lrn: 2, stress: 2, ending: 2, sh: 3, vb: 3, th: 4, mix: 5 },
    evidence: {
      final: "Bỏ hoặc làm yếu phụ âm cuối là lỗi rất phổ biến ở người nói tiếng Trung, Nhật, Hàn, Thái, Tây Ban Nha… Theo Lingua Franca Core (Jenkins 2000), các phụ âm (trừ TH) là phần cốt lõi để người nghe quốc tế hiểu bạn; mất âm cuối làm nhiều từ trùng nhau (seat/see, bike/buy).",
      ending: "Đuôi -s và -ed mang nghĩa ngữ pháp (số nhiều, quá khứ). Người học có tiếng mẹ đẻ không biến đổi từ (Trung, Thái, Việt…) hay bỏ đuôi; người học tiếng Nhật, Hàn thường chèn thêm nguyên âm (walked → 'wokudo').",
      cluster: "Lingua Franca Core yêu cầu giữ nguyên cụm phụ âm đầu từ. Nhiều ngôn ngữ không có cụm phụ âm nên người học hoặc chèn nguyên âm (tiếng Nhật: strike → 'sutoraiku'; tiếng Tây Ban Nha: Spain → 'Espain'; tiếng Ả Rập, Ba Tư) hoặc bỏ bớt phụ âm.",
      lrn: "L–R là cặp có tải chức năng rất cao (light/right, glass/grass). Lẫn L–R rất hay gặp ở người học tiếng Nhật, Hàn, Trung; lẫn N–L gặp ở một số vùng của Trung Quốc. Munro & Derwing (2006): lỗi ở cặp tải cao làm người nghe khó hiểu hơn hẳn lỗi tải thấp.",
      sh: "/s/–/ʃ/ là cặp tải chức năng cao (see/she, sip/ship). Người học tiếng Tây Ban Nha, Hàn, Nhật, Hy Lạp hay lẫn hai âm này; /z/ và /dʒ/ cũng thường bị đọc vô thanh thành /s/, /tʃ/.",
      vowel: "Lingua Franca Core coi phân biệt nguyên âm dài – ngắn là cốt lõi. Người học tiếng Tây Ban Nha, Ý, Ả Rập, Nhật, Trung thường gộp ship/sheep, full/fool vì tiếng mẹ đẻ có ít nguyên âm hơn tiếng Anh.",
      vb: "V, W, B, P, F lẫn nhau rất phổ biến: tiếng Tây Ban Nha không phân biệt b/v (very → 'berry'); người nói tiếng Đức, Hindi, Trung hay lẫn v/w (vest/west); tiếng Nhật, Hàn thường thay /v/ bằng /b/, tiếng Hàn còn thay /f/ bằng /p/ (coffee → 'copy'); tiếng Ả Rập không có /p/ nên park thành 'bark'. Lingua Franca Core coi các phụ âm này là cốt lõi để người nghe quốc tế hiểu bạn.",
      th: "Ai cũng thấy TH khó, nhưng theo Lingua Franca Core, thay /θ ð/ bằng /f v/ hay /t d/ hiếm khi làm người nghe quốc tế hiểu sai, và TH có tải chức năng thấp. Vì vậy với hồ sơ quốc tế, TH được xếp ưu tiên thấp nhất.",
      stress: "Lingua Franca Core coi trọng âm nhấn (nhấn đúng từ quan trọng trong câu) là cốt lõi. Field (2005) cho thấy đặt sai trọng âm từ làm người nghe khó nhận ra từ, kể cả người bản xứ. Người học từ các ngôn ngữ đọc theo nhịp âm tiết (Tây Ban Nha, Pháp, Trung…) hay đọc đều từng tiếng.",
      mix: "Màn tổng hợp: trộn tất cả các nhóm lỗi vào câu dài và tongue twister, giống tình huống nói thật."
    }
  }
};
export const PROFILE = PROFILES[L1] || PROFILES.vi;
export const PRIORITY = PROFILE.priority;

// Bản địa hóa chữ của thế giới một lần khi tải (ngôn ngữ + hồ sơ cố định trong phiên)
export function localizeWorlds(list) {
  for (const w of list) {
  w.title = t(w.title); w.sounds = t(w.sounds); w.tip = t(w.tip);
  w.evidence = t(PROFILE.evidence ? PROFILE.evidence[w.cat] : w.evidence);
  w.level = t("Cấp {n}", { n: PROFILE.level ? PROFILE.level[w.cat] : w.level.replace(/\D/g, "") });
  }
  return list;
}
localizeWorlds(WORLDS);
