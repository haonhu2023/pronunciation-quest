// Dữ liệu game. Thứ tự và trọng số dựa trên RESEARCH.md.
// pairs: [từ A, từ B, IPA A, IPA B]  · words: [từ, IPA, nghĩa]  · sentences: [câu, nghĩa]
// sorts: [từ, đáp án, "ed"|"s"]       · stress: [từ, "âm|tiết", vị trí trọng âm (0-based), nghĩa]

// Trọng số ưu tiên: mức ảnh hưởng tới độ dễ hiểu (tải chức năng + mức bằng chứng)
export const PRIORITY = { final: 1.0, ending: 0.95, cluster: 0.85, lrn: 0.8, stress: 0.8, sh: 0.75, vowel: 0.75, th: 0.6 };

export const WORLDS = [
  {
    id: "final", cat: "final", icon: "🔚", title: "Âm cuối bị nuốt", sounds: "/t/ /d/ /k/ /s/ /z/ /l/ /v/ cuối từ", level: "Cấp 1",
    evidence: "Lỗi được ghi nhận nhiều nhất ở người Việt. 91,3% người học trong một khảo sát tự nhận gặp khó với âm cuối. Trong một nghiên cứu, /l/ và /z/ cuối từ chỉ đọc đúng khoảng 25%.",
    tip: "Âm /p t k/ cuối của tiếng Việt bị 'nuốt' (không bật hơi). Trong tiếng Anh phải bật nhẹ âm cuối: seat có /t/ rõ, không phải 'see'. Với /s z v l/ cuối, giữ âm thêm nửa nhịp.",
    pairs: [
      ["seat", "see", "/siːt/", "/siː/"], ["bike", "buy", "/baɪk/", "/baɪ/"],
      ["wife", "why", "/waɪf/", "/waɪ/"], ["plate", "play", "/pleɪt/", "/pleɪ/"],
      ["road", "row", "/roʊd/", "/roʊ/"], ["size", "sigh", "/saɪz/", "/saɪ/"],
      ["feel", "fee", "/fiːl/", "/fiː/"], ["move", "moo", "/muːv/", "/muː/"]
    ],
    words: [
      ["seat", "/siːt/", "chỗ ngồi"], ["bike", "/baɪk/", "xe đạp"], ["five", "/faɪv/", "số năm"],
      ["cheese", "/tʃiːz/", "phô mai"], ["school", "/skuːl/", "trường học"], ["nice", "/naɪs/", "tốt, đẹp"],
      ["job", "/dʒɑːb/", "công việc"], ["food", "/fuːd/", "thức ăn"]
    ],
    sentences: [
      ["I like that big black bike.", "Tôi thích chiếc xe đạp đen to đó."],
      ["Take a seat and have some food.", "Ngồi xuống và ăn chút gì đi."],
      ["Five kids feel good at school.", "Năm đứa trẻ thấy vui ở trường."]
    ]
  },
  {
    id: "ending", cat: "ending", icon: "➕", title: "Đuôi -s và -ed", sounds: "-s: /s/ /z/ /ɪz/ · -ed: /t/ /d/ /ɪd/", level: "Cấp 1",
    evidence: "Một nghiên cứu thực nghiệm thấy người học đọc -ed thành /ɪd/ gần như mọi lúc và hay thêm /s/ thừa vào cuối từ. Bỏ đuôi -s/-ed thì mất nghĩa ngữ pháp (số nhiều, quá khứ).",
    tip: "-ed: /ɪd/ chỉ sau t, d (wanted, needed); /t/ sau âm vô thanh p, k, f, s, sh, ch (walked = 'wokt'); còn lại là /d/ (played). -s: /ɪz/ sau s, z, sh, ch, j (buses); /s/ sau p, t, k, f (cats); còn lại là /z/ (dogs).",
    sorts: [
      ["walked", "/t/", "ed"], ["played", "/d/", "ed"], ["wanted", "/ɪd/", "ed"], ["stopped", "/t/", "ed"],
      ["cleaned", "/d/", "ed"], ["needed", "/ɪd/", "ed"], ["laughed", "/t/", "ed"], ["lived", "/d/", "ed"],
      ["cats", "/s/", "s"], ["dogs", "/z/", "s"], ["buses", "/ɪz/", "s"], ["books", "/s/", "s"],
      ["watches", "/ɪz/", "s"], ["eyes", "/z/", "s"], ["maps", "/s/", "s"], ["phones", "/z/", "s"]
    ],
    words: [
      ["walked", "/wɔːkt/", "đã đi bộ"], ["played", "/pleɪd/", "đã chơi"], ["wanted", "/ˈwɑːntɪd/", "đã muốn"],
      ["cats", "/kæts/", "những con mèo"], ["dogs", "/dɔːɡz/", "những con chó"], ["watches", "/ˈwɑːtʃɪz/", "những chiếc đồng hồ"],
      ["missed", "/mɪst/", "đã lỡ"], ["lived", "/lɪvd/", "đã sống"]
    ],
    sentences: [
      ["She walked to the shops and bought two books.", "Cô ấy đi bộ tới cửa hàng và mua hai quyển sách."],
      ["We played games and watched films last night.", "Tối qua chúng tôi chơi game và xem phim."],
      ["He needed new glasses because his eyes hurt.", "Anh ấy cần kính mới vì mắt bị đau."]
    ]
  },
  {
    id: "cluster", cat: "cluster", icon: "🧩", title: "Cụm phụ âm", sounds: "str · spr · sk · sts · nds · lt", level: "Cấp 2",
    evidence: "Tiếng Việt không có cụm phụ âm. Các nghiên cứu ở người học Việt ghi nhận hai kiểu lỗi: bỏ bớt phụ âm (desk → 'des') và chèn nguyên âm (sport → 'support'). Một khảo sát 150 sinh viên chuyên Anh cũng cho thấy lỗi âm vẫn là trở ngại chính.",
    tip: "Không chèn 'ơ' giữa các phụ âm: street là /striːt/ một âm tiết, không đọc 'xơ-tri-t'. Đọc chậm từng phụ âm rồi ghép nhanh dần: s-t-r → str.",
    pairs: [
      ["sport", "support", "/spɔːrt/", "/səˈpɔːrt/"], ["play", "pay", "/pleɪ/", "/peɪ/"],
      ["glass", "gas", "/ɡlæs/", "/ɡæs/"], ["desk", "deck", "/desk/", "/dek/"],
      ["fast", "fat", "/fæst/", "/fæt/"], ["tree", "tea", "/triː/", "/tiː/"],
      ["blow", "below", "/bloʊ/", "/bɪˈloʊ/"], ["friend", "fend", "/frend/", "/fend/"]
    ],
    words: [
      ["street", "/striːt/", "đường phố"], ["spring", "/sprɪŋ/", "mùa xuân"], ["desk", "/desk/", "bàn làm việc"],
      ["asked", "/æskt/", "đã hỏi"], ["friends", "/frendz/", "bạn bè"], ["world", "/wɜːrld/", "thế giới"],
      ["breakfast", "/ˈbrekfəst/", "bữa sáng"], ["texts", "/teksts/", "tin nhắn"]
    ],
    sentences: [
      ["My friends asked for the best desk.", "Bạn tôi xin chiếc bàn tốt nhất."],
      ["Spring is the start of the school year.", "Mùa xuân là lúc bắt đầu năm học."],
      ["She sent six texts before breakfast.", "Cô ấy gửi sáu tin nhắn trước bữa sáng."]
    ]
  },
  {
    id: "lrn", cat: "lrn", icon: "🌀", title: "L – R – N", sounds: "/l/ · /r/ · /n/", level: "Cấp 2",
    evidence: "L–R là cặp có tải chức năng cao (rất nhiều cặp từ như light/right). Theo Deterding, thay /n/ cho /l/ và /l/ cho /r/ là những lỗi gây khó hiểu nhất. Người miền Bắc hay lẫn n/l, nhưng đây là quan sát trong giảng dạy, chưa có nghiên cứu xác nhận.",
    tip: "/l/: đầu lưỡi chạm chân răng trên, hơi thoát hai bên. /n/: cũng chạm chỗ đó nhưng hơi đi ra MŨI. /r/: cuộn lưỡi lên, KHÔNG chạm vòm miệng, môi hơi tròn, không rung như 'r' tiếng Việt.",
    pairs: [
      ["light", "right", "/laɪt/", "/raɪt/"], ["long", "wrong", "/lɔːŋ/", "/rɔːŋ/"],
      ["lead", "read", "/liːd/", "/riːd/"], ["night", "light", "/naɪt/", "/laɪt/"],
      ["know", "low", "/noʊ/", "/loʊ/"], ["collect", "correct", "/kəˈlekt/", "/kəˈrekt/"],
      ["fly", "fry", "/flaɪ/", "/fraɪ/"], ["net", "let", "/net/", "/let/"]
    ],
    words: [
      ["light", "/laɪt/", "ánh sáng"], ["right", "/raɪt/", "đúng, bên phải"], ["night", "/naɪt/", "ban đêm"],
      ["really", "/ˈriːəli/", "thật sự"], ["library", "/ˈlaɪbreri/", "thư viện"], ["lunch", "/lʌntʃ/", "bữa trưa"],
      ["river", "/ˈrɪvər/", "dòng sông"], ["no", "/noʊ/", "không"]
    ],
    sentences: [
      ["Turn right at the light near the library.", "Rẽ phải ở đèn gần thư viện."],
      ["Larry really likes rice for lunch.", "Larry rất thích ăn cơm trưa."],
      ["No one knows the long road at night.", "Không ai biết con đường dài vào ban đêm."]
    ]
  },
  {
    id: "sh", cat: "sh", icon: "🤫", title: "S – SH – Z – J", sounds: "/s/ /ʃ/ /z/ /tʃ/ /dʒ/", level: "Cấp 3",
    evidence: "Theo quan sát lớp học, /ʃ/ hay bị nghe thành /s/ (shoe → 'sue') hơn chiều ngược lại. Một nghiên cứu Việt Nam cũng xác nhận người học lẫn /ʃ/ với /s/. /z/ và /dʒ/ cuối từ thường bị bỏ hoặc đọc thành /s/.",
    tip: "/ʃ/ (she): chu môi ra trước, lưỡi lùi lại, hơi êm như suỵt. /s/ (see): môi bẹt, hơi sắc. /z/ = /s/ + rung cổ họng (đặt tay lên cổ để cảm nhận). /dʒ/ (job): bật như 'ch' nhưng có rung, không đọc thành 'z' hay 'd'.",
    pairs: [
      ["ship", "sip", "/ʃɪp/", "/sɪp/"], ["she", "see", "/ʃiː/", "/siː/"],
      ["shoe", "sue", "/ʃuː/", "/suː/"], ["sheet", "seat", "/ʃiːt/", "/siːt/"],
      ["chair", "share", "/tʃer/", "/ʃer/"], ["rise", "rice", "/raɪz/", "/raɪs/"],
      ["bus", "buzz", "/bʌs/", "/bʌz/"], ["cheap", "jeep", "/tʃiːp/", "/dʒiːp/"]
    ],
    words: [
      ["she", "/ʃiː/", "cô ấy"], ["fish", "/fɪʃ/", "con cá"], ["station", "/ˈsteɪʃn/", "nhà ga"],
      ["sure", "/ʃʊr/", "chắc chắn"], ["zoo", "/zuː/", "sở thú"], ["music", "/ˈmjuːzɪk/", "âm nhạc"],
      ["job", "/dʒɑːb/", "công việc"], ["orange", "/ˈɔːrɪndʒ/", "quả cam"]
    ],
    sentences: [
      ["She sells seashells by the seashore.", "Cô ấy bán vỏ sò bên bờ biển."],
      ["Sure, the shop near the station is cheap.", "Chắc chắn rồi, cửa hàng gần ga rẻ lắm."],
      ["Jim enjoys jazz music at the zoo.", "Jim thích nhạc jazz ở sở thú."]
    ]
  },
  {
    id: "vowel", cat: "vowel", icon: "🎵", title: "Nguyên âm dài – ngắn", sounds: "/ɪ/–/iː/ · /ʊ/–/uː/ · /æ/–/e/–/ʌ/", level: "Cấp 3",
    evidence: "Các nghiên cứu ghi nhận lỗi độ dài nguyên âm do thói quen tiếng mẹ đẻ. /iː/–/ɪ/ là cặp có tải chức năng cao. Theo Gao & Weinberger (2018), người nghe đánh giá lỗi nguyên âm là 'nặng giọng' hơn lỗi phụ âm.",
    tip: "Âm dài /iː/ /uː/: căng môi, kéo dài gấp đôi (sheep, pool). Âm ngắn /ɪ/ /ʊ/: thả lỏng, ngắn gọn, gần 'i' và 'ư' (ship, pull). /æ/ (cat): há miệng rộng, kéo khóe môi sang ngang. /e/ (bed): há vừa. /ʌ/ (cut): ngắn, giống 'ă'.",
    pairs: [
      ["ship", "sheep", "/ʃɪp/", "/ʃiːp/"], ["live", "leave", "/lɪv/", "/liːv/"],
      ["sit", "seat", "/sɪt/", "/siːt/"], ["full", "fool", "/fʊl/", "/fuːl/"],
      ["pull", "pool", "/pʊl/", "/puːl/"], ["bad", "bed", "/bæd/", "/bed/"],
      ["cat", "cut", "/kæt/", "/kʌt/"], ["man", "men", "/mæn/", "/men/"]
    ],
    words: [
      ["sheep", "/ʃiːp/", "con cừu"], ["ship", "/ʃɪp/", "con tàu"], ["leave", "/liːv/", "rời đi"],
      ["live", "/lɪv/", "sống"], ["pool", "/puːl/", "bể bơi"], ["bad", "/bæd/", "tệ"],
      ["bed", "/bed/", "cái giường"], ["cup", "/kʌp/", "cái cốc"]
    ],
    sentences: [
      ["The sheep is on the ship.", "Con cừu ở trên tàu."],
      ["Please sit in this seat.", "Mời ngồi vào chỗ này."],
      ["The bad man had a cup in bed.", "Gã xấu uống một cốc trên giường."]
    ]
  },
  {
    id: "th", cat: "th", icon: "👅", title: "Âm TH", sounds: "/θ/ · /ð/", level: "Cấp 4",
    evidence: "Lỗi được nghiên cứu nhiều: người học thay TH bằng /t/, /d/ hoặc /s/, rõ nhất khi TH ở giữa hoặc cuối từ. Nguyên nhân gồm thói quen tiếng mẹ đẻ và sự ngại ngùng. Tuy vậy TH có tải chức năng thấp, nên game xếp nó sau các lỗi ảnh hưởng nhiều hơn tới việc người nghe hiểu.",
    tip: "Đặt đầu lưỡi nhẹ giữa hai hàm răng rồi thổi hơi. /θ/ (think) không rung, /ð/ (this) có rung. Đừng ngại thè lưỡi, người bản xứ đều làm vậy. Chữ 'th' trong tiếng Việt (thì, thơ) KHÔNG phải âm này.",
    pairs: [
      ["think", "sink", "/θɪŋk/", "/sɪŋk/"], ["three", "tree", "/θriː/", "/triː/"],
      ["thin", "tin", "/θɪn/", "/tɪn/"], ["thank", "tank", "/θæŋk/", "/tæŋk/"],
      ["they", "day", "/ðeɪ/", "/deɪ/"], ["then", "den", "/ðen/", "/den/"],
      ["mouth", "mouse", "/maʊθ/", "/maʊs/"], ["bath", "bat", "/bæθ/", "/bæt/"]
    ],
    words: [
      ["think", "/θɪŋk/", "nghĩ"], ["three", "/θriː/", "số ba"], ["thank", "/θæŋk/", "cảm ơn"],
      ["month", "/mʌnθ/", "tháng"], ["this", "/ðɪs/", "cái này"], ["mother", "/ˈmʌðər/", "mẹ"],
      ["weather", "/ˈweðər/", "thời tiết"], ["birthday", "/ˈbɜːrθdeɪ/", "sinh nhật"]
    ],
    sentences: [
      ["I think this is the third thing.", "Tôi nghĩ đây là thứ thứ ba."],
      ["Thank you for these three gifts.", "Cảm ơn vì ba món quà này."],
      ["My mother's birthday is this month.", "Sinh nhật mẹ tôi là tháng này."]
    ]
  },
  {
    id: "stress", cat: "stress", icon: "📢", title: "Trọng âm từ", sounds: "Nhấn đúng âm tiết", level: "Cấp 4",
    evidence: "Tiếng Việt là ngôn ngữ đơn âm tiết, đọc theo nhịp âm tiết, nên gần như không có trọng âm từ. Nhiều nghiên cứu ghi nhận người Việt đặt sai trọng âm ở từ nhiều âm tiết. Các chuyên gia (Levis) khuyên luyện trọng âm và ngữ điệu song song với luyện âm.",
    tip: "Âm tiết có trọng âm đọc TO hơn, DÀI hơn, CAO hơn; các âm tiết còn lại đọc lướt, thường thành /ə/. PHO-to-graph nhưng pho-TO-gra-phy. Đừng đọc đều từng tiếng như tiếng Việt.",
    stress: [
      ["photograph", "pho|to|graph", 0, "bức ảnh"], ["photography", "pho|tog|ra|phy", 1, "nhiếp ảnh"],
      ["banana", "ba|na|na", 1, "quả chuối"], ["hotel", "ho|tel", 1, "khách sạn"],
      ["computer", "com|pu|ter", 1, "máy tính"], ["Vietnamese", "Viet|na|mese", 2, "người/tiếng Việt"],
      ["comfortable", "com|for|ta|ble", 0, "thoải mái"], ["engineer", "en|gi|neer", 2, "kỹ sư"],
      ["interesting", "in|ter|est|ing", 0, "thú vị"], ["develop", "de|vel|op", 1, "phát triển"],
      ["information", "in|for|ma|tion", 2, "thông tin"], ["chocolate", "choc|o|late", 0, "sô-cô-la"]
    ],
    words: [
      ["hotel", "/hoʊˈtel/", "khách sạn"], ["banana", "/bəˈnænə/", "quả chuối"], ["computer", "/kəmˈpjuːtər/", "máy tính"],
      ["photography", "/fəˈtɑːɡrəfi/", "nhiếp ảnh"], ["Vietnamese", "/ˌviːetnəˈmiːz/", "người Việt"], ["engineer", "/ˌendʒɪˈnɪr/", "kỹ sư"],
      ["comfortable", "/ˈkʌmftərbl/", "thoải mái"], ["develop", "/dɪˈveləp/", "phát triển"]
    ],
    sentences: [
      ["The engineer took a photograph of the hotel.", "Kỹ sư chụp ảnh khách sạn."],
      ["This computer is comfortable to use.", "Máy tính này dùng thoải mái."],
      ["Vietnamese food is really interesting.", "Đồ ăn Việt rất thú vị."]
    ]
  },
  {
    id: "boss", cat: "mix", icon: "🏆", title: "Đấu trường Boss", sounds: "Tổng hợp mọi lỗi", level: "Cấp 5",
    evidence: "Màn tổng hợp: trộn tất cả các nhóm lỗi vào câu dài và tongue twister, giống tình huống nói thật.",
    tip: "Đọc chậm, rõ âm cuối trước rồi mới tăng tốc. Nhấn đúng trọng âm, nối âm tự nhiên.",
    pairs: [
      ["thread", "shred", "/θred/", "/ʃred/"], ["clothes", "close", "/kloʊðz/", "/kloʊz/"],
      ["thirty", "dirty", "/ˈθɜːrti/", "/ˈdɜːrti/"], ["walked", "walk", "/wɔːkt/", "/wɔːk/"],
      ["sixth", "six", "/sɪksθ/", "/sɪks/"], ["lice", "rice", "/laɪs/", "/raɪs/"]
    ],
    words: [
      ["clothes", "/kloʊðz/", "quần áo"], ["months", "/mʌnθs/", "những tháng"], ["strengths", "/streŋkθs/", "điểm mạnh"],
      ["rhythm", "/ˈrɪðəm/", "nhịp điệu"], ["particularly", "/pərˈtɪkjələrli/", "đặc biệt"], ["vegetables", "/ˈvedʒtəblz/", "rau củ"]
    ],
    sentences: [
      ["Peter Piper picked a peck of pickled peppers.", "Tongue twister kinh điển."],
      ["She asked three friends to watch the sixth show.", "Cô ấy rủ ba người bạn xem buổi diễn thứ sáu."],
      ["The engineers walked through the streets last Thursday.", "Các kỹ sư đi bộ qua các con phố thứ Năm tuần trước."]
    ]
  }
];
