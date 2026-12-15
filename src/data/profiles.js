// Hồ sơ theo tiếng mẹ đẻ: mỗi nhóm người học có lỗi phát âm và thứ tự ưu tiên riêng.
//  - vi:   người Việt (nghiên cứu về người học Việt Nam, xem tools/lists.mjs)
//  - intl: người học quốc tế – theo Lingua Franca Core (Jenkins 2000) và tải chức năng (Munro & Derwing 2006)
//  - east / zh / es: người nói tiếng Nhật–Hàn, Trung, Tây Ban Nha–Bồ Đào Nha – lỗi điển hình theo Swan & Smith (2001)
//    "Learner English"; các nhóm không ghi bằng chứng riêng dùng phần giải thích của hồ sơ quốc tế.
// Thế giới giữ nguyên nội dung luyện; hồ sơ đổi mức ưu tiên, cấp độ hiển thị và phần "Vì sao cần luyện".
import { WORLDS, PRIORITY as VI_PRIORITY } from "./worlds.js";
import { L1, t } from "../i18n/index.js";

export const PROFILES = {
  vi: { name: "Người Việt học tiếng Anh", priority: VI_PRIORITY },
  intl: {
    name: "Người học quốc tế (mọi tiếng mẹ đẻ)",
    priority: { final: 0.9, cluster: 0.9, vowel: 0.85, lrn: 0.85, stress: 0.85, ending: 0.8, sh: 0.75, vb: 0.75, rhythm: 0.5, diph: 0.5, voice: 0.75, th: 0.4 },
    level: { final: 1, cluster: 1, vowel: 2, lrn: 2, stress: 2, ending: 2, sh: 3, vb: 3, rhythm: 3, diph: 3, voice: 2, th: 4, mix: 5 },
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
      rhythm: "Theo Lingua Franca Core (Jenkins 2000), nhấn đúng từ quan trọng trong cụm là cốt lõi, còn nhịp stress-timed và dạng yếu của từ chức năng (the, a, to, of…) KHÔNG bắt buộc để người nghe quốc tế hiểu bạn. Nhưng người bản xứ đọc lướt các từ chức năng rất nhanh, nên luyện nhịp giúp bạn NGHE hiểu họ và nói tự nhiên hơn. Vì vậy với hồ sơ quốc tế, nhóm này xếp ưu tiên thấp. Lưu ý: trình duyệt chỉ nhận ra chữ, không chấm được nhịp giọng đọc, nên màn đầu là bài chọn từ được nhấn.",
      diph: "Lingua Franca Core (Jenkins 2000) coi độ dài nguyên âm là cốt lõi nhưng cho phép nhiều biến thể về chất lượng nguyên âm, kể cả nguyên âm đôi, nên với hồ sơ quốc tế nhóm này xếp ưu tiên thấp. Tuy vậy đọc nguyên âm đôi thành nguyên âm đơn vẫn có thể làm người nghe phải đoán nghĩa (wait/wet, pain/pen, coat/cot); /ɜː/ (bird, girl, work) cũng không có ở nhiều ngôn ngữ nên hay bị đọc thành /ʌ/ hoặc /ɔː/. Tài liệu này chưa có nghiên cứu thực nghiệm riêng về nhóm này.",
      voice: "Nhiều ngôn ngữ không có phụ âm hữu thanh ở cuối từ (Đức, Nga, Ba Lan, Thổ Nhĩ Kỳ, Trung, Việt…) nên người học đọc bag thành back, seed thành seat, rise thành rice. Lingua Franca Core (Jenkins 2000) coi phụ âm (trừ TH) và việc nguyên âm ngắn lại trước phụ âm vô thanh (seat ngắn hơn seed) là phần cốt lõi để người nghe quốc tế hiểu bạn. Tài liệu này chưa có nghiên cứu thực nghiệm riêng về nhóm này.",
      mix: "Màn tổng hợp: trộn tất cả các nhóm lỗi vào câu dài và tongue twister, giống tình huống nói thật."
    }
  }
};
PROFILES.east = {
  name: "Người nói tiếng Nhật / Hàn",
  priority: { lrn: 1, cluster: 0.95, vb: 0.9, final: 0.85, vowel: 0.8, stress: 0.8, ending: 0.75, sh: 0.7, rhythm: 0.55, diph: 0.55, voice: 0.6, th: 0.4 },
  evidence: {
    lrn: "Tiếng Nhật chỉ có một âm lỏng (giữa l và r), tiếng Hàn dùng chung một chữ ㄹ cho cả hai, nên light/right, glass/grass, collect/correct rất dễ lẫn. Đây là lỗi được nghiên cứu nhiều nhất ở người học Nhật – Hàn, và L–R có tải chức năng rất cao.",
    cluster: "Tiếng Nhật, Hàn gần như không có cụm phụ âm, nên người học hay chèn nguyên âm: strike → 'sutoraiku', street → 'seuteuriteu'. Lingua Franca Core yêu cầu giữ nguyên cụm phụ âm đầu từ.",
    vb: "Tiếng Nhật, Hàn không có /v/ và /f/ như tiếng Anh: very → 'beri', coffee → 'copy' (tiếng Hàn), food → 'hood' (tiếng Nhật). /p/ – /f/ và /b/ – /v/ là các cặp làm người nghe hiểu nhầm.",
    final: "Âm tiết tiếng Nhật thường kết thúc bằng nguyên âm, nên người học thêm nguyên âm sau phụ âm cuối (bed → 'beddo'); tiếng Hàn thì không bật hơi phụ âm cuối. Cả hai làm mất ranh giới từ."
  }
};
PROFILES.zh = {
  name: "Người nói tiếng Trung",
  priority: { final: 1, ending: 0.9, cluster: 0.85, vowel: 0.85, lrn: 0.8, stress: 0.8, vb: 0.75, sh: 0.6, rhythm: 0.55, diph: 0.55, voice: 0.85, th: 0.45 },
  evidence: {
    final: "Tiếng Phổ thông chỉ có -n và -ng ở cuối âm tiết, nên các phụ âm cuối khác (/t d k s z l v/) hay bị bỏ hoặc nuốt: bike → 'buy', seat → 'see'. Đây là lỗi ảnh hưởng nhiều nhất tới độ dễ hiểu của người học Trung Quốc.",
    ending: "Tiếng Trung không biến đổi hình thái từ, nên đuôi -s và -ed hay bị bỏ hoặc đọc thêm nguyên âm (walked → 'walk-ed'). Bỏ đuôi làm mất nghĩa số nhiều, quá khứ.",
    vowel: "Tiếng Trung không phân biệt nguyên âm dài – ngắn, nên ship/sheep, full/fool và /æ/ – /e/ (bad/bed) hay bị gộp.",
    lrn: "Ở nhiều vùng phía Nam Trung Quốc, /n/ và /l/ được dùng lẫn (night → 'light'); /r/ tiếng Anh cũng khác hẳn âm r tiếng Trung."
  }
};
PROFILES.es = {
  name: "Người nói tiếng Tây Ban Nha / Bồ Đào Nha",
  priority: { vowel: 1, cluster: 0.95, vb: 0.9, sh: 0.85, stress: 0.8, ending: 0.8, final: 0.7, rhythm: 0.55, diph: 0.55, voice: 0.7, lrn: 0.5, th: 0.4 },
  evidence: {
    vowel: "Tiếng Tây Ban Nha chỉ có 5 nguyên âm, không phân biệt dài – ngắn, nên ship/sheep, full/fool, cat/cut rất dễ lẫn. Đây là lỗi gây hiểu nhầm nhiều nhất ở người học nói tiếng Tây Ban Nha.",
    cluster: "Tiếng Tây Ban Nha không có từ bắt đầu bằng s + phụ âm, nên người học thêm 'e' phía trước: Spain → 'Espain', school → 'eschool'. Cụm phụ âm cuối (texts, months) cũng hay bị rút gọn.",
    vb: "Trong tiếng Tây Ban Nha, chữ b và v đọc giống nhau, nên very → 'berry', vote → 'boat' là lỗi rất điển hình.",
    sh: "Tiếng Tây Ban Nha không có /ʃ/ và /z/: she → 'see' hoặc 'chee', zoo → 'soo'. Người nói tiếng Bồ Đào Nha thì dễ hơn với /ʃ/ nhưng hay lẫn /tʃ/ – /ʃ/."
  }
};
// Cấp độ hiển thị theo thứ hạng ưu tiên (hồ sơ không ghi cấp riêng): 2 nhóm đầu Cấp 1, 2 nhóm tiếp Cấp 2, 3 nhóm tiếp Cấp 3, còn lại Cấp 4
for (const p of Object.values(PROFILES)) if (p !== PROFILES.vi && !p.level) {
  p.level = { mix: 5 };
  Object.entries(p.priority).sort((a, b) => b[1] - a[1]).forEach(([c], i) => (p.level[c] = i < 2 ? 1 : i < 4 ? 2 : i < 7 ? 3 : 4));
  p.evidence = { ...PROFILES.intl.evidence, ...p.evidence };
}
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
