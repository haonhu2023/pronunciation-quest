// Kho câu thoại của Vẹt Mo. Hai tính cách: "hien" (dịu dàng) và "khia" (cà khịa).
// Nguyên tắc: chỉ trêu ÂM, trêu boss, trêu chính Mo – KHÔNG chê người học; không từ tục.
// Ngôn ngữ khác: mỗi câu có câu tương ứng (viết lại cho buồn cười theo kiểu ngôn ngữ đó) trong src/i18n/<lang>.js.
import { tx, fmt } from "../i18n/index.js";

export const PERSONAS = tx({ hien: "😇 Mo Hiền", khia: "😏 Mo Cà Khịa" });
export const DEFAULT_PERSONA = "khia";

// Câu theo mức điểm
export const SCORE_LINES = tx({
  hien: {
    great: ["Tuyệt vời! Chuẩn như người bản xứ 🎉", "Hoàn hảo! Mo nghe mà nở cả lông 🦜", "Đỉnh quá! Giữ phong độ nhé!"],
    good: ["Tốt lắm! Thêm chút nữa là hoàn hảo.", "Ổn rồi đó, Mo thấy bạn tiến bộ rõ!", "Hay! Thử đọc tự tin hơn chút xem?"],
    mid: ["Gần được rồi! Nghe mẫu chậm rồi thử lại nhé.", "Sắp chuẩn rồi, đừng bỏ cuộc!", "Chú ý khẩu hình một chút là xong!"],
    low: ["Không sao, ai mới học cũng vậy. Thử lại nào!", "Mo tin bạn làm được! Bấm 👄 xem khẩu hình nhé.", "Chậm mà chắc: đọc từng âm một trước đã."]
  },
  khia: {
    great: ["100 điểm? Mo nghi bạn là người Anh trốn sang Việt Nam 🇬🇧👀", "Chuẩn tới mức Google Dịch xin chữ ký ✍️", "Đọc hay thế này Mo hết việc làm rồi 😤",
      "Ủa, bạn có phải giáo viên bản xứ đi thử app không đó? 🕵️"],
    good: ["Ngon! Chỉ thiếu một chút xíu… xíu thôi 🤏", "Tốt đó! Thêm tí tự tin là người ta tưởng bạn đi du học về 🎓", "Ổn áp! Mo cho 8 trên 10 cái lông vũ 🪶"],
    mid: ["Tạm được… nhưng Mo nghe hơi giống tiếng Anh pha trà đá 🧋", "Sắp tới rồi, đừng để âm vụt mất như người yêu cũ 💨", "Gần đúng! Nghe mẫu chậm rồi bắn lại phát nữa 🎯"],
    low: ["Máy nghe xong đứng hình ba giây 😵‍💫 Thử lại nào!", "Không sao, Mo cũng từng kêu 'quạc' thay vì 'hello' 🦜", "Bình tĩnh, uống ngụm nước rồi đọc chậm lại, ta làm lại từ đầu 💪",
      "Âm thanh vừa rồi đã được gửi tới NASA để giải mã 🛸 Thử lại nhé!"]
  }
});

