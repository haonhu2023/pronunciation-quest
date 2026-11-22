// Dữ liệu các "thế giới" (cấp độ). Mỗi thế giới có 3 thử thách: Nghe, Nói từ, Nói câu.
// pairs: cặp từ tối thiểu (nghe & chọn). words: từ cần đọc. sentences: câu/tongue twister.
window.WORLDS = [
  {
    id: "th", icon: "👅", title: "Thế giới TH", sounds: "/θ/ · /ð/", level: "Cấp 1",
    tip: "Đặt đầu lưỡi nhẹ giữa hai hàm răng rồi thổi hơi ra. /θ/ không rung cổ họng (think), /ð/ có rung (this). Người Việt hay đọc thành /t/, /s/, /d/ hoặc /z/.",
    pairs: [
      ["think", "sink", "/θɪŋk/", "/sɪŋk/"], ["thank", "sank", "/θæŋk/", "/sæŋk/"],
      ["three", "tree", "/θriː/", "/triː/"], ["thin", "tin", "/θɪn/", "/tɪn/"],
      ["then", "den", "/ðen/", "/den/"], ["they", "day", "/ðeɪ/", "/deɪ/"],
      ["bathe", "bays", "/beɪð/", "/beɪz/"], ["mouth", "mouse", "/maʊθ/", "/maʊs/"]
    ],
    words: [
      ["think", "/θɪŋk/", "nghĩ"], ["three", "/θriː/", "số ba"], ["thumb", "/θʌm/", "ngón cái"],
      ["bath", "/bɑːθ/", "tắm"], ["this", "/ðɪs/", "cái này"], ["mother", "/ˈmʌðər/", "mẹ"],
      ["weather", "/ˈweðər/", "thời tiết"], ["breathe", "/briːð/", "thở"]
    ],
    sentences: [
      ["I think this is the thing.", "Tôi nghĩ đây là thứ đó."],
      ["Thank you for the three gifts.", "Cảm ơn vì ba món quà."],
      ["The weather is better than the other day.", "Thời tiết tốt hơn hôm trước."]
    ]
  },
  {
    id: "rl", icon: "🌀", title: "Thế giới R – L", sounds: "/r/ · /l/", level: "Cấp 1",
    tip: "/r/: cuộn lưỡi lên nhưng KHÔNG chạm vòm miệng, môi hơi tròn. /l/: đầu lưỡi chạm chân răng trên. Người Việt hay lẫn hai âm này hoặc đọc /r/ thành /z/.",
    pairs: [
      ["right", "light", "/raɪt/", "/laɪt/"], ["road", "load", "/roʊd/", "/loʊd/"],
      ["red", "led", "/red/", "/led/"], ["rice", "lice", "/raɪs/", "/laɪs/"],
      ["fry", "fly", "/fraɪ/", "/flaɪ/"], ["grass", "glass", "/ɡræs/", "/ɡlæs/"],
      ["correct", "collect", "/kəˈrekt/", "/kəˈlekt/"], ["rock", "lock", "/rɑːk/", "/lɑːk/"]
    ],
    words: [
      ["red", "/red/", "màu đỏ"], ["river", "/ˈrɪvər/", "dòng sông"], ["really", "/ˈriːəli/", "thật sự"],
      ["light", "/laɪt/", "ánh sáng"], ["yellow", "/ˈjeloʊ/", "màu vàng"], ["library", "/ˈlaɪbreri/", "thư viện"],
      ["world", "/wɜːrld/", "thế giới"], ["early", "/ˈɜːrli/", "sớm"]
    ],
    sentences: [
      ["Red lorry, yellow lorry.", "Xe tải đỏ, xe tải vàng."],
      ["Larry really likes red roses.", "Larry rất thích hoa hồng đỏ."],
      ["Right now, the road is long and rainy.", "Lúc này con đường dài và có mưa."]
    ]
  },
  {
    id: "sh", icon: "🤫", title: "Thế giới SH – CH – S", sounds: "/ʃ/ · /tʃ/ · /s/", level: "Cấp 2",
    tip: "/ʃ/ (she): môi chu ra, lưỡi lùi lại, hơi ma sát êm. /s/ (see): môi bẹt, hơi hẹp và sắc. /tʃ/ (chair): bật hơi rồi chuyển thành /ʃ/. Người Việt hay đọc /ʃ/ thành /s/.",
    pairs: [
      ["ship", "sip", "/ʃɪp/", "/sɪp/"], ["she", "see", "/ʃiː/", "/siː/"],
      ["shy", "sigh", "/ʃaɪ/", "/saɪ/"], ["sheet", "seat", "/ʃiːt/", "/siːt/"],
      ["chair", "share", "/tʃer/", "/ʃer/"], ["cheap", "sheep", "/tʃiːp/", "/ʃiːp/"],
      ["watch", "wash", "/wɑːtʃ/", "/wɑːʃ/"], ["choose", "shoes", "/tʃuːz/", "/ʃuːz/"]
    ],
    words: [
      ["ship", "/ʃɪp/", "con tàu"], ["fish", "/fɪʃ/", "con cá"], ["shower", "/ˈʃaʊər/", "vòi sen"],
      ["chicken", "/ˈtʃɪkɪn/", "con gà"], ["church", "/tʃɜːrtʃ/", "nhà thờ"], ["station", "/ˈsteɪʃn/", "nhà ga"],
      ["sure", "/ʃʊr/", "chắc chắn"], ["question", "/ˈkwestʃən/", "câu hỏi"]
    ],
    sentences: [
      ["She sells seashells by the seashore.", "Cô ấy bán vỏ sò bên bờ biển."],
      ["Which cheap shoes should I choose?", "Tôi nên chọn đôi giày rẻ nào?"],
      ["Sheep should sleep in a sheltered shed.", "Cừu nên ngủ trong chuồng có mái che."]
    ]
  },
  {
    id: "vw", icon: "🌬️", title: "Thế giới V – W – Z", sounds: "/v/ · /w/ · /z/ · /dʒ/", level: "Cấp 2",
    tip: "/v/: răng trên chạm môi dưới, có rung. /w/: chu môi tròn, KHÔNG chạm răng. /z/ giống /s/ nhưng rung cổ họng. /dʒ/ (job) bật hơi rồi ma sát, không đọc thành /z/ hay /y/.",
    pairs: [
      ["vest", "west", "/vest/", "/west/"], ["vine", "wine", "/vaɪn/", "/waɪn/"],
      ["very", "berry", "/ˈveri/", "/ˈberi/"], ["vet", "wet", "/vet/", "/wet/"],
      ["zoo", "sue", "/zuː/", "/suː/"], ["bus", "buzz", "/bʌs/", "/bʌz/"],
      ["jail", "yell", "/dʒeɪl/", "/jel/"], ["jam", "sham", "/dʒæm/", "/ʃæm/"]
    ],
    words: [
      ["very", "/ˈveri/", "rất"], ["voice", "/vɔɪs/", "giọng nói"], ["village", "/ˈvɪlɪdʒ/", "ngôi làng"],
      ["water", "/ˈwɔːtər/", "nước"], ["window", "/ˈwɪndoʊ/", "cửa sổ"], ["zebra", "/ˈziːbrə/", "ngựa vằn"],
      ["job", "/dʒɑːb/", "công việc"], ["language", "/ˈlæŋɡwɪdʒ/", "ngôn ngữ"]
    ],
    sentences: [
      ["Vivian visited the very vivid village.", "Vivian thăm ngôi làng rất sống động."],
      ["We were walking west in the wet weather.", "Chúng tôi đi về phía tây trong thời tiết ẩm ướt."],
      ["Jack just enjoyed the jazz job.", "Jack vừa thích công việc chơi nhạc jazz."]
    ]
  },
  {
    id: "vowel", icon: "🎵", title: "Thế giới Nguyên âm", sounds: "/ɪ/ /iː/ · /æ/ /e/ · /ʌ/ /ɑː/", level: "Cấp 3",
    tip: "Âm dài (/iː/ sheep) kéo dài và căng môi; âm ngắn (/ɪ/ ship) ngắn, thả lỏng. /æ/ há miệng rộng như 'a' kéo ngang; /e/ há vừa. /ʌ/ ngắn, miệng mở nhẹ (cup); /ɑː/ há rộng, kéo dài (car).",
    pairs: [
      ["ship", "sheep", "/ʃɪp/", "/ʃiːp/"], ["live", "leave", "/lɪv/", "/liːv/"],
      ["full", "fool", "/fʊl/", "/fuːl/"], ["bad", "bed", "/bæd/", "/bed/"],
      ["cat", "cut", "/kæt/", "/kʌt/"], ["hat", "heart", "/hæt/", "/hɑːrt/"],
      ["pen", "pan", "/pen/", "/pæn/"], ["cup", "cop", "/kʌp/", "/kɑːp/"]
    ],
    words: [
      ["sheep", "/ʃiːp/", "con cừu"], ["bit", "/bɪt/", "một chút"], ["beat", "/biːt/", "đánh bại"],
      ["man", "/mæn/", "đàn ông"], ["bed", "/bed/", "cái giường"], ["bus", "/bʌs/", "xe buýt"],
      ["car", "/kɑːr/", "xe hơi"], ["food", "/fuːd/", "thức ăn"]
    ],
    sentences: [
      ["The sheep is on the ship.", "Con cừu ở trên tàu."],
      ["A bad man had a bed in the van.", "Một gã xấu có cái giường trong xe tải."],
      ["Please keep the big bit of cheese.", "Làm ơn giữ miếng phô mai lớn."]
    ]
  },
  {
    id: "final", icon: "🔚", title: "Thế giới Âm cuối", sounds: "-s · -ed · -t · -d · cụm phụ âm", level: "Cấp 4",
    tip: "Người Việt hay NUỐT âm cuối. Hãy phát âm rõ: -s/-es (cats /s/, dogs /z/, buses /ɪz/), -ed (walked /t/, played /d/, wanted /ɪd/). Đừng bỏ /t/, /d/, /k/, /p/ ở cuối từ.",
    pairs: [
      ["bet", "be", "/bet/", "/biː/"], ["bad", "ba", "/bæd/", "/bɑː/"],
      ["cat", "cap", "/kæt/", "/kæp/"], ["right", "rye", "/raɪt/", "/raɪ/"],
      ["walked", "walk", "/wɔːkt/", "/wɔːk/"], ["looks", "look", "/lʊks/", "/lʊk/"],
      ["hand", "ham", "/hænd/", "/hæm/"], ["bike", "buy", "/baɪk/", "/baɪ/"]
    ],
    words: [
      ["cats", "/kæts/", "những con mèo"], ["dogs", "/dɔːɡz/", "những con chó"], ["buses", "/ˈbʌsɪz/", "những xe buýt"],
      ["walked", "/wɔːkt/", "đã đi bộ"], ["played", "/pleɪd/", "đã chơi"], ["wanted", "/ˈwɑːntɪd/", "đã muốn"],
      ["asked", "/æskt/", "đã hỏi"], ["months", "/mʌnθs/", "những tháng"]
    ],
    sentences: [
      ["He walked and talked about the best tests.", "Anh ấy vừa đi vừa nói về các bài kiểm tra tốt nhất."],
      ["She asked if the dogs liked the cats.", "Cô ấy hỏi liệu những con chó có thích mèo không."],
      ["We wanted to watch the next match last night.", "Chúng tôi muốn xem trận đấu tiếp theo tối qua."]
    ]
  },
  {
    id: "boss", icon: "🏆", title: "Đấu trường Boss", sounds: "Tổng hợp mọi âm", level: "Cấp 5",
    tip: "Đọc chậm trước, rồi tăng tốc. Chú ý trọng âm, nối âm và nhịp câu. Dành cho người đã vượt qua các thế giới trước.",
    pairs: [
      ["thread", "shred", "/θred/", "/ʃred/"], ["three", "free", "/θriː/", "/friː/"],
      ["clothes", "close", "/kloʊðz/", "/kloʊz/"], ["thirty", "dirty", "/ˈθɜːrti/", "/ˈdɜːrti/"],
      ["wheel", "will", "/wiːl/", "/wɪl/"], ["lead", "read", "/liːd/", "/riːd/"],
      ["sixth", "six", "/sɪksθ/", "/sɪks/"], ["fifth", "fit", "/fɪfθ/", "/fɪt/"]
    ],
    words: [
      ["thoroughly", "/ˈθɜːroʊli/", "kỹ lưỡng"], ["rhythm", "/ˈrɪðəm/", "nhịp điệu"], ["clothes", "/kloʊðz/", "quần áo"],
      ["sixths", "/sɪksθs/", "một phần sáu"], ["particularly", "/pərˈtɪkjələrli/", "đặc biệt"], ["vegetable", "/ˈvedʒtəbl/", "rau củ"],
      ["comfortable", "/ˈkʌmftərbl/", "thoải mái"], ["statistics", "/stəˈtɪstɪks/", "thống kê"]
    ],
    sentences: [
      ["Peter Piper picked a peck of pickled peppers.", "Tongue twister kinh điển."],
      ["The sixth sick sheikh's sixth sheep is sick.", "Tongue twister siêu khó."],
      ["Through three thin thick thorns, Thursday thoroughly thrilled them.", "Thử thách TH cuối cùng."]
    ]
  }
];