// Họ lỗi: suy ra từ khóa lỗi do analyze()/interpret() sinh ra
export function familyOf(key = "") {
  if (/^Âm cuối (hữu|vô) thanh/.test(key)) return "voice";
  if (/^Bỏ âm cuối/.test(key)) return "final";
  if (/ngắt hơi/i.test(key)) return "pause"; // ngừng giữa cụm nghĩa (Azure): lời nhắc riêng, luyện ở thế giới Nhấn câu & nhịp điệu
  if (/nhấn nhầm|bỏ nhấn/i.test(key)) return "rhythm";
  if (/đuôi|Thêm \/s\/|-ed/.test(key)) return "ending";
  if (/cụm/.test(key)) return "cluster";
  if (/^TH|\/[θð]\//.test(key)) return "th";
  if (/^(SH|S|CH|J|Z) →|\/(ʃ|ʒ|tʃ|dʒ|s|z)\//.test(key)) return "sh";
  if (/^(R|L|N) →|\/(r|ɹ|l|n)\//.test(key)) return "lrn";
  if (/^(V|W|F|P|B) →|\/[vwbfp]\//.test(key)) return "v";
  if (/đôi → đơn|\/ɜː\/ → nguyên âm|\/(eɪ|aɪ|oʊ|aʊ|ɔɪ|ɝ|ɜː)\//.test(key)) return "diph";
  if (/[Nn]guyên âm|\/(æ|e|ɛ|ʌ|ɑ|ɑː|ɔ|ɔː|ə|ɪ|i|iː|ʊ|u|uː|eɪ|aɪ|oʊ|aʊ|ɔɪ|ɝ|ɚ|ɜː)\//.test(key)) return "vowel";
  if (/trọng âm|đều đều/.test(key)) return "stress";
  if (/sót từ/.test(key)) return "omit";
  if (/\/[^/]+\//.test(key)) return "other";
  return null;
}

// Câu theo họ lỗi (ưu tiên hơn câu theo điểm khi có lỗi cụ thể)
export const ERROR_LINES = tx({
  hien: {
    final: ["Nhớ giữ âm cuối nhé, nó quan trọng lắm đó!", "Âm cuối nhẹ thôi nhưng đừng bỏ nha."],
    ending: ["Đuôi -s, -ed nhỏ mà có võ: nó cho biết số nhiều và quá khứ đó!", "Nhớ bật đuôi ở cuối từ nhé."],
    cluster: ["Ghép các phụ âm sát nhau, đừng thêm 'ơ' vào giữa nha.", "Đọc chậm từng phụ âm rồi nối nhanh dần nhé."],
    th: ["Thè nhẹ đầu lưỡi ra giữa hai răng nhé, không ai cười đâu!", "TH cần lưỡi giữa răng, thử lại chậm nhé."],
    sh: ["Chu môi ra một chút cho /ʃ/ êm hơn nhé.", "/s/ và /ʃ/ khác nhau ở môi đó, để ý nha!"],
    lrn: ["/r/ cuộn lưỡi, không chạm vòm miệng; /l/ chạm chân răng nhé.", "L, R, N dễ lẫn lắm, đọc chậm từng âm nhé."],
    v: ["/v/: răng trên chạm môi dưới, có rung nhé.", "Đừng mím môi khi đọc /v/ nha.", "/p/ đầu từ nhớ bật hơi mạnh một chút nhé."],
    vowel: ["Âm dài kéo dài ra, âm ngắn gọn lại nhé.", "Để ý độ mở miệng của nguyên âm nha."],
    stress: ["Nhấn mạnh đúng âm tiết là người nghe hiểu ngay!", "Lên xuống giọng một chút cho tự nhiên nhé."],
    diph: ["Nguyên âm đôi là một âm TRƯỢT: bắt đầu ở âm đầu rồi trượt sang âm sau, đừng dừng giữa chừng nhé.", "Với /ɜː/ (bird): môi thả lỏng, kéo dài, đừng chu môi."],
    voice: ["Âm cuối /b d g v z/ cần rung nhẹ cổ họng, đặt tay lên cổ thử xem nhé.", "Kéo dài nguyên âm trước âm hữu thanh (baaag) là người nghe phân biệt được ngay."],
    rhythm: ["Từ có nghĩa thì nhấn, từ nhỏ như the, a, to thì đọc lướt nhé.", "Thử nhẩm theo nhịp: chỉ vỗ tay ở từ mang nghĩa."],
    pause: ["Đọc liền các từ trong cùng một cụm nghĩa, chỉ ngừng ở dấu phẩy hoặc khi hết ý nhé.", "“I want to go” đọc một hơi, đừng ngừng giữa “want” và “to”."],
    omit: ["Có một từ bị sót, đọc lại đủ cả câu nhé."],
    other: ["Bấm 👄 xem khẩu hình rồi thử lại nhé."]
  },
  khia: {
    final: ["Âm cuối của bạn đi đâu rồi? Mo báo công an phường tìm giúp 🚓", "Âm cuối vừa bỏ nhà đi bụi. Gọi nó về đi! 📞", "Đọc nuốt âm cuối là Quái Nuốt Âm mừng lắm đó 🦖"],
    ending: ["Đuôi -s/-ed rụng mất rồi, như đuôi thằn lằn vậy 🦎", "Thiếu đuôi -ed: chuyện hôm qua bỗng thành chuyện mỗi ngày 😅", "Đuôi đâu? Rắn Mất Đuôi đang cười khẩy kìa 🐍"],
    cluster: ["'Spring' chứ không phải 'xơ-pờ-rinh' nha, đừng mời thêm chữ 'ơ' vô nhà 🙅", "Cụm phụ âm là combo, đừng tách lẻ ra bán 🍱"],
    th: ["Lưỡi ơi, ra chào thế giới một chút đi, đừng ngại! 👅", "TH thành T rồi… 'Thank you' sắp thành 'Xe tăng bạn' đó 🪖", "Thè lưỡi đi, người bản xứ làm suốt, không ai bắt phạt đâu 😛"],
    sh: ["Chu môi lên như sắp hôn gió là ra /ʃ/ ngay 😗", "She thành See, cô ấy bỗng thành… cái nhìn 👀"],
    lrn: ["Light hay right? Mo cũng rẽ nhầm hướng luôn rồi 🧭", "L với R đánh nhau trong miệng bạn kìa 🥊", "Rice thành lice là cả nồi cơm… có chấy 🐛"],
    v: ["/v/ không phải /b/ đâu, không thì 'very' thành 'berry' (quả mọng) 🫐", "Răng trên cắn nhẹ môi dưới thôi, đừng cắn thật nha 😬",
      "Coffee thành copy rồi… cho Mo một ly bản photo nóng nhé 📠"],
    vowel: ["Ship hay sheep? Con cừu vừa được lên tàu du lịch miễn phí 🚢🐑", "Âm dài bị cắt ngắn như phim chiếu rạp ở Việt Nam ✂️", "'Full' thành 'fool' là từ no bụng thành… ngốc 🤡"],
    stress: ["Đọc đều đều như robot đọc thời sự 🤖 Nhấn một chỗ thôi!", "Trọng âm đặt sai nhà rồi, dọn về đúng chỗ đi 🏠"],
    diph: ["Wait thành wet rồi: người ta đợi, còn bạn thì… làm ướt chỗ đó 💦", "Coat thành cot: mua áo khoác mà đưa về cái giường xếp 🛏️", "Bird mà đọc thành bud là chú chim biến thành… nụ hoa 🌱"],
    voice: ["Bag thành back: đi mua túi mà mang về… cái lưng 🫠", "Seed thành seat: định gieo hạt, người ta lại kéo ghế mời bạn ngồi 🪑", "Rise thành rice: mặt trời mọc biến thành… nồi cơm 🍚"],
    rhythm: ["“The”, “a”, “to” mà cũng đòi nhấn à? Tụi nó chỉ là nhân viên phụ, cho đọc lướt thôi 🏃", "Từ có nghĩa mà đọc nhẹ tênh thì người nghe chạy mất dép 🩴"],
    pause: ["Đang đọc mà dừng giữa chừng như xe hết xăng ⛽ Đọc một hơi cả cụm đi!", "Ngắt từng từ thế này người nghe tưởng bạn đang đọc chính tả 📝"],
    omit: ["Có một từ đã bốc hơi khỏi câu 🫥 Gọi nó về đi!"],
    other: ["Âm này hơi lạ, Mo phải tra từ điển cho vẹt 📖 Bấm 👄 xem nhé."]
  }
});

// Câu trong bài "🩺 Luyện đúng lỗi của tôi": nhắc đích danh từ người học vừa đọc sai (điền {word}),
// không chỉ theo họ lỗi chung chung như ERROR_LINES. Chỉ dùng khi play({mode:"drill"}) - xem
// src/ui/fx.js moLine(). Không có mục cho "stress"/"omit"/"other": những họ lỗi đó hiếm khi là
// mục tiêu chính của bài luyện lỗi, moLine() tự lùi về ERROR_LINES chung khi thiếu.
export const DRILL_LINES = tx({
  hien: {
    final: ["Từ “{word}”: giữ âm cuối thật rõ, đừng để nó biến mất nhé."],
    ending: ["Từ “{word}”: nhớ bật đuôi -s/-ed nhé."],
    cluster: ["Từ “{word}”: ghép các phụ âm sát nhau, đừng thêm 'ơ' vào giữa."],
    th: ["Từ “{word}”: thè nhẹ đầu lưỡi ra giữa hai răng nhé."],
    sh: ["Từ “{word}”: chu môi ra một chút cho âm này êm hơn."],
    lrn: ["Từ “{word}”: đọc chậm, để ý lưỡi chạm đâu nhé."],
    v: ["Từ “{word}”: răng trên chạm môi dưới, đừng mím môi."],
    vowel: ["Từ “{word}”: để ý độ dài và độ mở miệng của nguyên âm."],
    diph: ["Từ “{word}”: kéo âm trượt cho trọn, đừng dừng ở nửa đường nhé."],
    voice: ["Từ “{word}”: để ý âm cuối có rung cổ họng hay không, và nguyên âm trước nó dài hay ngắn."],
    rhythm: ["Từ “{word}”: xem nó là từ mang nghĩa (nhấn) hay từ nhỏ (đọc lướt) nhé."],
    pause: ["Chỗ “{word}”: đọc liền một hơi, đừng ngừng giữa cụm nhé."],
  },
  khia: {
    final: ["“{word}” lại bị cắt cụt âm cuối rồi 🕵️"],
    ending: ["“{word}” thiếu đuôi -s/-ed, như đuôi thằn lằn rụng mất 🦎"],
    cluster: ["“{word}”: đừng mời thêm chữ 'ơ' vào giữa cụm phụ âm 🙅"],
    th: ["“{word}”: lưỡi ơi, ra chào thế giới đi, đừng ngại 👅"],
    sh: ["“{word}”: chu môi lên như sắp hôn gió là ra âm này ngay 😗"],
    lrn: ["“{word}”: L, R, N lại đánh nhau trong miệng bạn kìa 🥊"],
    v: ["“{word}”: răng cắn nhẹ môi dưới thôi, đừng mím môi nha 😬"],
    vowel: ["“{word}”: âm dài đừng cắt ngắn như phim chiếu rạp ✂️"],
    diph: ["“{word}”: nguyên âm đôi là một cú trượt, đừng phanh gấp giữa chừng 🛷"],
    voice: ["“{word}”: âm cuối đang tắt máy rung kìa, bật lại đi 📳"],
    rhythm: ["“{word}”: nhấn hay lướt cũng phải có lý do, đừng chọn bừa như bốc thăm 🎲"],
    pause: ["“{word}”: mấy từ này là bạn thân, đừng chia cắt tụi nó 💔"],
  }
});

export const GREETINGS = tx({
  hien: { new: "Làm bài kiểm tra 5 phút để Mo biết bạn cần luyện gì nhé!", streak: "Chuỗi {n} ngày rồi, giữ lửa nào! 🔥", plain: "Mỗi ngày vài phút là đủ để tiến bộ đó!" },
  khia: { new: "5 phút kiểm tra thôi, nhanh hơn chờ trà sữa đó 🧋", streak: "Chuỗi {n} ngày! Bạn chăm hơn cả Mo rồi đó 😤🔥", plain: "Mở app rồi thì luyện 5 phút đi, đừng chỉ ngắm Mo 🦜" }
});
export const greetStreak = (p, n) => fmt(GREETINGS[p].streak, { n });
export const FREEZE_LINES = tx({
  hien: "🧊 Mo dùng 1 lượt đóng băng để giữ chuỗi ngày cho bạn!",
  khia: "🧊 Hôm qua bạn trốn học, Mo đã lén dùng đóng băng che giấu tội lỗi 🤫"
});
// Lên bậc thạo ở một nhóm âm ({n} = bậc vừa thạo, {world} = tên thế giới)
export const LEVELUP_LINES = tx({
  hien: ["Chúc mừng! Bạn đã thạo Bậc {n} của {world}. Mo tự hào lắm 🎉"],
  khia: ["Thạo Bậc {n} của {world} rồi á? Mo phải gọi cả vườn chim ra xem 🦜🎊"]
});
export const LEVELFAIL_LINES = tx({
  hien: ["Chưa qua lần này, không sao đâu. Luyện thêm một chút rồi thử lại nhé 💪"],
  khia: ["Suýt thì lên bậc… suýt thôi 😏 Luyện thêm rồi quay lại, Mo đợi ở đây"]
});
// Nhận xét tuần (📈 Tuần này của bạn): theo số ngày luyện trong tuần
export const WEEK_LINES = tx({
  hien: {
    great: "Tuần này bạn luyện đều lắm! Mo tự hào về bạn 🌟",
    good: "Tuần ổn đó! Thêm một hai ngày nữa là tuyệt vời.",
    low: "Tuần này hơi bận nhỉ? Mỗi ngày 5 phút thôi là đủ, tuần sau mình cùng cố nhé!"
  },
  khia: {
    great: "Luyện cả tuần không nghỉ? Mo nghi bạn bị app thôi miên rồi 😵‍💫🏆",
    good: "Tuần này ổn áp đó, nhưng mấy ngày còn lại bạn đi đâu? Mo đã đứng chờ ở cửa 🚪🦜",
    low: "Tuần này Mo gặp bạn ít hơn gặp shipper 📦 Tuần sau gặp nhau nhiều hơn nhé!"
  }
});
export const weekMood = (days) => (days >= 5 ? "great" : days >= 3 ? "good" : "low");
