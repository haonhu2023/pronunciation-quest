// TỆP SINH TỰ ĐỘNG – đừng sửa tay. Sửa tools/lists.mjs hoặc tools/meta.json rồi chạy: npm run build:data
// IPA, đáp án đuôi -s/-ed và vị trí trọng âm lấy từ CMUdict (tools/cmu-ipa.js).
// pairs: [từ A, từ B, IPA A, IPA B, bậc] · words: [từ, IPA, nghĩa, bậc] · sentences: [câu, nghĩa, bậc]
// sorts: [từ, đáp án, "ed"|"s", bậc] · stress: [từ, "âm|tiết", vị trí trọng âm (0-based), nghĩa, bậc]

// Trọng số ưu tiên: mức ảnh hưởng tới độ dễ hiểu (tải chức năng + mức bằng chứng)
export const PRIORITY = {"final":1,"ending":0.95,"cluster":0.85,"lrn":0.8,"stress":0.8,"sh":0.75,"vowel":0.75,"th":0.6,"vb":0.55,"rhythm":0.7,"diph":0.65,"voice":0.7};

export const WORLDS = [
 {
  "id": "final",
  "cat": "final",
  "icon": "🔚",
  "title": "Âm cuối bị nuốt",
  "sounds": "/t/ /d/ /k/ /s/ /z/ /l/ /v/ cuối từ",
  "level": "Cấp 1",
  "evidence": "Lỗi được ghi nhận nhiều nhất ở người Việt. 91,3% người học trong một khảo sát tự nhận gặp khó với âm cuối. Trong một nghiên cứu, /l/ và /z/ cuối từ chỉ đọc đúng khoảng 25%.",
  "tip": "Âm /p t k/ cuối của tiếng Việt bị 'nuốt' (không bật hơi). Trong tiếng Anh phải bật nhẹ âm cuối: seat có /t/ rõ, không phải 'see'. Với /s z v l/ cuối, giữ âm thêm nửa nhịp.",
  "pairs": [
   [
    "seat",
    "see",
    "/siːt/",
    "/siː/",
    1
   ],
   [
    "meet",
    "me",
    "/miːt/",
    "/miː/",
    1
   ],
   [
    "bike",
    "buy",
    "/baɪk/",
    "/baɪ/",
    1
   ],
   [
    "wife",
    "why",
    "/waɪf/",
    "/waɪ/",
    1
   ],
   [
    "plate",
    "play",
    "/pleɪt/",
    "/pleɪ/",
    1
   ],
   [
    "road",
    "row",
    "/roʊd/",
    "/roʊ/",
    1
   ],
   [
    "feel",
    "fee",
    "/fiːl/",
    "/fiː/",
    1
   ],
   [
    "note",
    "no",
    "/noʊt/",
    "/noʊ/",
    1
   ],
   [
    "need",
    "knee",
    "/niːd/",
    "/niː/",
    2
   ],
   [
    "time",
    "tie",
    "/taɪm/",
    "/taɪ/",
    2
   ],
   [
    "size",
    "sigh",
    "/saɪz/",
    "/saɪ/",
    2
   ],
   [
    "move",
    "moo",
    "/muːv/",
    "/muː/",
    2
   ],
   [
    "keep",
    "key",
    "/kiːp/",
    "/kiː/",
    2
   ],
   [
    "light",
    "lie",
    "/laɪt/",
    "/laɪ/",
    2
   ],
   [
    "made",
    "may",
    "/meɪd/",
    "/meɪ/",
    2
   ],
   [
    "late",
    "lay",
    "/leɪt/",
    "/leɪ/",
    2
   ],
   [
    "sheet",
    "she",
    "/ʃiːt/",
    "/ʃiː/",
    2
   ],
   [
    "great",
    "gray",
    "/ɡreɪt/",
    "/ɡreɪ/",
    2
   ],
   [
    "card",
    "car",
    "/kɑːrd/",
    "/kɑːr/",
    2
   ],
   [
    "tool",
    "too",
    "/tuːl/",
    "/tuː/",
    3
   ],
   [
    "goal",
    "go",
    "/ɡoʊl/",
    "/ɡoʊ/",
    3
   ],
   [
    "mile",
    "my",
    "/maɪl/",
    "/maɪ/",
    3
   ],
   [
    "phone",
    "foe",
    "/foʊn/",
    "/foʊ/",
    3
   ],
   [
    "rain",
    "ray",
    "/reɪn/",
    "/reɪ/",
    3
   ],
   [
    "loan",
    "low",
    "/loʊn/",
    "/loʊ/",
    3
   ],
   [
    "bean",
    "bee",
    "/biːn/",
    "/biː/",
    3
   ],
   [
    "dice",
    "die",
    "/daɪs/",
    "/daɪ/",
    1
   ],
   [
    "base",
    "bay",
    "/beɪs/",
    "/beɪ/",
    2
   ],
   [
    "page",
    "pay",
    "/peɪdʒ/",
    "/peɪ/",
    2
   ],
   [
    "weed",
    "we",
    "/wiːd/",
    "/wiː/",
    3
   ]
  ],
  "words": [
   [
    "seat",
    "/siːt/",
    "chỗ ngồi",
    1
   ],
   [
    "bike",
    "/baɪk/",
    "xe đạp",
    1
   ],
   [
    "five",
    "/faɪv/",
    "số năm",
    1
   ],
   [
    "food",
    "/fuːd/",
    "thức ăn",
    1
   ],
   [
    "nice",
    "/naɪs/",
    "tốt, đẹp",
    1
   ],
   [
    "job",
    "/dʒɑːb/",
    "công việc",
    1
   ],
   [
    "cat",
    "/kæt/",
    "con mèo",
    1
   ],
   [
    "book",
    "/bʊk/",
    "quyển sách",
    1
   ],
   [
    "cheese",
    "/tʃiːz/",
    "phô mai",
    2
   ],
   [
    "school",
    "/skuːl/",
    "trường học",
    2
   ],
   [
    "life",
    "/laɪf/",
    "cuộc sống",
    2
   ],
   [
    "page",
    "/peɪdʒ/",
    "trang sách",
    2
   ],
   [
    "bus",
    "/bʌs/",
    "xe buýt",
    2
   ],
   [
    "girl",
    "/ɡɜːrl/",
    "cô gái",
    2
   ],
   [
    "help",
    "/help/",
    "giúp đỡ",
    2
   ],
   [
    "road",
    "/roʊd/",
    "con đường",
    2
   ],
   [
    "world",
    "/wɜːrld/",
    "thế giới",
    3
   ],
   [
    "music",
    "/ˈmjuːzɪk/",
    "âm nhạc",
    3
   ],
   [
    "laugh",
    "/læf/",
    "cười",
    3
   ],
   [
    "people",
    "/ˈpiːpəl/",
    "mọi người",
    3
   ],
   [
    "table",
    "/ˈteɪbəl/",
    "cái bàn",
    3
   ],
   [
    "change",
    "/tʃeɪndʒ/",
    "thay đổi",
    3
   ],
   [
    "smile",
    "/smaɪl/",
    "nụ cười",
    3
   ],
   [
    "online",
    "/ˈɔːnˌlaɪn/",
    "trực tuyến",
    3
   ],
   [
    "cake",
    "/keɪk/",
    "bánh ngọt",
    1
   ],
   [
    "shop",
    "/ʃɑːp/",
    "cửa hàng",
    1
   ],
   [
    "message",
    "/ˈmesədʒ/",
    "tin nhắn",
    2
   ],
   [
    "picnic",
    "/ˈpɪkˌnɪk/",
    "buổi dã ngoại",
    2
   ],
   [
    "basketball",
    "/ˈbæskətˌbɔːl/",
    "bóng rổ",
    3
   ],
   [
    "difficult",
    "/ˈdɪfəkəlt/",
    "khó",
    3
   ]
  ],
  "sentences": [
   [
    "I like that big black bike.",
    "Tôi thích chiếc xe đạp đen to đó.",
    1
   ],
   [
    "Take a seat and have some food.",
    "Ngồi xuống và ăn chút gì đi.",
    1
   ],
   [
    "Five kids feel good at school.",
    "Năm đứa trẻ thấy vui ở trường.",
    1
   ],
   [
    "Can you help me with this book?",
    "Bạn giúp mình với quyển sách này được không?",
    1
   ],
   [
    "My best friend has a new laptop.",
    "Bạn thân của mình có laptop mới.",
    2
   ],
   [
    "Please send the link to the group chat.",
    "Gửi đường link vào nhóm chat giúp mình nhé.",
    2
   ],
   [
    "We need to finish the test by nine.",
    "Chúng mình phải làm xong bài kiểm tra trước chín giờ.",
    2
   ],
   [
    "I lost my phone at the bus stop last night.",
    "Tối qua mình làm mất điện thoại ở bến xe buýt.",
    2
   ],
   [
    "The game was hard, but our team did well.",
    "Trận đấu khó nhưng đội mình chơi tốt.",
    3
   ],
   [
    "Could you speak a bit more slowly, please?",
    "Bạn có thể nói chậm hơn một chút được không?",
    3
   ],
   [
    "I like rice and fish.",
    "Tôi thích cơm và cá.",
    1
   ],
   [
    "Keep your desk neat.",
    "Giữ bàn học gọn gàng nhé.",
    1
   ],
   [
    "Write your name at the top of the page.",
    "Viết tên bạn ở đầu trang.",
    2
   ],
   [
    "The bike shop is next to the park.",
    "Cửa hàng xe đạp ở cạnh công viên.",
    2
   ],
   [
    "We had a picnic in the park last weekend.",
    "Cuối tuần trước chúng tôi đi dã ngoại ở công viên.",
    3
   ]
  ]
 },
 {
  "id": "ending",
  "cat": "ending",
  "icon": "➕",
  "title": "Đuôi -s và -ed",
  "sounds": "-s: /s/ /z/ /ɪz/ · -ed: /t/ /d/ /ɪd/",
  "level": "Cấp 1",
  "evidence": "Một nghiên cứu thực nghiệm thấy người học đọc -ed thành /ɪd/ gần như mọi lúc và hay thêm /s/ thừa vào cuối từ. Bỏ đuôi -s/-ed thì mất nghĩa ngữ pháp (số nhiều, quá khứ).",
  "tip": "-ed: /ɪd/ chỉ sau t, d (wanted, needed); /t/ sau âm vô thanh p, k, f, s, sh, ch (walked = 'wokt'); còn lại là /d/ (played). -s: /ɪz/ sau s, z, sh, ch, j (buses); /s/ sau p, t, k, f (cats); còn lại là /z/ (dogs).",
  "sorts": [
   [
    "walked",
    "/t/",
    "ed",
    1
   ],
   [
    "played",
    "/d/",
    "ed",
    1
   ],
   [
    "wanted",
    "/ɪd/",
    "ed",
    1
   ],
   [
    "stopped",
    "/t/",
    "ed",
    1
   ],
   [
    "cleaned",
    "/d/",
    "ed",
    1
   ],
   [
    "needed",
    "/ɪd/",
    "ed",
    1
   ],
   [
    "laughed",
    "/t/",
    "ed",
    2
   ],
   [
    "lived",
    "/d/",
    "ed",
    2
   ],
   [
    "watched",
    "/t/",
    "ed",
    2
   ],
   [
    "started",
    "/ɪd/",
    "ed",
    2
   ],
   [
    "called",
    "/d/",
    "ed",
    2
   ],
   [
    "missed",
    "/t/",
    "ed",
    2
   ],
   [
    "decided",
    "/ɪd/",
    "ed",
    3
   ],
   [
    "liked",
    "/t/",
    "ed",
    3
   ],
   [
    "studied",
    "/d/",
    "ed",
    3
   ],
   [
    "ended",
    "/ɪd/",
    "ed",
    3
   ],
   [
    "cats",
    "/s/",
    "s",
    1
   ],
   [
    "dogs",
    "/z/",
    "s",
    1
   ],
   [
    "buses",
    "/ɪz/",
    "s",
    1
   ],
   [
    "books",
    "/s/",
    "s",
    1
   ],
   [
    "eyes",
    "/z/",
    "s",
    1
   ],
   [
    "maps",
    "/s/",
    "s",
    1
   ],
   [
    "watches",
    "/ɪz/",
    "s",
    2
   ],
   [
    "phones",
    "/z/",
    "s",
    2
   ],
   [
    "classes",
    "/ɪz/",
    "s",
    2
   ],
   [
    "games",
    "/z/",
    "s",
    2
   ],
   [
    "boxes",
    "/ɪz/",
    "s",
    2
   ],
   [
    "friends",
    "/z/",
    "s",
    2
   ],
   [
    "pages",
    "/ɪz/",
    "s",
    3
   ],
   [
    "months",
    "/s/",
    "s",
    3
   ],
   [
    "clothes",
    "/z/",
    "s",
    3
   ],
   [
    "changes",
    "/ɪz/",
    "s",
    3
   ],
   [
    "jumped",
    "/t/",
    "ed",
    1
   ],
   [
    "painted",
    "/ɪd/",
    "ed",
    2
   ],
   [
    "kisses",
    "/ɪz/",
    "s",
    2
   ],
   [
    "laughs",
    "/s/",
    "s",
    3
   ]
  ],
  "words": [
   [
    "walked",
    "/wɔːkt/",
    "đã đi bộ",
    1
   ],
   [
    "played",
    "/pleɪd/",
    "đã chơi",
    1
   ],
   [
    "wanted",
    "/ˈwɔːntɪd/",
    "đã muốn",
    1
   ],
   [
    "cats",
    "/kæts/",
    "những con mèo",
    1
   ],
   [
    "dogs",
    "/dɑːɡz/",
    "những con chó",
    1
   ],
   [
    "watches",
    "/ˈwɑːtʃəz/",
    "những chiếc đồng hồ",
    1
   ],
   [
    "missed",
    "/mɪst/",
    "đã lỡ",
    1
   ],
   [
    "lived",
    "/lɪvd/",
    "đã sống",
    1
   ],
   [
    "helped",
    "/helpt/",
    "đã giúp",
    2
   ],
   [
    "finished",
    "/ˈfɪnɪʃt/",
    "đã hoàn thành",
    2
   ],
   [
    "decided",
    "/dɪˈsaɪdɪd/",
    "đã quyết định",
    2
   ],
   [
    "studied",
    "/ˈstʌdid/",
    "đã học",
    2
   ],
   [
    "classes",
    "/ˈklæsəz/",
    "các lớp học",
    2
   ],
   [
    "friends",
    "/frendz/",
    "bạn bè",
    2
   ],
   [
    "games",
    "/ɡeɪmz/",
    "trò chơi",
    2
   ],
   [
    "books",
    "/bʊks/",
    "những quyển sách",
    2
   ],
   [
    "laughed",
    "/læft/",
    "đã cười",
    3
   ],
   [
    "changed",
    "/tʃeɪndʒd/",
    "đã thay đổi",
    3
   ],
   [
    "answered",
    "/ˈænsərd/",
    "đã trả lời",
    3
   ],
   [
    "practiced",
    "/ˈpræktəst/",
    "đã luyện tập",
    3
   ],
   [
    "boxes",
    "/ˈbɑːksəz/",
    "những cái hộp",
    3
   ],
   [
    "chooses",
    "/ˈtʃuːzəz/",
    "chọn (ngôi thứ ba)",
    3
   ],
   [
    "posted",
    "/ˈpoʊstɪd/",
    "đã đăng",
    3
   ],
   [
    "washes",
    "/ˈwɑːʃɪz/",
    "rửa (ngôi thứ ba)",
    3
   ],
   [
    "jumped",
    "/dʒʌmpt/",
    "đã nhảy",
    1
   ],
   [
    "opened",
    "/ˈoʊpənd/",
    "đã mở",
    1
   ],
   [
    "painted",
    "/ˈpeɪntɪd/",
    "đã sơn, vẽ",
    2
   ],
   [
    "invited",
    "/ˌɪnˈvaɪtəd/",
    "đã mời",
    2
   ],
   [
    "brushes",
    "/ˈbrʌʃɪz/",
    "bàn chải (số nhiều)",
    3
   ],
   [
    "recommended",
    "/ˌrekəˈmendɪd/",
    "đã gợi ý",
    3
   ]
  ],
  "sentences": [
   [
    "She walked to the shops and bought two books.",
    "Cô ấy đi bộ tới cửa hàng và mua hai quyển sách.",
    1
   ],
   [
    "We played games and watched films last night.",
    "Tối qua chúng mình chơi game và xem phim.",
    1
   ],
   [
    "My parents cooked dinner and cleaned the kitchen.",
    "Bố mẹ mình nấu bữa tối và dọn bếp.",
    1
   ],
   [
    "He needed new glasses because his eyes hurt.",
    "Anh ấy cần kính mới vì mắt bị đau.",
    2
   ],
   [
    "I texted my friends and asked about the homework.",
    "Mình nhắn tin cho bạn bè hỏi về bài tập về nhà.",
    2
   ],
   [
    "The students finished their projects on Tuesday.",
    "Các bạn học sinh làm xong dự án vào thứ Ba.",
    2
   ],
   [
    "She posted three photos and got fifty likes.",
    "Cô ấy đăng ba tấm ảnh và được năm mươi lượt thích.",
    2
   ],
   [
    "We waited for the buses for twenty minutes.",
    "Chúng mình đợi xe buýt hai mươi phút.",
    3
   ],
   [
    "He practiced his speeches in front of his classmates.",
    "Anh ấy tập bài nói trước các bạn cùng lớp.",
    3
   ],
   [
    "The teacher checked our answers and smiled.",
    "Cô giáo kiểm tra câu trả lời của chúng mình rồi mỉm cười.",
    3
   ],
   [
    "I opened the box and smiled.",
    "Tôi mở hộp và mỉm cười.",
    1
   ],
   [
    "She jumped and laughed.",
    "Cô ấy nhảy lên và cười.",
    1
   ],
   [
    "They painted the walls and fixed the doors.",
    "Họ sơn tường và sửa cửa.",
    2
   ],
   [
    "He invited his friends to his party.",
    "Anh ấy mời bạn bè đến bữa tiệc của mình.",
    2
   ],
   [
    "The teachers recommended two books and three videos.",
    "Các thầy cô gợi ý hai cuốn sách và ba video.",
    3
   ]
  ]
 },
 {
  "id": "cluster",
  "cat": "cluster",
  "icon": "🧩",
  "title": "Cụm phụ âm",
  "sounds": "str · spr · sk · sts · nds · lt",
  "level": "Cấp 2",
  "evidence": "Tiếng Việt không có cụm phụ âm. Các nghiên cứu ở người học Việt ghi nhận hai kiểu lỗi: bỏ bớt phụ âm (desk → 'des') và chèn nguyên âm (sport → 'support'). Một khảo sát 150 sinh viên chuyên Anh cũng cho thấy lỗi âm vẫn là trở ngại chính.",
  "tip": "Không chèn 'ơ' giữa các phụ âm: street là /striːt/ một âm tiết, không đọc 'xơ-tri-t'. Đọc chậm từng phụ âm rồi ghép nhanh dần: s-t-r → str.",
  "pairs": [
   [
    "sport",
    "support",
    "/spɔːrt/",
    "/səˈpɔːrt/",
    1
   ],
   [
    "play",
    "pay",
    "/pleɪ/",
    "/peɪ/",
    1
   ],
   [
    "glass",
    "gas",
    "/ɡlæs/",
    "/ɡæs/",
    1
   ],
   [
    "desk",
    "deck",
    "/desk/",
    "/dek/",
    1
   ],
   [
    "fast",
    "fat",
    "/fæst/",
    "/fæt/",
    1
   ],
   [
    "tree",
    "tea",
    "/triː/",
    "/tiː/",
    1
   ],
   [
    "grow",
    "go",
    "/ɡroʊ/",
    "/ɡoʊ/",
    1
   ],
   [
    "pray",
    "pay",
    "/preɪ/",
    "/peɪ/",
    1
   ],
   [
    "stop",
    "top",
    "/stɑːp/",
    "/tɑːp/",
    1
   ],
   [
    "blow",
    "below",
    "/bloʊ/",
    "/bɪˈloʊ/",
    2
   ],
   [
    "friend",
    "fend",
    "/frend/",
    "/fend/",
    2
   ],
   [
    "flight",
    "fight",
    "/flaɪt/",
    "/faɪt/",
    2
   ],
   [
    "stay",
    "say",
    "/steɪ/",
    "/seɪ/",
    2
   ],
   [
    "smile",
    "mile",
    "/smaɪl/",
    "/maɪl/",
    2
   ],
   [
    "spot",
    "pot",
    "/spɑːt/",
    "/pɑːt/",
    2
   ],
   [
    "snow",
    "no",
    "/snoʊ/",
    "/noʊ/",
    2
   ],
   [
    "plane",
    "pain",
    "/pleɪn/",
    "/peɪn/",
    2
   ],
   [
    "bread",
    "bed",
    "/bred/",
    "/bed/",
    2
   ],
   [
    "train",
    "rain",
    "/treɪn/",
    "/reɪn/",
    2
   ],
   [
    "texts",
    "tests",
    "/teksts/",
    "/tests/",
    3
   ],
   [
    "lamp",
    "lap",
    "/læmp/",
    "/læp/",
    3
   ],
   [
    "milk",
    "mill",
    "/mɪlk/",
    "/mɪl/",
    3
   ],
   [
    "belt",
    "bell",
    "/belt/",
    "/bel/",
    3
   ],
   [
    "film",
    "fill",
    "/fɪlm/",
    "/fɪl/",
    3
   ],
   [
    "world",
    "word",
    "/wɜːrld/",
    "/wɜːrd/",
    3
   ],
   [
    "build",
    "bill",
    "/bɪld/",
    "/bɪl/",
    3
   ],
   [
    "slow",
    "low",
    "/sloʊ/",
    "/loʊ/",
    1
   ],
   [
    "black",
    "back",
    "/blæk/",
    "/bæk/",
    2
   ],
   [
    "clean",
    "keen",
    "/kliːn/",
    "/kiːn/",
    2
   ],
   [
    "spend",
    "send",
    "/spend/",
    "/send/",
    3
   ]
  ],
  "words": [
   [
    "street",
    "/striːt/",
    "đường phố",
    1
   ],
   [
    "spring",
    "/sprɪŋ/",
    "mùa xuân",
    1
   ],
   [
    "desk",
    "/desk/",
    "bàn học",
    1
   ],
   [
    "friend",
    "/frend/",
    "người bạn",
    1
   ],
   [
    "green",
    "/ɡriːn/",
    "màu xanh lá",
    1
   ],
   [
    "stop",
    "/stɑːp/",
    "dừng lại",
    1
   ],
   [
    "class",
    "/klæs/",
    "lớp học",
    1
   ],
   [
    "play",
    "/pleɪ/",
    "chơi",
    1
   ],
   [
    "asked",
    "/æskt/",
    "đã hỏi",
    2
   ],
   [
    "friends",
    "/frendz/",
    "bạn bè",
    2
   ],
   [
    "world",
    "/wɜːrld/",
    "thế giới",
    2
   ],
   [
    "smart",
    "/smɑːrt/",
    "thông minh",
    2
   ],
   [
    "flight",
    "/flaɪt/",
    "chuyến bay",
    2
   ],
   [
    "strong",
    "/strɔːŋ/",
    "khỏe, mạnh",
    2
   ],
   [
    "project",
    "/ˈprɑːdʒekt/",
    "dự án",
    2
   ],
   [
    "slides",
    "/slaɪdz/",
    "trang trình chiếu",
    2
   ],
   [
    "texts",
    "/teksts/",
    "tin nhắn",
    3
   ],
   [
    "months",
    "/mʌnθs/",
    "những tháng",
    3
   ],
   [
    "breakfast",
    "/ˈbrekfəst/",
    "bữa sáng",
    3
   ],
   [
    "desks",
    "/desks/",
    "những cái bàn",
    3
   ],
   [
    "scripts",
    "/skrɪpts/",
    "kịch bản",
    3
   ],
   [
    "abstract",
    "/æbˈstrækt/",
    "trừu tượng",
    3
   ],
   [
    "instructions",
    "/ɪnˈstrʌkʃənz/",
    "hướng dẫn",
    3
   ],
   [
    "twelfth",
    "/twelfθ/",
    "thứ mười hai",
    3
   ],
   [
    "blue",
    "/bluː/",
    "màu xanh dương",
    1
   ],
   [
    "sleep",
    "/sliːp/",
    "ngủ",
    1
   ],
   [
    "plastic",
    "/ˈplæstɪk/",
    "nhựa",
    2
   ],
   [
    "grandmother",
    "/ˈɡrændˌmʌðər/",
    "bà",
    2
   ],
   [
    "tasks",
    "/tæsks/",
    "nhiệm vụ",
    3
   ],
   [
    "exactly",
    "/ɪɡˈzæktli/",
    "chính xác",
    3
   ]
  ],
  "sentences": [
   [
    "Spring is the start of the school year.",
    "Mùa xuân là lúc bắt đầu năm học.",
    1
   ],
   [
    "Stop playing and start your homework.",
    "Dừng chơi và bắt đầu làm bài tập đi.",
    1
   ],
   [
    "The train stops at the next street.",
    "Tàu dừng ở con phố tiếp theo.",
    1
   ],
   [
    "My friends asked for the best desk.",
    "Bạn mình xin chiếc bàn tốt nhất.",
    2
   ],
   [
    "Please print the slides for the class presentation.",
    "In giúp mình các trang chiếu cho bài thuyết trình của lớp.",
    2
   ],
   [
    "Strong students still ask simple questions.",
    "Học sinh giỏi vẫn hỏi những câu đơn giản.",
    2
   ],
   [
    "The guests sat in the front row and clapped.",
    "Khách mời ngồi hàng đầu và vỗ tay.",
    2
   ],
   [
    "She sent six texts before breakfast.",
    "Cô ấy gửi sáu tin nhắn trước bữa sáng.",
    3
   ],
   [
    "I spent the first twelve months studying grammar.",
    "Mình dành mười hai tháng đầu tiên để học ngữ pháp.",
    3
   ],
   [
    "We tested the script and fixed the bugs.",
    "Chúng mình chạy thử kịch bản và sửa lỗi.",
    3
   ],
   [
    "The black cat sleeps.",
    "Con mèo đen đang ngủ.",
    1
   ],
   [
    "Drink a glass of milk.",
    "Uống một ly sữa nhé.",
    1
   ],
   [
    "My grandmother grows plants in the garden.",
    "Bà tôi trồng cây trong vườn.",
    2
   ],
   [
    "Please close the door and switch off the light.",
    "Làm ơn đóng cửa và tắt đèn.",
    2
   ],
   [
    "She asks three questions in every class.",
    "Cô ấy hỏi ba câu trong mỗi buổi học.",
    3
   ]
  ]
 },
 {
  "id": "lrn",
  "cat": "lrn",
  "icon": "🌀",
  "title": "L – R – N",
  "sounds": "/l/ · /r/ · /n/",
  "level": "Cấp 2",
  "evidence": "L–R là cặp có tải chức năng cao (rất nhiều cặp từ như light/right). Theo Deterding, thay /n/ cho /l/ và /l/ cho /r/ là những lỗi gây khó hiểu nhất. Người miền Bắc hay lẫn n/l, nhưng đây là quan sát trong giảng dạy, chưa có nghiên cứu xác nhận.",
  "tip": "/l/: đầu lưỡi chạm chân răng trên, hơi thoát hai bên. /n/: cũng chạm chỗ đó nhưng hơi đi ra MŨI. /r/: cuộn lưỡi lên, KHÔNG chạm vòm miệng, môi hơi tròn, không rung như 'r' tiếng Việt.",
  "pairs": [
   [
    "light",
    "right",
    "/laɪt/",
    "/raɪt/",
    1
   ],
   [
    "long",
    "wrong",
    "/lɔːŋ/",
    "/rɔːŋ/",
    1
   ],
   [
    "lead",
    "read",
    "/liːd/",
    "/riːd/",
    1
   ],
   [
    "night",
    "light",
    "/naɪt/",
    "/laɪt/",
    1
   ],
   [
    "know",
    "low",
    "/noʊ/",
    "/loʊ/",
    1
   ],
   [
    "fly",
    "fry",
    "/flaɪ/",
    "/fraɪ/",
    1
   ],
   [
    "net",
    "let",
    "/net/",
    "/let/",
    1
   ],
   [
    "red",
    "led",
    "/red/",
    "/led/",
    1
   ],
   [
    "collect",
    "correct",
    "/kəˈlekt/",
    "/kəˈrekt/",
    2
   ],
   [
    "rice",
    "lice",
    "/raɪs/",
    "/laɪs/",
    2
   ],
   [
    "grass",
    "glass",
    "/ɡræs/",
    "/ɡlæs/",
    2
   ],
   [
    "road",
    "load",
    "/roʊd/",
    "/loʊd/",
    2
   ],
   [
    "rock",
    "lock",
    "/rɑːk/",
    "/lɑːk/",
    2
   ],
   [
    "play",
    "pray",
    "/pleɪ/",
    "/preɪ/",
    2
   ],
   [
    "lane",
    "rain",
    "/leɪn/",
    "/reɪn/",
    2
   ],
   [
    "lot",
    "not",
    "/lɑːt/",
    "/nɑːt/",
    2
   ],
   [
    "line",
    "nine",
    "/laɪn/",
    "/naɪn/",
    3
   ],
   [
    "late",
    "rate",
    "/leɪt/",
    "/reɪt/",
    3
   ],
   [
    "alive",
    "arrive",
    "/əˈlaɪv/",
    "/əˈraɪv/",
    3
   ],
   [
    "glow",
    "grow",
    "/ɡloʊ/",
    "/ɡroʊ/",
    3
   ],
   [
    "cloud",
    "crowd",
    "/klaʊd/",
    "/kraʊd/",
    3
   ],
   [
    "lamp",
    "ramp",
    "/læmp/",
    "/ræmp/",
    3
   ],
   [
    "lid",
    "rid",
    "/lɪd/",
    "/rɪd/",
    3
   ],
   [
    "low",
    "row",
    "/loʊ/",
    "/roʊ/",
    3
   ],
   [
    "lake",
    "rake",
    "/leɪk/",
    "/reɪk/",
    1
   ],
   [
    "liver",
    "river",
    "/ˈlɪvər/",
    "/ˈrɪvər/",
    2
   ],
   [
    "need",
    "lead",
    "/niːd/",
    "/liːd/",
    2
   ],
   [
    "clown",
    "crown",
    "/klaʊn/",
    "/kraʊn/",
    3
   ]
  ],
  "words": [
   [
    "light",
    "/laɪt/",
    "ánh sáng",
    1
   ],
   [
    "right",
    "/raɪt/",
    "đúng, bên phải",
    1
   ],
   [
    "night",
    "/naɪt/",
    "ban đêm",
    1
   ],
   [
    "red",
    "/red/",
    "màu đỏ",
    1
   ],
   [
    "no",
    "/noʊ/",
    "không",
    1
   ],
   [
    "rice",
    "/raɪs/",
    "cơm, gạo",
    1
   ],
   [
    "road",
    "/roʊd/",
    "con đường",
    1
   ],
   [
    "long",
    "/lɔːŋ/",
    "dài",
    1
   ],
   [
    "really",
    "/ˈrɪli/",
    "thật sự",
    2
   ],
   [
    "library",
    "/ˈlaɪˌbreri/",
    "thư viện",
    2
   ],
   [
    "lunch",
    "/lʌntʃ/",
    "bữa trưa",
    2
   ],
   [
    "river",
    "/ˈrɪvər/",
    "dòng sông",
    2
   ],
   [
    "girl",
    "/ɡɜːrl/",
    "cô gái",
    2
   ],
   [
    "travel",
    "/ˈtrævəl/",
    "du lịch",
    2
   ],
   [
    "problem",
    "/ˈprɑːbləm/",
    "vấn đề",
    2
   ],
   [
    "early",
    "/ˈɜːrli/",
    "sớm",
    2
   ],
   [
    "already",
    "/ɔːlˈredi/",
    "đã rồi",
    3
   ],
   [
    "brilliant",
    "/ˈbrɪljənt/",
    "xuất sắc",
    3
   ],
   [
    "parallel",
    "/ˈperəˌlel/",
    "song song",
    3
   ],
   [
    "relevant",
    "/ˈreləvənt/",
    "liên quan",
    3
   ],
   [
    "regularly",
    "/ˈreɡjələrli/",
    "thường xuyên",
    3
   ],
   [
    "rarely",
    "/ˈrerli/",
    "hiếm khi",
    3
   ],
   [
    "rural",
    "/ˈrʊrəl/",
    "nông thôn",
    3
   ],
   [
    "literally",
    "/ˈlɪtərəli/",
    "theo nghĩa đen",
    3
   ],
   [
    "rain",
    "/reɪn/",
    "mưa",
    1
   ],
   [
    "lemon",
    "/ˈlemən/",
    "quả chanh",
    1
   ],
   [
    "yellow",
    "/ˈjeloʊ/",
    "màu vàng",
    2
   ],
   [
    "rabbit",
    "/ˈræbət/",
    "con thỏ",
    2
   ],
   [
    "laboratory",
    "/ˈlæbrəˌtɔːri/",
    "phòng thí nghiệm",
    3
   ],
   [
    "responsible",
    "/riˈspɑːnsəbəl/",
    "có trách nhiệm",
    3
   ]
  ],
  "sentences": [
   [
    "Turn right at the light near the library.",
    "Rẽ phải ở đèn gần thư viện.",
    1
   ],
   [
    "No one knows the long road at night.",
    "Không ai biết con đường dài vào ban đêm.",
    1
   ],
   [
    "Please read the rules before you play.",
    "Đọc luật trước khi chơi nhé.",
    1
   ],
   [
    "Let me know when the class is over.",
    "Báo mình biết khi nào lớp học xong nhé.",
    1
   ],
   [
    "Larry really likes rice for lunch.",
    "Larry rất thích ăn cơm trưa.",
    2
   ],
   [
    "I learned a lot from the online lesson.",
    "Mình học được nhiều từ bài học trực tuyến.",
    2
   ],
   [
    "The library is closed on rainy holidays.",
    "Thư viện đóng cửa vào những ngày lễ mưa.",
    2
   ],
   [
    "Red lorry, yellow lorry.",
    "Xe tải đỏ, xe tải vàng.",
    3
   ],
   [
    "Her brother collects rare red rocks.",
    "Anh trai cô ấy sưu tầm những viên đá đỏ hiếm.",
    3
   ],
   [
    "Really, I would rather relax in the living room.",
    "Thật ra mình muốn thư giãn ở phòng khách hơn.",
    3
   ],
   [
    "Look at the red rose.",
    "Nhìn bông hồng đỏ kìa.",
    1
   ],
   [
    "Lily needs a new rug.",
    "Lily cần một tấm thảm mới.",
    1
   ],
   [
    "The rain fell all night long.",
    "Mưa rơi suốt đêm.",
    2
   ],
   [
    "Please lend me your ruler.",
    "Cho tôi mượn cây thước nhé.",
    2
   ],
   [
    "Our neighbor really loves yellow lilies.",
    "Hàng xóm của chúng tôi rất thích hoa ly vàng.",
    3
   ]
  ]
 },
 {
  "id": "sh",
  "cat": "sh",
  "icon": "🤫",
  "title": "S – SH – Z – J",
  "sounds": "/s/ /ʃ/ /z/ /tʃ/ /dʒ/",
  "level": "Cấp 3",
  "evidence": "Theo quan sát lớp học, /ʃ/ hay bị nghe thành /s/ (shoe → 'sue') hơn chiều ngược lại. Một nghiên cứu Việt Nam cũng xác nhận người học lẫn /ʃ/ với /s/. /z/ và /dʒ/ cuối từ thường bị bỏ hoặc đọc thành /s/.",
  "tip": "/ʃ/ (she): chu môi ra trước, lưỡi lùi lại, hơi êm như suỵt. /s/ (see): môi bẹt, hơi sắc. /z/ = /s/ + rung cổ họng (đặt tay lên cổ để cảm nhận). /dʒ/ (job): bật như 'ch' nhưng có rung, không đọc thành 'z' hay 'd'.",
  "pairs": [
   [
    "ship",
    "sip",
    "/ʃɪp/",
    "/sɪp/",
    1
   ],
   [
    "she",
    "see",
    "/ʃiː/",
    "/siː/",
    1
   ],
   [
    "shoe",
    "sue",
    "/ʃuː/",
    "/suː/",
    1
   ],
   [
    "sheet",
    "seat",
    "/ʃiːt/",
    "/siːt/",
    1
   ],
   [
    "sell",
    "shell",
    "/sel/",
    "/ʃel/",
    1
   ],
   [
    "sock",
    "shock",
    "/sɑːk/",
    "/ʃɑːk/",
    1
   ],
   [
    "chair",
    "share",
    "/tʃer/",
    "/ʃer/",
    1
   ],
   [
    "bus",
    "buzz",
    "/bʌs/",
    "/bʌz/",
    1
   ],
   [
    "save",
    "shave",
    "/seɪv/",
    "/ʃeɪv/",
    2
   ],
   [
    "same",
    "shame",
    "/seɪm/",
    "/ʃeɪm/",
    2
   ],
   [
    "watch",
    "wash",
    "/wɑːtʃ/",
    "/wɑːʃ/",
    2
   ],
   [
    "cheap",
    "sheep",
    "/tʃiːp/",
    "/ʃiːp/",
    2
   ],
   [
    "choose",
    "shoes",
    "/tʃuːz/",
    "/ʃuːz/",
    2
   ],
   [
    "chin",
    "shin",
    "/tʃɪn/",
    "/ʃɪn/",
    2
   ],
   [
    "joke",
    "choke",
    "/dʒoʊk/",
    "/tʃoʊk/",
    2
   ],
   [
    "rise",
    "rice",
    "/raɪz/",
    "/raɪs/",
    2
   ],
   [
    "cheap",
    "jeep",
    "/tʃiːp/",
    "/dʒiːp/",
    2
   ],
   [
    "catch",
    "cash",
    "/kætʃ/",
    "/kæʃ/",
    3
   ],
   [
    "match",
    "mash",
    "/mætʃ/",
    "/mæʃ/",
    3
   ],
   [
    "ice",
    "eyes",
    "/aɪs/",
    "/aɪz/",
    3
   ],
   [
    "place",
    "plays",
    "/pleɪs/",
    "/pleɪz/",
    3
   ],
   [
    "price",
    "prize",
    "/praɪs/",
    "/praɪz/",
    3
   ],
   [
    "sink",
    "zinc",
    "/sɪŋk/",
    "/zɪŋk/",
    3
   ],
   [
    "chip",
    "ship",
    "/tʃɪp/",
    "/ʃɪp/",
    1
   ],
   [
    "shine",
    "sign",
    "/ʃaɪn/",
    "/saɪn/",
    2
   ],
   [
    "shore",
    "sore",
    "/ʃɔːr/",
    "/sɔːr/",
    2
   ],
   [
    "sue",
    "zoo",
    "/suː/",
    "/zuː/",
    3
   ]
  ],
  "words": [
   [
    "she",
    "/ʃiː/",
    "cô ấy",
    1
   ],
   [
    "fish",
    "/fɪʃ/",
    "con cá",
    1
   ],
   [
    "shop",
    "/ʃɑːp/",
    "cửa hàng",
    1
   ],
   [
    "sure",
    "/ʃʊr/",
    "chắc chắn",
    1
   ],
   [
    "zoo",
    "/zuː/",
    "sở thú",
    1
   ],
   [
    "job",
    "/dʒɑːb/",
    "công việc",
    1
   ],
   [
    "chair",
    "/tʃer/",
    "cái ghế",
    1
   ],
   [
    "wash",
    "/wɑːʃ/",
    "rửa",
    1
   ],
   [
    "station",
    "/ˈsteɪʃən/",
    "nhà ga",
    2
   ],
   [
    "music",
    "/ˈmjuːzɪk/",
    "âm nhạc",
    2
   ],
   [
    "orange",
    "/ˈɔːrəndʒ/",
    "quả cam",
    2
   ],
   [
    "shower",
    "/ˈʃaʊər/",
    "vòi sen",
    2
   ],
   [
    "chicken",
    "/ˈtʃɪkən/",
    "con gà",
    2
   ],
   [
    "teacher",
    "/ˈtiːtʃər/",
    "giáo viên",
    2
   ],
   [
    "shoulder",
    "/ˈʃoʊldər/",
    "vai",
    2
   ],
   [
    "jacket",
    "/ˈdʒækət/",
    "áo khoác",
    2
   ],
   [
    "vision",
    "/ˈvɪʒən/",
    "tầm nhìn",
    3
   ],
   [
    "pleasure",
    "/ˈpleʒər/",
    "niềm vui",
    3
   ],
   [
    "machine",
    "/məˈʃiːn/",
    "máy móc",
    3
   ],
   [
    "special",
    "/ˈspeʃəl/",
    "đặc biệt",
    3
   ],
   [
    "suggestion",
    "/səˈdʒestʃən/",
    "gợi ý",
    3
   ],
   [
    "measure",
    "/ˈmeʒər/",
    "đo lường",
    3
   ],
   [
    "usually",
    "/ˈjuːʒəwəli/",
    "thường thường",
    3
   ],
   [
    "television",
    "/ˈteləˌvɪʒən/",
    "ti vi",
    3
   ],
   [
    "shoe",
    "/ʃuː/",
    "chiếc giày",
    1
   ],
   [
    "juice",
    "/dʒuːs/",
    "nước ép",
    1
   ],
   [
    "chocolate",
    "/ˈtʃɔːklət/",
    "sô-cô-la",
    2
   ],
   [
    "fashion",
    "/ˈfæʃən/",
    "thời trang",
    2
   ],
   [
    "decision",
    "/dɪˈsɪʒən/",
    "quyết định",
    3
   ],
   [
    "occasion",
    "/əˈkeɪʒən/",
    "dịp",
    3
   ]
  ],
  "sentences": [
   [
    "Sure, the shop near the station is cheap.",
    "Chắc chắn rồi, cửa hàng gần ga rẻ lắm.",
    1
   ],
   [
    "Which chair should I choose?",
    "Mình nên chọn cái ghế nào?",
    1
   ],
   [
    "Please put the cheese on the dish.",
    "Đặt phô mai lên đĩa giúp mình.",
    1
   ],
   [
    "Jim enjoys jazz music at the zoo.",
    "Jim thích nhạc jazz ở sở thú.",
    2
   ],
   [
    "Wash your hands before you share the chips.",
    "Rửa tay trước khi chia khoai tây chiên nhé.",
    2
   ],
   [
    "Show me the shoes you chose.",
    "Cho mình xem đôi giày bạn đã chọn.",
    2
   ],
   [
    "The machine makes fresh orange juice.",
    "Cái máy làm nước cam tươi.",
    2
   ],
   [
    "She sells seashells by the seashore.",
    "Cô ấy bán vỏ sò bên bờ biển.",
    3
   ],
   [
    "I usually watch the show on my phone.",
    "Mình thường xem chương trình trên điện thoại.",
    3
   ],
   [
    "Her special project is about ocean pollution.",
    "Dự án đặc biệt của cô ấy nói về ô nhiễm đại dương.",
    3
   ],
   [
    "She has a new shirt.",
    "Cô ấy có một chiếc áo sơ mi mới.",
    1
   ],
   [
    "Shut the door, please.",
    "Làm ơn đóng cửa lại.",
    1
   ],
   [
    "Which shoes should I wear?",
    "Tôi nên đi đôi giày nào?",
    2
   ],
   [
    "The children enjoy chocolate and cheese.",
    "Bọn trẻ thích sô-cô-la và phô mai.",
    2
   ],
   [
    "It was a difficult decision for the whole class.",
    "Đó là một quyết định khó với cả lớp.",
    3
   ]
  ]
 },
 {
  "id": "vowel",
  "cat": "vowel",
  "icon": "🎵",
  "title": "Nguyên âm dài – ngắn",
  "sounds": "/ɪ/–/iː/ · /ʊ/–/uː/ · /æ/–/e/–/ʌ/",
  "level": "Cấp 3",
  "evidence": "Các nghiên cứu ghi nhận lỗi độ dài nguyên âm do thói quen tiếng mẹ đẻ. /iː/–/ɪ/ là cặp có tải chức năng cao. Theo Gao & Weinberger (2018), người nghe đánh giá lỗi nguyên âm là 'nặng giọng' hơn lỗi phụ âm.",
  "tip": "Âm dài /iː/ /uː/: căng môi, kéo dài gấp đôi (sheep, pool). Âm ngắn /ɪ/ /ʊ/: thả lỏng, ngắn gọn, gần 'i' và 'ư' (ship, pull). /æ/ (cat): há miệng rộng, kéo khóe môi sang ngang. /e/ (bed): há vừa. /ʌ/ (cut): ngắn, giống 'ă'.",
  "pairs": [
   [
    "ship",
    "sheep",
    "/ʃɪp/",
    "/ʃiːp/",
    1
   ],
   [
    "live",
    "leave",
    "/lɪv/",
    "/liːv/",
    1
   ],
   [
    "sit",
    "seat",
    "/sɪt/",
    "/siːt/",
    1
   ],
   [
    "full",
    "fool",
    "/fʊl/",
    "/fuːl/",
    1
   ],
   [
    "pull",
    "pool",
    "/pʊl/",
    "/puːl/",
    1
   ],
   [
    "bad",
    "bed",
    "/bæd/",
    "/bed/",
    1
   ],
   [
    "cat",
    "cut",
    "/kæt/",
    "/kʌt/",
    1
   ],
   [
    "man",
    "men",
    "/mæn/",
    "/men/",
    1
   ],
   [
    "fit",
    "feet",
    "/fɪt/",
    "/fiːt/",
    2
   ],
   [
    "hit",
    "heat",
    "/hɪt/",
    "/hiːt/",
    2
   ],
   [
    "bit",
    "beat",
    "/bɪt/",
    "/biːt/",
    2
   ],
   [
    "fill",
    "feel",
    "/fɪl/",
    "/fiːl/",
    2
   ],
   [
    "still",
    "steal",
    "/stɪl/",
    "/stiːl/",
    2
   ],
   [
    "cap",
    "cup",
    "/kæp/",
    "/kʌp/",
    2
   ],
   [
    "hat",
    "hut",
    "/hæt/",
    "/hʌt/",
    2
   ],
   [
    "ran",
    "run",
    "/ræn/",
    "/rʌn/",
    2
   ],
   [
    "look",
    "Luke",
    "/lʊk/",
    "/luːk/",
    3
   ],
   [
    "bag",
    "beg",
    "/bæɡ/",
    "/beɡ/",
    3
   ],
   [
    "pan",
    "pen",
    "/pæn/",
    "/pen/",
    3
   ],
   [
    "sat",
    "set",
    "/sæt/",
    "/set/",
    3
   ],
   [
    "cop",
    "cup",
    "/kɑːp/",
    "/kʌp/",
    3
   ],
   [
    "cart",
    "cut",
    "/kɑːrt/",
    "/kʌt/",
    3
   ],
   [
    "dock",
    "duck",
    "/dɑːk/",
    "/dʌk/",
    3
   ],
   [
    "sleep",
    "slip",
    "/sliːp/",
    "/slɪp/",
    1
   ],
   [
    "pack",
    "peck",
    "/pæk/",
    "/pek/",
    2
   ],
   [
    "luck",
    "lack",
    "/lʌk/",
    "/læk/",
    2
   ],
   [
    "read",
    "rid",
    "/riːd/",
    "/rɪd/",
    3
   ]
  ],
  "words": [
   [
    "sheep",
    "/ʃiːp/",
    "con cừu",
    1
   ],
   [
    "ship",
    "/ʃɪp/",
    "con tàu",
    1
   ],
   [
    "leave",
    "/liːv/",
    "rời đi",
    1
   ],
   [
    "live",
    "/lɪv/",
    "sống",
    1
   ],
   [
    "pool",
    "/puːl/",
    "bể bơi",
    1
   ],
   [
    "bad",
    "/bæd/",
    "tệ",
    1
   ],
   [
    "bed",
    "/bed/",
    "cái giường",
    1
   ],
   [
    "cup",
    "/kʌp/",
    "cái cốc",
    1
   ],
   [
    "green",
    "/ɡriːn/",
    "màu xanh lá",
    2
   ],
   [
    "cheap",
    "/tʃiːp/",
    "rẻ",
    2
   ],
   [
    "chip",
    "/tʃɪp/",
    "con chip",
    2
   ],
   [
    "foot",
    "/fʊt/",
    "bàn chân",
    2
   ],
   [
    "food",
    "/fuːd/",
    "thức ăn",
    2
   ],
   [
    "black",
    "/blæk/",
    "màu đen",
    2
   ],
   [
    "must",
    "/mʌst/",
    "phải",
    2
   ],
   [
    "happy",
    "/ˈhæpi/",
    "vui vẻ",
    2
   ],
   [
    "cookie",
    "/ˈkʊki/",
    "bánh quy",
    3
   ],
   [
    "sugar",
    "/ˈʃʊɡər/",
    "đường",
    3
   ],
   [
    "butter",
    "/ˈbʌtər/",
    "bơ",
    3
   ],
   [
    "magazine",
    "/ˈmæɡəˌziːn/",
    "tạp chí",
    3
   ],
   [
    "stomach",
    "/ˈstʌmək/",
    "dạ dày",
    3
   ],
   [
    "receive",
    "/rəˈsiːv/",
    "nhận",
    3
   ],
   [
    "cupboard",
    "/ˈkʌbərd/",
    "tủ chén",
    3
   ],
   [
    "colleague",
    "/ˈkɑːliɡ/",
    "đồng nghiệp",
    3
   ],
   [
    "tea",
    "/tiː/",
    "trà",
    1
   ],
   [
    "book",
    "/bʊk/",
    "quyển sách",
    1
   ],
   [
    "apple",
    "/ˈæpəl/",
    "quả táo",
    2
   ],
   [
    "bucket",
    "/ˈbʌkət/",
    "cái xô",
    2
   ],
   [
    "vegetable",
    "/ˈvedʒtəbəl/",
    "rau",
    3
   ],
   [
    "umbrella",
    "/əmˈbrelə/",
    "cái ô",
    3
   ]
  ],
  "sentences": [
   [
    "The sheep is on the ship.",
    "Con cừu ở trên tàu.",
    1
   ],
   [
    "Please sit in this seat.",
    "Mời ngồi vào chỗ này.",
    1
   ],
   [
    "The bad man had a cup in bed.",
    "Gã xấu uống một cốc trên giường.",
    1
   ],
   [
    "Put your foot in the pool.",
    "Thò chân xuống bể bơi đi.",
    2
   ],
   [
    "Can you fill the cup with fresh milk?",
    "Bạn rót đầy cốc sữa tươi được không?",
    2
   ],
   [
    "We sat on the black mat and ate jam.",
    "Chúng mình ngồi trên tấm thảm đen và ăn mứt.",
    2
   ],
   [
    "He left his hat in the hut.",
    "Anh ấy để quên mũ trong túp lều.",
    2
   ],
   [
    "Eat a little cookie with your tea.",
    "Ăn một chiếc bánh quy nhỏ với trà nhé.",
    3
   ],
   [
    "I live here, but I leave at six.",
    "Mình sống ở đây nhưng sáu giờ mình đi.",
    3
   ],
   [
    "Look at the full moon, Luke.",
    "Nhìn trăng tròn kìa, Luke.",
    3
   ],
   [
    "The cat sat on a mat.",
    "Con mèo ngồi trên tấm thảm.",
    1
   ],
   [
    "I need a cup of tea.",
    "Tôi cần một tách trà.",
    1
   ],
   [
    "Please read this book with me.",
    "Đọc cuốn sách này cùng tôi nhé.",
    2
   ],
   [
    "He ran fast to catch the bus.",
    "Anh ấy chạy nhanh để bắt xe buýt.",
    2
   ],
   [
    "Luckily, we had an umbrella in the rain.",
    "May mà chúng tôi có ô khi trời mưa.",
    3
   ]
  ]
 },
 {
  "id": "vb",
  "cat": "vb",
  "icon": "🦷",
  "title": "V – W – B – P – F",
  "sounds": "/v/ /w/ /b/ /p/ /f/",
  "level": "Cấp 3",
  "evidence": "Tiếng Việt không có /p/ ở đầu từ (trừ vài từ mượn như 'pin'), nên người học hay đọc park thành 'bark', pen thành 'ben'. /v/ tiếng Anh cần răng trên chạm môi dưới và giữ hơi xát; khi đọc nhanh, very dễ thành 'berry' và /v/ cuối từ (five, love) hay bị bỏ hoặc thành /f/. Đây chủ yếu là quan sát trong giảng dạy, nên game xếp nhóm này sau các lỗi đã được nghiên cứu nhiều hơn.",
  "tip": "/v/ và /f/: răng trên chạm nhẹ môi dưới; /v/ rung cổ họng, /f/ chỉ thổi hơi. /b/ và /p/: mím hai môi rồi bật ra; /p/ đầu từ bật mạnh hơi (để tờ giấy trước miệng sẽ rung), /b/ thì không. /w/: chu tròn môi rồi mở ra, răng KHÔNG chạm môi.",
  "pairs": [
   [
    "very",
    "berry",
    "/ˈveri/",
    "/ˈberi/",
    1
   ],
   [
    "vest",
    "best",
    "/vest/",
    "/best/",
    1
   ],
   [
    "vote",
    "boat",
    "/voʊt/",
    "/boʊt/",
    1
   ],
   [
    "van",
    "ban",
    "/væn/",
    "/bæn/",
    1
   ],
   [
    "vest",
    "west",
    "/vest/",
    "/west/",
    1
   ],
   [
    "vine",
    "wine",
    "/vaɪn/",
    "/waɪn/",
    1
   ],
   [
    "fan",
    "pan",
    "/fæn/",
    "/pæn/",
    1
   ],
   [
    "pig",
    "big",
    "/pɪɡ/",
    "/bɪɡ/",
    1
   ],
   [
    "pear",
    "bear",
    "/per/",
    "/ber/",
    1
   ],
   [
    "fan",
    "van",
    "/fæn/",
    "/væn/",
    1
   ],
   [
    "vet",
    "bet",
    "/vet/",
    "/bet/",
    2
   ],
   [
    "verse",
    "worse",
    "/vɜːrs/",
    "/wɜːrs/",
    2
   ],
   [
    "vent",
    "went",
    "/vent/",
    "/went/",
    2
   ],
   [
    "vow",
    "wow",
    "/vaʊ/",
    "/waʊ/",
    2
   ],
   [
    "fast",
    "past",
    "/fæst/",
    "/pæst/",
    2
   ],
   [
    "feel",
    "peel",
    "/fiːl/",
    "/piːl/",
    2
   ],
   [
    "coffee",
    "copy",
    "/ˈkɑːfi/",
    "/ˈkɑːpi/",
    2
   ],
   [
    "pack",
    "back",
    "/pæk/",
    "/bæk/",
    2
   ],
   [
    "pull",
    "bull",
    "/pʊl/",
    "/bʊl/",
    2
   ],
   [
    "leaf",
    "leave",
    "/liːf/",
    "/liːv/",
    2
   ],
   [
    "safe",
    "save",
    "/seɪf/",
    "/seɪv/",
    2
   ],
   [
    "curve",
    "curb",
    "/kɜːrv/",
    "/kɜːrb/",
    3
   ],
   [
    "viper",
    "wiper",
    "/ˈvaɪpər/",
    "/ˈwaɪpər/",
    3
   ],
   [
    "fork",
    "pork",
    "/fɔːrk/",
    "/pɔːrk/",
    3
   ],
   [
    "cap",
    "cab",
    "/kæp/",
    "/kæb/",
    3
   ],
   [
    "ferry",
    "very",
    "/ˈferi/",
    "/ˈveri/",
    3
   ],
   [
    "marvel",
    "marble",
    "/ˈmɑːrvəl/",
    "/ˈmɑːrbəl/",
    3
   ],
   [
    "vet",
    "wet",
    "/vet/",
    "/wet/",
    1
   ],
   [
    "pet",
    "bet",
    "/pet/",
    "/bet/",
    1
   ],
   [
    "fine",
    "vine",
    "/faɪn/",
    "/vaɪn/",
    2
   ],
   [
    "veil",
    "wail",
    "/veɪl/",
    "/weɪl/",
    3
   ]
  ],
  "words": [
   [
    "very",
    "/ˈveri/",
    "rất",
    1
   ],
   [
    "video",
    "/ˈvɪdioʊ/",
    "video",
    1
   ],
   [
    "voice",
    "/vɔɪs/",
    "giọng nói",
    1
   ],
   [
    "visit",
    "/ˈvɪzɪt/",
    "thăm",
    1
   ],
   [
    "water",
    "/ˈwɔːtər/",
    "nước",
    1
   ],
   [
    "window",
    "/ˈwɪndoʊ/",
    "cửa sổ",
    1
   ],
   [
    "pen",
    "/pen/",
    "cây bút",
    1
   ],
   [
    "big",
    "/bɪɡ/",
    "to, lớn",
    1
   ],
   [
    "travel",
    "/ˈtrævəl/",
    "du lịch",
    2
   ],
   [
    "vegetables",
    "/ˈvedʒtəbəlz/",
    "rau củ",
    2
   ],
   [
    "wave",
    "/weɪv/",
    "con sóng",
    2
   ],
   [
    "favorite",
    "/ˈfeɪvərɪt/",
    "yêu thích",
    2
   ],
   [
    "private",
    "/ˈpraɪvət/",
    "riêng tư",
    2
   ],
   [
    "problem",
    "/ˈprɑːbləm/",
    "vấn đề",
    2
   ],
   [
    "popular",
    "/ˈpɑːpjələr/",
    "phổ biến",
    2
   ],
   [
    "weekend",
    "/ˈwiːˌkend/",
    "cuối tuần",
    2
   ],
   [
    "vivid",
    "/ˈvɪvəd/",
    "sống động",
    3
   ],
   [
    "everywhere",
    "/ˈevriˌwer/",
    "mọi nơi",
    3
   ],
   [
    "November",
    "/noʊˈvembər/",
    "tháng Mười Một",
    3
   ],
   [
    "obviously",
    "/ˈɑːbviəsli/",
    "rõ ràng là",
    3
   ],
   [
    "wolves",
    "/wʊlvz/",
    "những con sói",
    3
   ],
   [
    "developer",
    "/dɪˈveləpər/",
    "lập trình viên",
    3
   ],
   [
    "reservation",
    "/ˌrezərˈveɪʃən/",
    "sự đặt chỗ",
    3
   ],
   [
    "proverb",
    "/ˈprɑːvərb/",
    "tục ngữ",
    3
   ],
   [
    "seven",
    "/ˈsevən/",
    "bảy",
    1
   ],
   [
    "wet",
    "/wet/",
    "ướt",
    1
   ],
   [
    "vacation",
    "/veɪˈkeɪʃən/",
    "kỳ nghỉ",
    2
   ],
   [
    "whisper",
    "/ˈwɪspər/",
    "thì thầm",
    2
   ],
   [
    "vulnerable",
    "/ˈvʌlnərəbəl/",
    "dễ bị tổn thương",
    3
   ],
   [
    "available",
    "/əˈveɪləbəl/",
    "có sẵn",
    3
   ]
  ],
  "sentences": [
   [
    "My best friend has a very good voice.",
    "Bạn thân của mình có giọng rất hay.",
    1
   ],
   [
    "We visit our village every week.",
    "Tuần nào chúng mình cũng về thăm làng.",
    1
   ],
   [
    "Can I borrow your pen and paper?",
    "Mình mượn bút và giấy của bạn được không?",
    1
   ],
   [
    "The water is very warm.",
    "Nước rất ấm.",
    1
   ],
   [
    "I want to travel with my family in November.",
    "Mình muốn đi du lịch cùng gia đình vào tháng Mười Một.",
    2
   ],
   [
    "Her favorite video is about wild wolves.",
    "Video yêu thích của cô ấy nói về những con sói hoang.",
    2
   ],
   [
    "We went to the west beach by van.",
    "Chúng mình đi xe van ra bãi biển phía tây.",
    2
   ],
   [
    "Please put the vegetables in the bowl.",
    "Cho rau vào bát giúp mình nhé.",
    2
   ],
   [
    "Seven brave wolves walked over the river.",
    "Bảy con sói dũng cảm đi qua sông.",
    3
   ],
   [
    "Every weekend we review our vocabulary.",
    "Cuối tuần nào chúng mình cũng ôn từ vựng.",
    3
   ],
   [
    "We have seven blue pens.",
    "Chúng tôi có bảy cây bút xanh.",
    1
   ],
   [
    "Wear warm clothes in winter.",
    "Mặc đồ ấm vào mùa đông.",
    1
   ],
   [
    "Our vacation was very peaceful.",
    "Kỳ nghỉ của chúng tôi rất yên bình.",
    2
   ],
   [
    "Victor bought a big brown bag.",
    "Victor mua một cái túi to màu nâu.",
    2
   ],
   [
    "Is a private room available for five people?",
    "Có phòng riêng cho năm người không?",
    3
   ]
  ]
 },
 {
  "id": "th",
  "cat": "th",
  "icon": "👅",
  "title": "Âm TH",
  "sounds": "/θ/ · /ð/",
  "level": "Cấp 4",
  "evidence": "Lỗi được nghiên cứu nhiều: người học thay TH bằng /t/, /d/ hoặc /s/, rõ nhất khi TH ở giữa hoặc cuối từ. Nguyên nhân gồm thói quen tiếng mẹ đẻ và sự ngại ngùng. Tuy vậy TH có tải chức năng thấp, nên game xếp nó sau các lỗi ảnh hưởng nhiều hơn tới việc người nghe hiểu.",
  "tip": "Đặt đầu lưỡi nhẹ giữa hai hàm răng rồi thổi hơi. /θ/ (think) không rung, /ð/ (this) có rung. Đừng ngại thè lưỡi, người bản xứ đều làm vậy. Chữ 'th' trong tiếng Việt (thì, thơ) KHÔNG phải âm này.",
  "pairs": [
   [
    "think",
    "sink",
    "/θɪŋk/",
    "/sɪŋk/",
    1
   ],
   [
    "three",
    "tree",
    "/θriː/",
    "/triː/",
    1
   ],
   [
    "thin",
    "tin",
    "/θɪn/",
    "/tɪn/",
    1
   ],
   [
    "thank",
    "tank",
    "/θæŋk/",
    "/tæŋk/",
    1
   ],
   [
    "they",
    "day",
    "/ðeɪ/",
    "/deɪ/",
    1
   ],
   [
    "then",
    "den",
    "/ðen/",
    "/den/",
    1
   ],
   [
    "mouth",
    "mouse",
    "/maʊθ/",
    "/maʊs/",
    1
   ],
   [
    "bath",
    "bat",
    "/bæθ/",
    "/bæt/",
    1
   ],
   [
    "thick",
    "tick",
    "/θɪk/",
    "/tɪk/",
    2
   ],
   [
    "thought",
    "taught",
    "/θɔːt/",
    "/tɔːt/",
    2
   ],
   [
    "three",
    "free",
    "/θriː/",
    "/friː/",
    2
   ],
   [
    "path",
    "pass",
    "/pæθ/",
    "/pæs/",
    2
   ],
   [
    "faith",
    "face",
    "/feɪθ/",
    "/feɪs/",
    2
   ],
   [
    "worth",
    "worse",
    "/wɜːrθ/",
    "/wɜːrs/",
    2
   ],
   [
    "those",
    "doze",
    "/ðoʊz/",
    "/doʊz/",
    2
   ],
   [
    "though",
    "dough",
    "/ðoʊ/",
    "/doʊ/",
    2
   ],
   [
    "breathe",
    "breeze",
    "/briːð/",
    "/briːz/",
    3
   ],
   [
    "thumb",
    "sum",
    "/θʌm/",
    "/sʌm/",
    3
   ],
   [
    "tenth",
    "tense",
    "/tenθ/",
    "/tens/",
    3
   ],
   [
    "both",
    "boat",
    "/boʊθ/",
    "/boʊt/",
    3
   ],
   [
    "math",
    "mat",
    "/mæθ/",
    "/mæt/",
    3
   ],
   [
    "fourth",
    "fort",
    "/fɔːrθ/",
    "/fɔːrt/",
    3
   ],
   [
    "thing",
    "sing",
    "/θɪŋ/",
    "/sɪŋ/",
    1
   ],
   [
    "thigh",
    "tie",
    "/θaɪ/",
    "/taɪ/",
    2
   ],
   [
    "their",
    "dare",
    "/ðer/",
    "/der/",
    2
   ],
   [
    "oath",
    "oat",
    "/oʊθ/",
    "/oʊt/",
    3
   ]
  ],
  "words": [
   [
    "think",
    "/θɪŋk/",
    "nghĩ",
    1
   ],
   [
    "three",
    "/θriː/",
    "số ba",
    1
   ],
   [
    "thank",
    "/θæŋk/",
    "cảm ơn",
    1
   ],
   [
    "this",
    "/ðɪs/",
    "cái này",
    1
   ],
   [
    "that",
    "/ðæt/",
    "cái đó",
    1
   ],
   [
    "they",
    "/ðeɪ/",
    "họ",
    1
   ],
   [
    "mouth",
    "/maʊθ/",
    "cái miệng",
    1
   ],
   [
    "bath",
    "/bæθ/",
    "tắm",
    1
   ],
   [
    "mother",
    "/ˈmʌðər/",
    "mẹ",
    2
   ],
   [
    "weather",
    "/ˈweðər/",
    "thời tiết",
    2
   ],
   [
    "birthday",
    "/ˈbɜːrθˌdeɪ/",
    "sinh nhật",
    2
   ],
   [
    "month",
    "/mʌnθ/",
    "tháng",
    2
   ],
   [
    "thirty",
    "/ˈθɜːrti/",
    "ba mươi",
    2
   ],
   [
    "together",
    "/təˈɡeðər/",
    "cùng nhau",
    2
   ],
   [
    "nothing",
    "/ˈnʌθɪŋ/",
    "không gì cả",
    2
   ],
   [
    "healthy",
    "/ˈhelθi/",
    "khỏe mạnh",
    2
   ],
   [
    "thousand",
    "/ˈθaʊzənd/",
    "nghìn",
    3
   ],
   [
    "Thursday",
    "/ˈθɜːrzˌdeɪ/",
    "thứ Năm",
    3
   ],
   [
    "breathe",
    "/briːð/",
    "thở",
    3
   ],
   [
    "southern",
    "/ˈsʌðərn/",
    "phía nam",
    3
   ],
   [
    "athlete",
    "/ˈæθˌliːt/",
    "vận động viên",
    3
   ],
   [
    "mathematics",
    "/ˌmæθəˈmætɪks/",
    "toán học",
    3
   ],
   [
    "throughout",
    "/θruˈaʊt/",
    "suốt",
    3
   ],
   [
    "therefore",
    "/ˈðerˌfɔːr/",
    "vì vậy",
    3
   ],
   [
    "thing",
    "/θɪŋ/",
    "đồ vật",
    1
   ],
   [
    "father",
    "/ˈfɑːðər/",
    "bố",
    1
   ],
   [
    "health",
    "/helθ/",
    "sức khỏe",
    2
   ],
   [
    "without",
    "/wɪˈθaʊt/",
    "không có",
    2
   ],
   [
    "theory",
    "/ˈθɪri/",
    "lý thuyết",
    3
   ],
   [
    "enthusiastic",
    "/ɪnˌθuːziˈæstɪk/",
    "nhiệt tình",
    3
   ]
  ],
  "sentences": [
   [
    "I think this is the third thing.",
    "Mình nghĩ đây là thứ thứ ba.",
    1
   ],
   [
    "Thank you for these three gifts.",
    "Cảm ơn vì ba món quà này.",
    1
   ],
   [
    "There is nothing in my mouth.",
    "Trong miệng mình không có gì cả.",
    1
   ],
   [
    "My mother's birthday is this month.",
    "Sinh nhật mẹ mình vào tháng này.",
    2
   ],
   [
    "Both of my brothers play together.",
    "Cả hai anh trai mình chơi cùng nhau.",
    2
   ],
   [
    "The weather is better than the other day.",
    "Thời tiết đẹp hơn hôm trước.",
    2
   ],
   [
    "This math test is worth thirty points.",
    "Bài kiểm tra toán này được ba mươi điểm.",
    2
   ],
   [
    "They thought the theater was thirty minutes away.",
    "Họ nghĩ nhà hát cách đây ba mươi phút.",
    3
   ],
   [
    "Three thin men breathe through their mouths.",
    "Ba người đàn ông gầy thở bằng miệng.",
    3
   ],
   [
    "Thursday is the thirteenth, I think.",
    "Mình nghĩ thứ Năm là ngày mười ba.",
    3
   ],
   [
    "This is my father.",
    "Đây là bố tôi.",
    1
   ],
   [
    "Thanks for the bath towel.",
    "Cảm ơn vì chiếc khăn tắm.",
    1
   ],
   [
    "Their teeth are healthy.",
    "Răng của họ khỏe mạnh.",
    2
   ],
   [
    "We walked home without them.",
    "Chúng tôi đi bộ về nhà mà không có họ.",
    2
   ],
   [
    "The theory is worth thinking about.",
    "Lý thuyết này đáng để suy nghĩ.",
    3
   ]
  ]
 },
 {
  "id": "stress",
  "cat": "stress",
  "icon": "📢",
  "title": "Trọng âm từ",
  "sounds": "Nhấn đúng âm tiết",
  "level": "Cấp 4",
  "evidence": "Tiếng Việt là ngôn ngữ đơn âm tiết, đọc theo nhịp âm tiết, nên gần như không có trọng âm từ. Nhiều nghiên cứu ghi nhận người Việt đặt sai trọng âm ở từ nhiều âm tiết. Các chuyên gia (Levis) khuyên luyện trọng âm và ngữ điệu song song với luyện âm.",
  "tip": "Âm tiết có trọng âm đọc TO hơn, DÀI hơn, CAO hơn; các âm tiết còn lại đọc lướt, thường thành /ə/. PHO-to-graph nhưng pho-TO-gra-phy. Đừng đọc đều từng tiếng như tiếng Việt.",
  "stress": [
   [
    "hotel",
    "ho|tel",
    1,
    "khách sạn",
    1
   ],
   [
    "banana",
    "ba|na|na",
    1,
    "quả chuối",
    1
   ],
   [
    "computer",
    "com|pu|ter",
    1,
    "máy tính",
    1
   ],
   [
    "photograph",
    "pho|to|graph",
    0,
    "bức ảnh",
    1
   ],
   [
    "teacher",
    "tea|cher",
    0,
    "giáo viên",
    1
   ],
   [
    "begin",
    "be|gin",
    1,
    "bắt đầu",
    1
   ],
   [
    "today",
    "to|day",
    1,
    "hôm nay",
    1
   ],
   [
    "visit",
    "vis|it",
    0,
    "thăm",
    1
   ],
   [
    "photography",
    "pho|tog|ra|phy",
    1,
    "nhiếp ảnh",
    2
   ],
   [
    "engineer",
    "en|gi|neer",
    2,
    "kỹ sư",
    2
   ],
   [
    "develop",
    "de|vel|op",
    1,
    "phát triển",
    2
   ],
   [
    "comfortable",
    "com|for|ta|ble",
    0,
    "thoải mái",
    2
   ],
   [
    "information",
    "in|for|ma|tion",
    2,
    "thông tin",
    2
   ],
   [
    "important",
    "im|por|tant",
    1,
    "quan trọng",
    2
   ],
   [
    "decide",
    "de|cide",
    1,
    "quyết định",
    2
   ],
   [
    "museum",
    "mu|se|um",
    1,
    "bảo tàng",
    2
   ],
   [
    "volunteer",
    "vol|un|teer",
    2,
    "tình nguyện",
    2
   ],
   [
    "education",
    "ed|u|ca|tion",
    2,
    "giáo dục",
    2
   ],
   [
    "photographer",
    "pho|tog|ra|pher",
    1,
    "nhiếp ảnh gia",
    3
   ],
   [
    "economic",
    "ec|o|nom|ic",
    2,
    "thuộc kinh tế",
    3
   ],
   [
    "technology",
    "tech|nol|o|gy",
    1,
    "công nghệ",
    3
   ],
   [
    "vocabulary",
    "vo|cab|u|lar|y",
    1,
    "từ vựng",
    3
   ],
   [
    "pronunciation",
    "pro|nun|ci|a|tion",
    3,
    "phát âm",
    3
   ],
   [
    "university",
    "u|ni|ver|si|ty",
    2,
    "đại học",
    3
   ],
   [
    "presentation",
    "pres|en|ta|tion",
    2,
    "bài thuyết trình",
    3
   ],
   [
    "communicate",
    "com|mu|ni|cate",
    1,
    "giao tiếp",
    3
   ],
   [
    "water",
    "wa|ter",
    0,
    "nước",
    1
   ],
   [
    "holiday",
    "hol|i|day",
    0,
    "kỳ nghỉ",
    2
   ],
   [
    "umbrella",
    "um|brel|la",
    1,
    "cái ô",
    2
   ],
   [
    "necessary",
    "nec|es|sar|y",
    0,
    "cần thiết",
    3
   ]
  ],
  "words": [
   [
    "hotel",
    "/hoʊˈtel/",
    "khách sạn",
    1
   ],
   [
    "banana",
    "/bəˈnænə/",
    "quả chuối",
    1
   ],
   [
    "computer",
    "/kəmˈpjuːtər/",
    "máy tính",
    1
   ],
   [
    "teacher",
    "/ˈtiːtʃər/",
    "giáo viên",
    1
   ],
   [
    "today",
    "/təˈdeɪ/",
    "hôm nay",
    1
   ],
   [
    "begin",
    "/bɪˈɡɪn/",
    "bắt đầu",
    1
   ],
   [
    "happy",
    "/ˈhæpi/",
    "vui vẻ",
    1
   ],
   [
    "student",
    "/ˈstuːdənt/",
    "học sinh",
    1
   ],
   [
    "photography",
    "/fəˈtɑːɡrəfi/",
    "nhiếp ảnh",
    2
   ],
   [
    "engineer",
    "/ˌendʒəˈnɪr/",
    "kỹ sư",
    2
   ],
   [
    "develop",
    "/dɪˈveləp/",
    "phát triển",
    2
   ],
   [
    "comfortable",
    "/ˈkʌmfərtəbəl/",
    "thoải mái",
    2
   ],
   [
    "information",
    "/ˌɪnfərˈmeɪʃən/",
    "thông tin",
    2
   ],
   [
    "important",
    "/ɪmˈpɔːrtənt/",
    "quan trọng",
    2
   ],
   [
    "museum",
    "/mjuˈziːəm/",
    "bảo tàng",
    2
   ],
   [
    "education",
    "/ˌedʒəˈkeɪʃən/",
    "giáo dục",
    2
   ],
   [
    "vocabulary",
    "/voʊˈkæbjəˌleri/",
    "từ vựng",
    3
   ],
   [
    "pronunciation",
    "/proʊˌnʌnsiˈeɪʃən/",
    "phát âm",
    3
   ],
   [
    "university",
    "/ˌjuːnəˈvɜːrsəti/",
    "đại học",
    3
   ],
   [
    "technology",
    "/tekˈnɑːlədʒi/",
    "công nghệ",
    3
   ],
   [
    "economic",
    "/ˌekəˈnɑːmɪk/",
    "thuộc kinh tế",
    3
   ],
   [
    "photographer",
    "/fəˈtɑːɡrəfər/",
    "nhiếp ảnh gia",
    3
   ],
   [
    "presentation",
    "/ˌprezənˈteɪʃən/",
    "bài thuyết trình",
    3
   ],
   [
    "communicate",
    "/kəˈmjuːnəˌkeɪt/",
    "giao tiếp",
    3
   ],
   [
    "water",
    "/ˈwɔːtər/",
    "nước",
    1
   ],
   [
    "doctor",
    "/ˈdɑːktər/",
    "bác sĩ",
    1
   ],
   [
    "holiday",
    "/ˈhɑːləˌdeɪ/",
    "kỳ nghỉ",
    2
   ],
   [
    "umbrella",
    "/əmˈbrelə/",
    "cái ô",
    2
   ],
   [
    "necessary",
    "/ˈnesəˌseri/",
    "cần thiết",
    3
   ],
   [
    "environment",
    "/ɪnˈvaɪrənmənt/",
    "môi trường",
    3
   ]
  ],
  "sentences": [
   [
    "This computer is comfortable to use.",
    "Máy tính này dùng thoải mái.",
    1
   ],
   [
    "Today we begin a new topic.",
    "Hôm nay chúng ta bắt đầu chủ đề mới.",
    1
   ],
   [
    "The museum opens at ten tomorrow.",
    "Bảo tàng mở cửa lúc mười giờ ngày mai.",
    1
   ],
   [
    "The engineer took a photograph of the hotel.",
    "Kỹ sư chụp ảnh khách sạn.",
    2
   ],
   [
    "Vietnamese food is really interesting.",
    "Đồ ăn Việt rất thú vị.",
    2
   ],
   [
    "My teacher gave us important information.",
    "Thầy giáo cho chúng mình thông tin quan trọng.",
    2
   ],
   [
    "Technology is developing very fast.",
    "Công nghệ đang phát triển rất nhanh.",
    3
   ],
   [
    "Her presentation on the economy was excellent.",
    "Bài thuyết trình về kinh tế của cô ấy rất xuất sắc.",
    3
   ],
   [
    "I want to study photography at university.",
    "Mình muốn học nhiếp ảnh ở đại học.",
    3
   ],
   [
    "Good pronunciation helps you communicate.",
    "Phát âm tốt giúp bạn giao tiếp.",
    3
   ],
   [
    "The doctor is busy today.",
    "Hôm nay bác sĩ bận.",
    1
   ],
   [
    "Please give me some water.",
    "Làm ơn cho tôi ít nước.",
    1
   ],
   [
    "We had a holiday in December.",
    "Chúng tôi có kỳ nghỉ vào tháng Mười Hai.",
    2
   ],
   [
    "Take your umbrella with you.",
    "Mang theo ô nhé.",
    2
   ],
   [
    "Protecting the environment is necessary for everyone.",
    "Bảo vệ môi trường là việc cần thiết với mọi người.",
    3
   ]
  ]
 },
 {
  "id": "rhythm",
  "cat": "rhythm",
  "icon": "🎼",
  "title": "Nhấn câu & nhịp điệu",
  "sounds": "Từ nội dung nhấn · từ chức năng đọc nhẹ",
  "level": "Cấp 4",
  "evidence": "Tiếng Việt đọc theo nhịp âm tiết nên người Việt hay đọc đều từng tiếng, trong khi tiếng Anh nhấn các từ nội dung (danh từ, động từ chính, tính từ, trạng từ) và đọc lướt các từ chức năng (the, a, to, of, can, was…). Đây là quy tắc nhịp chuẩn của tiếng Anh và đặc điểm tiếng Việt đọc theo nhịp âm tiết; tài liệu này chưa có nghiên cứu thực nghiệm riêng về nhịp câu của người Việt. Luyện nhịp giúp bạn nghe hiểu người bản xứ (họ nuốt từ chức năng rất nhanh) và nói tự nhiên hơn. Lưu ý: trình duyệt chỉ nhận ra chữ, không chấm được nhịp giọng đọc, nên màn đầu là bài chọn từ được nhấn.",
  "tip": "Chỉ nhấn từ mang nghĩa: I LIKE COFFEE, SHE BOUGHT a NEW CAR. Từ chức năng (the, a, to, of, can, was, he…) đọc nhẹ và nhanh, thường thành /ə/. Phủ định (can't, don't) luôn được nhấn. Từ ghép nhấn âm đầu: BLACKboard (bảng đen) khác black BOARD (tấm bảng màu đen).",
  "sstress": [
   [
    "I like coffee",
    [
     1,
     2
    ],
    "Tôi thích cà phê",
    1
   ],
   [
    "She loves music",
    [
     1,
     2
    ],
    "Cô ấy yêu âm nhạc",
    1
   ],
   [
    "He plays football",
    [
     1,
     2
    ],
    "Anh ấy chơi bóng đá",
    1
   ],
   [
    "We need water",
    [
     1,
     2
    ],
    "Chúng tôi cần nước",
    1
   ],
   [
    "The baby sleeps",
    [
     1,
     2
    ],
    "Em bé đang ngủ",
    1
   ],
   [
    "Birds can fly",
    [
     0,
     2
    ],
    "Chim biết bay",
    1
   ],
   [
    "Tom is tired",
    [
     0,
     2
    ],
    "Tom mệt rồi",
    1
   ],
   [
    "I don't know",
    [
     1,
     2
    ],
    "Tôi không biết",
    1
   ],
   [
    "She bought a new car",
    [
     1,
     3,
     4
    ],
    "Cô ấy mua một chiếc xe mới",
    2
   ],
   [
    "The children are playing outside",
    [
     1,
     3,
     4
    ],
    "Bọn trẻ đang chơi ngoài trời",
    2
   ],
   [
    "My brother works in a hospital",
    [
     1,
     2,
     5
    ],
    "Anh trai tôi làm việc ở bệnh viện",
    2
   ],
   [
    "We walked to the beach",
    [
     1,
     4
    ],
    "Chúng tôi đi bộ ra bãi biển",
    2
   ],
   [
    "They are watching a movie",
    [
     2,
     4
    ],
    "Họ đang xem phim",
    2
   ],
   [
    "He always drinks hot tea",
    [
     1,
     2,
     3,
     4
    ],
    "Anh ấy luôn uống trà nóng",
    2
   ],
   [
    "Could you open the window",
    [
     2,
     4
    ],
    "Bạn mở giúp cửa sổ được không",
    2
   ],
   [
    "I can't find my blue umbrella anywhere",
    [
     1,
     2,
     4,
     5,
     6
    ],
    "Tôi không tìm thấy chiếc ô xanh ở đâu cả",
    3
   ],
   [
    "She was waiting for the last bus to town",
    [
     2,
     5,
     6,
     8
    ],
    "Cô ấy đang chờ chuyến xe buýt cuối vào thị trấn",
    3
   ],
   [
    "They didn't want to go because of the rain",
    [
     1,
     2,
     4,
     8
    ],
    "Họ không muốn đi vì trời mưa",
    3
   ],
   [
    "My mother is cooking dinner for the whole family",
    [
     1,
     3,
     4,
     7,
     8
    ],
    "Mẹ tôi đang nấu bữa tối cho cả nhà",
    3
   ],
   [
    "We should buy some fresh fruit and vegetables",
    [
     2,
     4,
     5,
     7
    ],
    "Mình nên mua ít trái cây và rau tươi",
    3
   ],
   [
    "He has lived in paris for ten years",
    [
     2,
     4,
     6,
     7
    ],
    "Anh ấy đã sống ở Paris mười năm",
    3
   ],
   [
    "I will call you after the meeting",
    [
     2,
     6
    ],
    "Tôi sẽ gọi cho bạn sau cuộc họp",
    3
   ],
   [
    "The sun is hot",
    [
     1,
     3
    ],
    "Mặt trời nóng",
    1
   ],
   [
    "Dogs can swim",
    [
     0,
     2
    ],
    "Chó biết bơi",
    1
   ],
   [
    "We are going to the park",
    [
     2,
     5
    ],
    "Chúng tôi đang đi công viên",
    2
   ],
   [
    "She hasn't finished her homework yet",
    [
     1,
     2,
     4,
     5
    ],
    "Cô ấy vẫn chưa làm xong bài tập",
    3
   ]
  ],
  "words": [
   [
    "toothbrush",
    "/ˈtuːθbrəʃ/",
    "bàn chải đánh răng",
    1
   ],
   [
    "blackboard",
    "/ˈblækˌbɔːrd/",
    "bảng đen",
    1
   ],
   [
    "airport",
    "/ˈerˌpɔːrt/",
    "sân bay",
    1
   ],
   [
    "classroom",
    "/ˈklæsˌruːm/",
    "lớp học",
    1
   ],
   [
    "notebook",
    "/ˈnoʊtˌbʊk/",
    "quyển vở",
    1
   ],
   [
    "football",
    "/ˈfʊtˌbɔːl/",
    "bóng đá",
    1
   ],
   [
    "homework",
    "/ˈhoʊmˌwɜːrk/",
    "bài tập về nhà",
    1
   ],
   [
    "birthday",
    "/ˈbɜːrθˌdeɪ/",
    "sinh nhật",
    1
   ],
   [
    "bedroom",
    "/ˈbeˌdruːm/",
    "phòng ngủ",
    2
   ],
   [
    "headache",
    "/ˈheˌdeɪk/",
    "đau đầu",
    2
   ],
   [
    "rainbow",
    "/ˈreɪnˌboʊ/",
    "cầu vồng",
    2
   ],
   [
    "toothpaste",
    "/ˈtuːθˌpeɪst/",
    "kem đánh răng",
    2
   ],
   [
    "newspaper",
    "/ˈnuːzˌpeɪpər/",
    "tờ báo",
    2
   ],
   [
    "sunflower",
    "/ˈsʌnˌflaʊər/",
    "hoa hướng dương",
    2
   ],
   [
    "raincoat",
    "/ˈreɪnˌkoʊt/",
    "áo mưa",
    2
   ],
   [
    "postcard",
    "/ˈpoʊstˌkɑːrd/",
    "bưu thiếp",
    2
   ],
   [
    "sunglasses",
    "/ˈsʌnˌɡlæsɪz/",
    "kính râm",
    3
   ],
   [
    "handbag",
    "/ˈhændˌbæɡ/",
    "túi xách",
    3
   ],
   [
    "greenhouse",
    "/ˈɡriːnˌhaʊs/",
    "nhà kính trồng cây",
    3
   ],
   [
    "bookshop",
    "/ˈbʊkˌʃɑːp/",
    "hiệu sách",
    3
   ],
   [
    "passport",
    "/ˈpæˌspɔːrt/",
    "hộ chiếu",
    3
   ],
   [
    "keyboard",
    "/ˈkiːˌbɔːrd/",
    "bàn phím",
    3
   ],
   [
    "wallpaper",
    "/ˈwɔːlˌpeɪpər/",
    "giấy dán tường",
    3
   ],
   [
    "fireplace",
    "/ˈfaɪərˌpleɪs/",
    "lò sưởi",
    3
   ],
   [
    "bathroom",
    "/ˈbæˌθruːm/",
    "phòng tắm",
    1
   ],
   [
    "sunshine",
    "/ˈsʌnˌʃaɪn/",
    "ánh nắng",
    1
   ],
   [
    "haircut",
    "/ˈherˌkʌt/",
    "kiểu tóc, lần cắt tóc",
    2
   ],
   [
    "bookcase",
    "/ˈbʊkˌkeɪs/",
    "tủ sách",
    2
   ],
   [
    "lighthouse",
    "/ˈlaɪtˌhaʊs/",
    "ngọn hải đăng",
    3
   ],
   [
    "skateboard",
    "/ˈskeɪtˌbɔːrd/",
    "ván trượt",
    3
   ]
  ],
  "sentences": [
   [
    "Tom likes hot tea",
    "Tom thích trà nóng",
    1
   ],
   [
    "She has a red bag",
    "Cô ấy có một cái túi đỏ",
    1
   ],
   [
    "We can see the moon",
    "Chúng ta có thể thấy mặt trăng",
    1
   ],
   [
    "My teacher gave me a book",
    "Cô giáo cho tôi một cuốn sách",
    2
   ],
   [
    "They are walking to the station",
    "Họ đang đi bộ đến nhà ga",
    2
   ],
   [
    "He wants to buy a new phone",
    "Anh ấy muốn mua một chiếc điện thoại mới",
    2
   ],
   [
    "I will call you after the meeting",
    "Tôi sẽ gọi bạn sau cuộc họp",
    2
   ],
   [
    "She doesn't like cold coffee in the morning",
    "Cô ấy không thích cà phê lạnh vào buổi sáng",
    3
   ],
   [
    "We were waiting for the bus for an hour",
    "Chúng tôi đã chờ xe buýt cả tiếng",
    3
   ],
   [
    "The best way to learn is to practice every day",
    "Cách học tốt nhất là luyện tập mỗi ngày",
    3
   ],
   [
    "Dogs like bones",
    "Chó thích xương",
    1
   ],
   [
    "I need a pen",
    "Tôi cần một cây bút",
    1
   ],
   [
    "We went to the beach on Sunday",
    "Chúng tôi đi biển vào Chủ nhật",
    2
   ],
   [
    "She is reading a book in the garden",
    "Cô ấy đang đọc sách trong vườn",
    2
   ],
   [
    "If it rains tomorrow we will stay at home",
    "Nếu mai trời mưa, chúng tôi sẽ ở nhà",
    3
   ]
  ]
 },
 {
  "id": "diph",
  "cat": "diph",
  "icon": "🌊",
  "title": "Nguyên âm đôi & /ɜː/",
  "sounds": "/eɪ/ /aɪ/ /oʊ/ /aʊ/ /ɔɪ/ · /ɜː/",
  "level": "Cấp 3",
  "evidence": "Nguyên âm đôi tiếng Anh (/eɪ/ trong day, /aɪ/ trong time, /oʊ/ trong go, /aʊ/ trong now, /ɔɪ/ trong boy) là âm trượt từ vị trí này sang vị trí khác; người học thường đọc thành nguyên âm đơn (wait → wet, coat → cot). /ɜː/ (bird, girl, work) không có trong tiếng Việt nên hay bị đọc thành /ʌ/ hoặc /ɔː/ (bird → bud, shirt → short). Tài liệu này chưa có nghiên cứu thực nghiệm riêng về nhóm này; đây là mô tả âm vị chuẩn và quan sát giảng dạy. Theo Gao & Weinberger (2018) lỗi nguyên âm bị người nghe đánh giá là 'nặng giọng' hơn lỗi phụ âm.",
  "tip": "Nguyên âm đôi là MỘT âm trượt, không phải hai âm rời: day = /d/ + /e/ trượt lên /ɪ/, đừng dừng ở /e/ (wait ≠ wet). Với /ɜː/ (bird): môi thả lỏng, lưỡi ở giữa miệng, kéo dài và không chu môi (khác /ɔː/ trong short, khác /ʌ/ trong bud).",
  "pairs": [
   [
    "wait",
    "wet",
    "/weɪt/",
    "/wet/",
    1
   ],
   [
    "late",
    "let",
    "/leɪt/",
    "/let/",
    1
   ],
   [
    "pain",
    "pen",
    "/peɪn/",
    "/pen/",
    1
   ],
   [
    "gate",
    "get",
    "/ɡeɪt/",
    "/ɡet/",
    1
   ],
   [
    "bite",
    "bit",
    "/baɪt/",
    "/bɪt/",
    1
   ],
   [
    "time",
    "Tim",
    "/taɪm/",
    "/tɪm/",
    1
   ],
   [
    "now",
    "no",
    "/naʊ/",
    "/noʊ/",
    1
   ],
   [
    "coat",
    "cot",
    "/koʊt/",
    "/kɑːt/",
    1
   ],
   [
    "right",
    "rate",
    "/raɪt/",
    "/reɪt/",
    2
   ],
   [
    "white",
    "wait",
    "/waɪt/",
    "/weɪt/",
    2
   ],
   [
    "hope",
    "hop",
    "/hoʊp/",
    "/hɑːp/",
    2
   ],
   [
    "note",
    "not",
    "/noʊt/",
    "/nɑːt/",
    2
   ],
   [
    "down",
    "done",
    "/daʊn/",
    "/dʌn/",
    2
   ],
   [
    "found",
    "fund",
    "/faʊnd/",
    "/fʌnd/",
    2
   ],
   [
    "toy",
    "tow",
    "/tɔɪ/",
    "/toʊ/",
    2
   ],
   [
    "coin",
    "cone",
    "/kɔɪn/",
    "/koʊn/",
    2
   ],
   [
    "bird",
    "bud",
    "/bɜːrd/",
    "/bʌd/",
    3
   ],
   [
    "turn",
    "ton",
    "/tɜːrn/",
    "/tʌn/",
    3
   ],
   [
    "girl",
    "gull",
    "/ɡɜːrl/",
    "/ɡʌl/",
    3
   ],
   [
    "work",
    "walk",
    "/wɜːrk/",
    "/wɔːk/",
    3
   ],
   [
    "shirt",
    "short",
    "/ʃɜːrt/",
    "/ʃɔːrt/",
    3
   ],
   [
    "first",
    "fast",
    "/fɜːrst/",
    "/fæst/",
    3
   ],
   [
    "burn",
    "barn",
    "/bɜːrn/",
    "/bɑːrn/",
    3
   ],
   [
    "hurt",
    "heart",
    "/hɜːrt/",
    "/hɑːrt/",
    3
   ],
   [
    "mate",
    "met",
    "/meɪt/",
    "/met/",
    1
   ],
   [
    "fight",
    "fit",
    "/faɪt/",
    "/fɪt/",
    2
   ],
   [
    "boil",
    "ball",
    "/bɔɪl/",
    "/bɔːl/",
    3
   ],
   [
    "word",
    "ward",
    "/wɜːrd/",
    "/wɔːrd/",
    3
   ]
  ],
  "words": [
   [
    "day",
    "/deɪ/",
    "ngày",
    1
   ],
   [
    "face",
    "/feɪs/",
    "khuôn mặt",
    1
   ],
   [
    "rain",
    "/reɪn/",
    "mưa",
    1
   ],
   [
    "nine",
    "/naɪn/",
    "chín",
    1
   ],
   [
    "time",
    "/taɪm/",
    "thời gian",
    1
   ],
   [
    "boat",
    "/boʊt/",
    "con thuyền",
    1
   ],
   [
    "home",
    "/hoʊm/",
    "nhà",
    1
   ],
   [
    "now",
    "/naʊ/",
    "bây giờ",
    1
   ],
   [
    "night",
    "/naɪt/",
    "đêm",
    2
   ],
   [
    "five",
    "/faɪv/",
    "năm (số 5)",
    2
   ],
   [
    "phone",
    "/foʊn/",
    "điện thoại",
    2
   ],
   [
    "road",
    "/roʊd/",
    "con đường",
    2
   ],
   [
    "house",
    "/haʊs/",
    "ngôi nhà",
    2
   ],
   [
    "town",
    "/taʊn/",
    "thị trấn",
    2
   ],
   [
    "boy",
    "/bɔɪ/",
    "cậu bé",
    2
   ],
   [
    "oil",
    "/ɔɪl/",
    "dầu",
    2
   ],
   [
    "bird",
    "/bɜːrd/",
    "con chim",
    3
   ],
   [
    "girl",
    "/ɡɜːrl/",
    "cô gái",
    3
   ],
   [
    "word",
    "/wɜːrd/",
    "từ",
    3
   ],
   [
    "work",
    "/wɜːrk/",
    "công việc",
    3
   ],
   [
    "learn",
    "/lɜːrn/",
    "học",
    3
   ],
   [
    "turn",
    "/tɜːrn/",
    "rẽ, quay",
    3
   ],
   [
    "early",
    "/ˈɜːrli/",
    "sớm",
    3
   ],
   [
    "nurse",
    "/nɜːrs/",
    "y tá",
    3
   ],
   [
    "say",
    "/seɪ/",
    "nói",
    1
   ],
   [
    "eight",
    "/eɪt/",
    "tám",
    1
   ],
   [
    "noise",
    "/nɔɪz/",
    "tiếng ồn",
    2
   ],
   [
    "cloud",
    "/klaʊd/",
    "đám mây",
    2
   ],
   [
    "purple",
    "/ˈpɜːrpəl/",
    "màu tím",
    3
   ],
   [
    "journey",
    "/ˈdʒɜːrni/",
    "chuyến đi",
    3
   ]
  ],
  "sentences": [
   [
    "The boy has a toy",
    "Cậu bé có một món đồ chơi",
    1
   ],
   [
    "I like my new bike",
    "Tôi thích chiếc xe đạp mới của mình",
    1
   ],
   [
    "Go home now",
    "Về nhà ngay bây giờ",
    1
   ],
   [
    "The plane is late today",
    "Hôm nay máy bay đến trễ",
    2
   ],
   [
    "He found a coin in the house",
    "Anh ấy tìm thấy một đồng xu trong nhà",
    2
   ],
   [
    "The phone is on the table",
    "Điện thoại ở trên bàn",
    2
   ],
   [
    "We can't wait in the rain",
    "Chúng ta không thể đợi dưới mưa",
    2
   ],
   [
    "The early bird catches the worm",
    "Chim dậy sớm bắt được sâu",
    3
   ],
   [
    "The girl learned a new word at work",
    "Cô gái học được một từ mới ở chỗ làm",
    3
   ],
   [
    "Turn right at the third house",
    "Rẽ phải ở ngôi nhà thứ ba",
    3
   ],
   [
    "Say it again",
    "Nói lại lần nữa đi",
    1
   ],
   [
    "My bike is white",
    "Xe đạp của tôi màu trắng",
    1
   ],
   [
    "The noise woke the baby",
    "Tiếng ồn làm em bé thức giấc",
    2
   ],
   [
    "Nine kites flew in the sky",
    "Chín con diều bay trên trời",
    2
   ],
   [
    "Our journey home took eight hours",
    "Chuyến về nhà của chúng tôi mất tám tiếng",
    3
   ]
  ]
 },
 {
  "id": "voice",
  "cat": "voice",
  "icon": "🔔",
  "title": "Âm cuối hữu thanh – vô thanh",
  "sounds": "/p–b/ /t–d/ /k–g/ /f–v/ /s–z/ /tʃ–dʒ/ ở cuối từ",
  "level": "Cấp 2",
  "evidence": "Âm cuối tiếng Việt chỉ có /p t k m n ŋ/ (cộng bán âm) và /p t k/ không bật hơi; các âm rung cổ họng /b d g v z dʒ/ không bao giờ đứng cuối âm tiết. Vì vậy người Việt hay đọc bag thành back, seed thành seat, rise thành rice: người nghe nhận ra một từ khác. Nghiên cứu về âm cuối của người Việt (mục 1 trong RESEARCH.md) ghi nhận /z/ cuối chỉ đúng khoảng 25% khi đọc danh sách từ; tài liệu này chưa có nghiên cứu riêng về cặp hữu thanh – vô thanh cuối từ. Theo Lingua Franca Core (Jenkins 2000), phụ âm (trừ TH) và việc nguyên âm ngắn lại trước phụ âm vô thanh (seat ngắn hơn seed) là phần cốt lõi để người nghe quốc tế hiểu bạn.",
  "tip": "Đặt tay lên cổ: /b d g v z/ cuối từ vẫn RUNG nhẹ, /p t k f s/ thì không. Mẹo dễ hơn: kéo dài nguyên âm trước âm hữu thanh (baaag, seeed) và đọc ngắn, gọn trước âm vô thanh (back, seat). Đừng nuốt mất âm cuối: giữ /d/ trong seed nhẹ chứ không bỏ.",
  "pairs": [
   [
    "back",
    "bag",
    "/bæk/",
    "/bæɡ/",
    1
   ],
   [
    "bet",
    "bed",
    "/bet/",
    "/bed/",
    1
   ],
   [
    "seat",
    "seed",
    "/siːt/",
    "/siːd/",
    1
   ],
   [
    "white",
    "wide",
    "/waɪt/",
    "/waɪd/",
    1
   ],
   [
    "half",
    "have",
    "/hæf/",
    "/hæv/",
    1
   ],
   [
    "hat",
    "had",
    "/hæt/",
    "/hæd/",
    1
   ],
   [
    "pick",
    "pig",
    "/pɪk/",
    "/pɪɡ/",
    1
   ],
   [
    "lap",
    "lab",
    "/læp/",
    "/læb/",
    1
   ],
   [
    "mat",
    "mad",
    "/mæt/",
    "/mæd/",
    1
   ],
   [
    "cart",
    "card",
    "/kɑːrt/",
    "/kɑːrd/",
    1
   ],
   [
    "rope",
    "robe",
    "/roʊp/",
    "/roʊb/",
    2
   ],
   [
    "coat",
    "code",
    "/koʊt/",
    "/koʊd/",
    2
   ],
   [
    "race",
    "raise",
    "/reɪs/",
    "/reɪz/",
    2
   ],
   [
    "proof",
    "prove",
    "/pruːf/",
    "/pruːv/",
    2
   ],
   [
    "write",
    "ride",
    "/raɪt/",
    "/raɪd/",
    2
   ],
   [
    "tap",
    "tab",
    "/tæp/",
    "/tæb/",
    2
   ],
   [
    "duck",
    "dug",
    "/dʌk/",
    "/dʌɡ/",
    2
   ],
   [
    "beat",
    "bead",
    "/biːt/",
    "/biːd/",
    2
   ],
   [
    "sent",
    "send",
    "/sent/",
    "/send/",
    2
   ],
   [
    "bent",
    "bend",
    "/bent/",
    "/bend/",
    2
   ],
   [
    "batch",
    "badge",
    "/bætʃ/",
    "/bædʒ/",
    3
   ],
   [
    "rich",
    "ridge",
    "/rɪtʃ/",
    "/rɪdʒ/",
    3
   ],
   [
    "loose",
    "lose",
    "/luːs/",
    "/luːz/",
    3
   ],
   [
    "peace",
    "peas",
    "/piːs/",
    "/piːz/",
    3
   ],
   [
    "belief",
    "believe",
    "/bɪˈliːf/",
    "/bɪˈliːv/",
    3
   ],
   [
    "advice",
    "advise",
    "/ædˈvaɪs/",
    "/ædˈvaɪz/",
    3
   ],
   [
    "grief",
    "grieve",
    "/ɡriːf/",
    "/ɡriːv/",
    3
   ],
   [
    "cease",
    "seize",
    "/siːs/",
    "/siːz/",
    3
   ]
  ],
  "words": [
   [
    "bag",
    "/bæɡ/",
    "cái túi",
    1
   ],
   [
    "bed",
    "/bed/",
    "cái giường",
    1
   ],
   [
    "dog",
    "/dɔːɡ/",
    "con chó",
    1
   ],
   [
    "egg",
    "/eɡ/",
    "quả trứng",
    1
   ],
   [
    "kid",
    "/kɪd/",
    "đứa trẻ",
    1
   ],
   [
    "cab",
    "/kæb/",
    "xe taxi",
    1
   ],
   [
    "rob",
    "/rɑːb/",
    "cướp",
    1
   ],
   [
    "mud",
    "/mʌd/",
    "bùn",
    1
   ],
   [
    "leg",
    "/leɡ/",
    "cái chân",
    1
   ],
   [
    "pig",
    "/pɪɡ/",
    "con lợn",
    1
   ],
   [
    "rose",
    "/roʊz/",
    "hoa hồng",
    2
   ],
   [
    "nose",
    "/noʊz/",
    "cái mũi",
    2
   ],
   [
    "love",
    "/lʌv/",
    "yêu",
    2
   ],
   [
    "give",
    "/ɡɪv/",
    "cho, tặng",
    2
   ],
   [
    "please",
    "/pliːz/",
    "làm ơn",
    2
   ],
   [
    "because",
    "/bɪˈkɔːz/",
    "bởi vì",
    2
   ],
   [
    "drive",
    "/draɪv/",
    "lái xe",
    2
   ],
   [
    "grab",
    "/ɡræb/",
    "chộp lấy",
    2
   ],
   [
    "slide",
    "/slaɪd/",
    "cầu trượt, trang chiếu",
    2
   ],
   [
    "size",
    "/saɪz/",
    "kích cỡ",
    2
   ],
   [
    "bridge",
    "/brɪdʒ/",
    "cây cầu",
    3
   ],
   [
    "judge",
    "/dʒʌdʒ/",
    "thẩm phán",
    3
   ],
   [
    "large",
    "/lɑːrdʒ/",
    "lớn",
    3
   ],
   [
    "village",
    "/ˈvɪlədʒ/",
    "ngôi làng",
    3
   ],
   [
    "language",
    "/ˈlæŋɡwədʒ/",
    "ngôn ngữ",
    3
   ],
   [
    "advise",
    "/ædˈvaɪz/",
    "khuyên",
    3
   ],
   [
    "believe",
    "/bɪˈliːv/",
    "tin",
    3
   ],
   [
    "surprise",
    "/sərˈpraɪz/",
    "bất ngờ",
    3
   ],
   [
    "exercise",
    "/ˈeksərˌsaɪz/",
    "bài tập, tập thể dục",
    3
   ],
   [
    "cabbage",
    "/ˈkæbədʒ/",
    "bắp cải",
    3
   ]
  ],
  "sentences": [
   [
    "Put the bag on the bed.",
    "Để cái túi lên giường.",
    1
   ],
   [
    "The dog is in the cab.",
    "Con chó ở trong xe taxi.",
    1
   ],
   [
    "I need a big red bag.",
    "Tôi cần một cái túi to màu đỏ.",
    1
   ],
   [
    "Give the kid some food.",
    "Cho đứa trẻ ít đồ ăn.",
    1
   ],
   [
    "The pig rolled in the mud.",
    "Con lợn lăn trong bùn.",
    1
   ],
   [
    "He loves to drive his old car.",
    "Anh ấy thích lái chiếc xe cũ của mình.",
    2
   ],
   [
    "My nose is red because of the cold.",
    "Mũi tôi đỏ vì lạnh.",
    2
   ],
   [
    "Please grab a seat and wait.",
    "Mời ngồi và chờ một chút.",
    2
   ],
   [
    "The boys had a good time at the zoo.",
    "Bọn con trai đã vui vẻ ở sở thú.",
    2
   ],
   [
    "Did you read the news?",
    "Bạn đọc tin tức chưa?",
    2
   ],
   [
    "The judge believed the kids were telling the truth.",
    "Thẩm phán tin rằng bọn trẻ nói thật.",
    3
   ],
   [
    "We drove across the large bridge to the village.",
    "Chúng tôi lái xe qua cây cầu lớn để tới làng.",
    3
   ],
   [
    "She was surprised by the size of the village.",
    "Cô ấy ngạc nhiên vì ngôi làng rộng như vậy.",
    3
   ],
   [
    "I'd advise you to exercise five days a week.",
    "Tôi khuyên bạn tập thể dục năm ngày mỗi tuần.",
    3
   ],
   [
    "Please don't lose the keys to the garage.",
    "Làm ơn đừng làm mất chìa khóa nhà để xe.",
    3
   ]
  ]
 },
 {
  "id": "boss",
  "cat": "mix",
  "icon": "🏆",
  "title": "Đấu trường Boss",
  "sounds": "Tổng hợp mọi lỗi",
  "level": "Cấp 5",
  "evidence": "Màn tổng hợp: trộn tất cả các nhóm lỗi vào câu dài và tongue twister, giống tình huống nói thật.",
  "tip": "Đọc chậm, rõ âm cuối trước rồi mới tăng tốc. Nhấn đúng trọng âm, nối âm tự nhiên.",
  "pairs": [
   [
    "thread",
    "shred",
    "/θred/",
    "/ʃred/",
    2
   ],
   [
    "clothes",
    "close",
    "/kloʊðz/",
    "/kloʊz/",
    2
   ],
   [
    "thirty",
    "dirty",
    "/ˈθɜːrti/",
    "/ˈdɜːrti/",
    2
   ],
   [
    "walked",
    "walk",
    "/wɔːkt/",
    "/wɔːk/",
    2
   ],
   [
    "sixth",
    "six",
    "/sɪksθ/",
    "/sɪks/",
    3
   ],
   [
    "lice",
    "rice",
    "/laɪs/",
    "/raɪs/",
    2
   ],
   [
    "world",
    "word",
    "/wɜːrld/",
    "/wɜːrd/",
    3
   ],
   [
    "sheep",
    "cheap",
    "/ʃiːp/",
    "/tʃiːp/",
    2
   ],
   [
    "months",
    "mouths",
    "/mʌnθs/",
    "/maʊðz/",
    3
   ],
   [
    "fifth",
    "fit",
    "/fɪfθ/",
    "/fɪt/",
    3
   ]
  ],
  "words": [
   [
    "clothes",
    "/kloʊðz/",
    "quần áo",
    2
   ],
   [
    "months",
    "/mʌnθs/",
    "những tháng",
    2
   ],
   [
    "strengths",
    "/streŋkθs/",
    "điểm mạnh",
    3
   ],
   [
    "rhythm",
    "/ˈrɪðəm/",
    "nhịp điệu",
    2
   ],
   [
    "particularly",
    "/pərˈtɪkjələrli/",
    "đặc biệt",
    3
   ],
   [
    "vegetables",
    "/ˈvedʒtəbəlz/",
    "rau củ",
    2
   ],
   [
    "sixth",
    "/sɪksθ/",
    "thứ sáu",
    3
   ],
   [
    "thoroughly",
    "/ˈθɜːroʊli/",
    "kỹ lưỡng",
    3
   ],
   [
    "squirrel",
    "/ˈskwɜːrəl/",
    "con sóc",
    3
   ],
   [
    "temperature",
    "/ˈtemprətʃər/",
    "nhiệt độ",
    3
   ],
   [
    "anxiety",
    "/æŋˈzaɪəti/",
    "sự lo lắng",
    3
   ],
   [
    "twelfth",
    "/twelfθ/",
    "thứ mười hai",
    3
   ]
  ],
  "sentences": [
   [
    "Peter Piper picked a peck of pickled peppers.",
    "Câu nói nhịu kinh điển.",
    2
   ],
   [
    "She asked three friends to watch the sixth show.",
    "Cô ấy rủ ba người bạn xem buổi diễn thứ sáu.",
    2
   ],
   [
    "The engineers walked through the streets last Thursday.",
    "Các kỹ sư đi bộ qua các con phố thứ Năm tuần trước.",
    3
   ],
   [
    "How much wood would a woodchuck chuck?",
    "Câu nói nhịu về con sóc đất.",
    2
   ],
   [
    "Six thick thistle sticks.",
    "Sáu cành cây kế dày.",
    3
   ],
   [
    "Fresh fried fish, fish fresh fried.",
    "Cá chiên tươi, cá tươi chiên.",
    3
   ],
   [
    "The thirty-three thieves thought that they thrilled the throne.",
    "Câu nói nhịu với âm TH.",
    3
   ],
   [
    "Red leather, yellow leather.",
    "Da đỏ, da vàng.",
    3
   ]
  ]
 }
];

// 🚑 Tai nạn phát âm: {id, cat, say, wrong, okVi, badVi, emoji, pair:[đúng, sai], ipa:[đúng, sai]}
export const ACCIDENTS = [
 {
  "id": "vb-very-berry",
  "cat": "vb",
  "say": "It's very good.",
  "wrong": "It's berry good.",
  "okVi": "Rất ngon/rất tốt.",
  "badVi": "Quả mọng… ngon. 🫐",
  "emoji": "🫐",
  "pair": [
   "very",
   "berry"
  ],
  "ipa": [
   "/ˈveri/",
   "/ˈberi/"
  ]
 },
 {
  "id": "vb-vote-boat",
  "cat": "vb",
  "say": "Let's vote.",
  "wrong": "Let's boat.",
  "okVi": "Mình bỏ phiếu đi.",
  "badVi": "Mình… đi thuyền đi. ⛵",
  "emoji": "⛵",
  "pair": [
   "vote",
   "boat"
  ],
  "ipa": [
   "/voʊt/",
   "/boʊt/"
  ]
 },
 {
  "id": "vb-coffee-copy",
  "cat": "vb",
  "say": "This coffee is hot.",
  "wrong": "This copy is hot.",
  "okVi": "Cà phê này nóng.",
  "badVi": "Bản photo này… nóng hổi. 📠",
  "emoji": "📠",
  "pair": [
   "coffee",
   "copy"
  ],
  "ipa": [
   "/ˈkɑːfi/",
   "/ˈkɑːpi/"
  ]
 },
 {
  "id": "vb-bear-pear",
  "cat": "vb",
  "say": "I see a bear.",
  "wrong": "I see a pear.",
  "okVi": "Tôi thấy một con gấu!",
  "badVi": "Tôi thấy… một quả lê. 🍐",
  "emoji": "🍐",
  "pair": [
   "bear",
   "pear"
  ],
  "ipa": [
   "/ber/",
   "/per/"
  ]
 },
 {
  "id": "final-seat-sea",
  "cat": "final",
  "say": "Can I have a seat?",
  "wrong": "Can I have a sea?",
  "okVi": "Cho tôi một chỗ ngồi nhé?",
  "badVi": "Cho tôi… một cái biển? 🌊",
  "emoji": "🌊",
  "pair": [
   "seat",
   "sea"
  ],
  "ipa": [
   "/siːt/",
   "/siː/"
  ]
 },
 {
  "id": "final-time-tie",
  "cat": "final",
  "say": "What time is it?",
  "wrong": "What tie is it?",
  "okVi": "Mấy giờ rồi?",
  "badVi": "Cái cà vạt nào đây? 👔",
  "emoji": "👔",
  "pair": [
   "time",
   "tie"
  ],
  "ipa": [
   "/taɪm/",
   "/taɪ/"
  ]
 },
 {
  "id": "final-phone-foe",
  "cat": "final",
  "say": "I lost my phone.",
  "wrong": "I lost my foe.",
  "okVi": "Tôi làm mất điện thoại.",
  "badVi": "Tôi làm mất… kẻ thù của mình. 🦹",
  "emoji": "🦹",
  "pair": [
   "phone",
   "foe"
  ],
  "ipa": [
   "/foʊn/",
   "/foʊ/"
  ]
 },
 {
  "id": "ending-cooked-cook",
  "cat": "ending",
  "say": "I cooked dinner.",
  "wrong": "I cook dinner.",
  "okVi": "Tối qua tôi nấu cơm.",
  "badVi": "Ngày nào tôi cũng nấu cơm (mẹ: ủa thật hả? 😳)",
  "emoji": "🍳",
  "pair": [
   "cooked",
   "cook"
  ],
  "ipa": [
   "/kʊkt/",
   "/kʊk/"
  ]
 },
 {
  "id": "ending-watched-watch",
  "cat": "ending",
  "say": "I watched TV all day.",
  "wrong": "I watch TV all day.",
  "okVi": "Hôm qua tôi xem TV cả ngày.",
  "badVi": "Ngày nào tôi cũng nằm xem TV cả ngày. 🛋️",
  "emoji": "🛋️",
  "pair": [
   "watched",
   "watch"
  ],
  "ipa": [
   "/wɑːtʃt/",
   "/wɑːtʃ/"
  ]
 },
 {
  "id": "cluster-glass-gas",
  "cat": "cluster",
  "say": "Can I have a glass of water?",
  "wrong": "Can I have a gas of water?",
  "okVi": "Cho tôi một cốc nước nhé?",
  "badVi": "Cho tôi… một bình khí nước? 💨",
  "emoji": "💨",
  "pair": [
   "glass",
   "gas"
  ],
  "ipa": [
   "/ɡlæs/",
   "/ɡæs/"
  ]
 },
 {
  "id": "cluster-play-pay",
  "cat": "cluster",
  "say": "I play soccer.",
  "wrong": "I pay soccer.",
  "okVi": "Tôi chơi bóng đá.",
  "badVi": "Tôi trả tiền cho… bóng đá. 💸",
  "emoji": "💸",
  "pair": [
   "play",
   "pay"
  ],
  "ipa": [
   "/pleɪ/",
   "/peɪ/"
  ]
 },
 {
  "id": "cluster-bread-bed",
  "cat": "cluster",
  "say": "The bread is fresh.",
  "wrong": "The bed is fresh.",
  "okVi": "Bánh mì mới ra lò.",
  "badVi": "Cái giường… mới ra lò. 🛏️",
  "emoji": "🛏️",
  "pair": [
   "bread",
   "bed"
  ],
  "ipa": [
   "/bred/",
   "/bed/"
  ]
 },
 {
  "id": "lrn-rice-lice",
  "cat": "lrn",
  "say": "I love rice.",
  "wrong": "I love lice.",
  "okVi": "Tôi mê cơm.",
  "badVi": "Tôi mê… chấy. 🐛",
  "emoji": "🐛",
  "pair": [
   "rice",
   "lice"
  ],
  "ipa": [
   "/raɪs/",
   "/laɪs/"
  ]
 },
 {
  "id": "lrn-fly-fry",
  "cat": "lrn",
  "say": "Let me fly.",
  "wrong": "Let me fry.",
  "okVi": "Cho tôi bay.",
  "badVi": "Cho tôi… chiên giòn. 🍳",
  "emoji": "🍳",
  "pair": [
   "fly",
   "fry"
  ],
  "ipa": [
   "/flaɪ/",
   "/fraɪ/"
  ]
 },
 {
  "id": "lrn-collect-correct",
  "cat": "lrn",
  "say": "I collect stamps.",
  "wrong": "I correct stamps.",
  "okVi": "Tôi sưu tầm tem.",
  "badVi": "Tôi chấm bài… cho tem. ✍️",
  "emoji": "✍️",
  "pair": [
   "collect",
   "correct"
  ],
  "ipa": [
   "/kəˈlekt/",
   "/kəˈrekt/"
  ]
 },
 {
  "id": "lrn-right-light",
  "cat": "lrn",
  "say": "Turn right here.",
  "wrong": "Turn light here.",
  "okVi": "Rẽ phải ở đây.",
  "badVi": "Rẽ… ánh sáng ở đây? ✨",
  "emoji": "✨",
  "pair": [
   "right",
   "light"
  ],
  "ipa": [
   "/raɪt/",
   "/laɪt/"
  ]
 },
 {
  "id": "sh-watch-wash",
  "cat": "sh",
  "say": "Watch the dog.",
  "wrong": "Wash the dog.",
  "okVi": "Trông con chó giúp mình.",
  "badVi": "Tắm cho con chó giúp mình. 🛁🐶",
  "emoji": "🛁",
  "pair": [
   "watch",
   "wash"
  ],
  "ipa": [
   "/wɑːtʃ/",
   "/wɑːʃ/"
  ]
 },
 {
  "id": "sh-cheap-sheep",
  "cat": "sh",
  "say": "I bought cheap shoes.",
  "wrong": "I bought sheep shoes.",
  "okVi": "Tôi mua giày rẻ.",
  "badVi": "Tôi mua giày… cho cừu. 🐑👟",
  "emoji": "🐑",
  "pair": [
   "cheap",
   "sheep"
  ],
  "ipa": [
   "/tʃiːp/",
   "/ʃiːp/"
  ]
 },
 {
  "id": "sh-she-see",
  "cat": "sh",
  "say": "She sells fish.",
  "wrong": "See sells fish.",
  "okVi": "Cô ấy bán cá.",
  "badVi": "“Nhìn” bán cá?! 👀🐟",
  "emoji": "👀",
  "pair": [
   "she",
   "see"
  ],
  "ipa": [
   "/ʃiː/",
   "/siː/"
  ]
 },
 {
  "id": "vowel-full-fool",
  "cat": "vowel",
  "say": "I'm full.",
  "wrong": "I'm fool.",
  "okVi": "Tôi no rồi.",
  "badVi": "Tôi là… đồ ngốc. 🤡",
  "emoji": "🤡",
  "pair": [
   "full",
   "fool"
  ],
  "ipa": [
   "/fʊl/",
   "/fuːl/"
  ]
 },
 {
  "id": "vowel-live-leave",
  "cat": "vowel",
  "say": "I live here.",
  "wrong": "I leave here.",
  "okVi": "Tôi sống ở đây.",
  "badVi": "Tôi bỏ đi khỏi đây. 🏃",
  "emoji": "🏃",
  "pair": [
   "live",
   "leave"
  ],
  "ipa": [
   "/lɪv/",
   "/liːv/"
  ]
 },
 {
  "id": "vowel-ship-sheep",
  "cat": "vowel",
  "say": "Look at the ship.",
  "wrong": "Look at the sheep.",
  "okVi": "Nhìn con tàu kìa.",
  "badVi": "Nhìn con cừu kìa. 🐑",
  "emoji": "🚢",
  "pair": [
   "ship",
   "sheep"
  ],
  "ipa": [
   "/ʃɪp/",
   "/ʃiːp/"
  ]
 },
 {
  "id": "vowel-pen-pan",
  "cat": "vowel",
  "say": "I want a pen.",
  "wrong": "I want a pan.",
  "okVi": "Tôi muốn một cây bút.",
  "badVi": "Tôi muốn… một cái chảo. 🍳",
  "emoji": "🖊️",
  "pair": [
   "pen",
   "pan"
  ],
  "ipa": [
   "/pen/",
   "/pæn/"
  ]
 },
 {
  "id": "vowel-cup-cop",
  "cat": "vowel",
  "say": "Can I have a cup?",
  "wrong": "Can I have a cop?",
  "okVi": "Cho tôi một cái cốc nhé?",
  "badVi": "Cho tôi… một anh cảnh sát? 👮",
  "emoji": "👮",
  "pair": [
   "cup",
   "cop"
  ],
  "ipa": [
   "/kʌp/",
   "/kɑːp/"
  ]
 },
 {
  "id": "vowel-walk-work",
  "cat": "vowel",
  "say": "I walk to school.",
  "wrong": "I work to school.",
  "okVi": "Tôi đi bộ đến trường.",
  "badVi": "Tôi đi làm… ở trường. 💼",
  "emoji": "💼",
  "pair": [
   "walk",
   "work"
  ],
  "ipa": [
   "/wɔːk/",
   "/wɜːrk/"
  ]
 },
 {
  "id": "th-three-tree",
  "cat": "th",
  "say": "I have three kids.",
  "wrong": "I have tree kids.",
  "okVi": "Tôi có ba đứa con.",
  "badVi": "Tôi có những đứa con… là cây. 🌳",
  "emoji": "🌳",
  "pair": [
   "three",
   "tree"
  ],
  "ipa": [
   "/θriː/",
   "/triː/"
  ]
 },
 {
  "id": "th-thirty-dirty",
  "cat": "th",
  "say": "I'm thirty.",
  "wrong": "I'm dirty.",
  "okVi": "Tôi ba mươi tuổi.",
  "badVi": "Tôi… bẩn. 🫢",
  "emoji": "🫢",
  "pair": [
   "thirty",
   "dirty"
  ],
  "ipa": [
   "/ˈθɜːrti/",
   "/ˈdɜːrti/"
  ]
 },
 {
  "id": "th-thank-tank",
  "cat": "th",
  "say": "Thank you!",
  "wrong": "Tank you!",
  "okVi": "Cảm ơn bạn!",
  "badVi": "Xe tăng bạn! 🪖",
  "emoji": "🪖",
  "pair": [
   "thank",
   "tank"
  ],
  "ipa": [
   "/θæŋk/",
   "/tæŋk/"
  ]
 },
 {
  "id": "th-think-sink",
  "cat": "th",
  "say": "I think so.",
  "wrong": "I sink so.",
  "okVi": "Tôi nghĩ vậy.",
  "badVi": "Tôi… chìm vậy. 🌊",
  "emoji": "🌊",
  "pair": [
   "think",
   "sink"
  ],
  "ipa": [
   "/θɪŋk/",
   "/sɪŋk/"
  ]
 },
 {
  "id": "stress-dessert-desert",
  "cat": "stress",
  "say": "I ate a dessert.",
  "wrong": "I ate a desert.",
  "okVi": "Tôi ăn món tráng miệng.",
  "badVi": "Tôi ăn… cả sa mạc. 🏜️",
  "emoji": "🏜️",
  "pair": [
   "dessert",
   "desert"
  ],
  "ipa": [
   "/dɪˈzɜːrt/",
   "/ˈdezərt/"
  ]
 },
 {
  "id": "rhythm-can-can't",
  "cat": "rhythm",
  "say": "I can come tonight.",
  "wrong": "I can't come tonight.",
  "okVi": "Tối nay tôi đến được.",
  "badVi": "Tối nay tôi KHÔNG đến được (mọi người ngồi chờ vô ích 😅)",
  "emoji": "🙅",
  "pair": [
   "can",
   "can't"
  ],
  "ipa": [
   "/kæn/",
   "/kænt/"
  ]
 },
 {
  "id": "diph-coat-cot",
  "cat": "diph",
  "say": "I bought a coat.",
  "wrong": "I bought a cot.",
  "okVi": "Tôi mua một cái áo khoác.",
  "badVi": "Tôi mua… một cái giường xếp. 🛏️",
  "emoji": "🛏️",
  "pair": [
   "coat",
   "cot"
  ],
  "ipa": [
   "/koʊt/",
   "/kɑːt/"
  ]
 },
 {
  "id": "diph-wait-wet",
  "cat": "diph",
  "say": "Let's wait here.",
  "wrong": "Let's wet here.",
  "okVi": "Mình đợi ở đây nhé.",
  "badVi": "Mình… làm ướt chỗ này nhé. 💦",
  "emoji": "💦",
  "pair": [
   "wait",
   "wet"
  ],
  "ipa": [
   "/weɪt/",
   "/wet/"
  ]
 },
 {
  "id": "voice-bag-back",
  "cat": "voice",
  "say": "I need a bag.",
  "wrong": "I need a back.",
  "okVi": "Tôi cần một cái túi.",
  "badVi": "Tôi cần… một cái lưng. 🫠",
  "emoji": "🎒",
  "pair": [
   "bag",
   "back"
  ],
  "ipa": [
   "/bæɡ/",
   "/bæk/"
  ]
 },
 {
  "id": "voice-seed-seat",
  "cat": "voice",
  "say": "Can I have a seed?",
  "wrong": "Can I have a seat?",
  "okVi": "Cho tôi xin một hạt giống nhé?",
  "badVi": "Cho tôi xin một chỗ ngồi nhé? (người ta mời bạn ngồi 🪑)",
  "emoji": "🌱",
  "pair": [
   "seed",
   "seat"
  ],
  "ipa": [
   "/siːd/",
   "/siːt/"
  ]
 }
];

// 🌀 Câu líu lưỡi: [câu, nghĩa, nhóm lỗi]
export const TWISTERS = [
 [
  "Vincent vowed vengeance very vehemently.",
  "Vincent thề trả thù rất quyết liệt.",
  "vb"
 ],
 [
  "She sells seashells by the seashore.",
  "Cô ấy bán vỏ sò bên bờ biển.",
  "sh"
 ],
 [
  "Red lorry, yellow lorry.",
  "Xe tải đỏ, xe tải vàng.",
  "lrn"
 ],
 [
  "Peter Piper picked a peck of pickled peppers.",
  "Peter Piper hái một đấu ớt ngâm.",
  "cluster"
 ],
 [
  "Six thick thistle sticks.",
  "Sáu cành kế dày.",
  "th"
 ],
 [
  "Fresh fried fish, fish fresh fried.",
  "Cá chiên tươi, cá tươi chiên.",
  "sh"
 ],
 [
  "How much wood would a woodchuck chuck?",
  "Con sóc đất ném được bao nhiêu gỗ?",
  "vowel"
 ],
 [
  "Three free throws.",
  "Ba cú ném phạt.",
  "th"
 ],
 [
  "Truly rural.",
  "Thật sự nông thôn.",
  "lrn"
 ],
 [
  "Which witch is which?",
  "Phù thủy nào là phù thủy nào?",
  "sh"
 ],
 [
  "A big black bug bit a big black bear.",
  "Con bọ đen to cắn con gấu đen to.",
  "final"
 ],
 [
  "I scream, you scream, we all scream for ice cream.",
  "Tôi hét, bạn hét, ta cùng hét đòi kem.",
  "cluster"
 ],
 [
  "Toy boat, toy boat, toy boat.",
  "Thuyền đồ chơi, thuyền đồ chơi.",
  "final"
 ],
 [
  "Betty bought a bit of better butter.",
  "Betty mua một chút bơ ngon hơn.",
  "final"
 ],
 [
  "The thirty three thieves thought that they thrilled the throne.",
  "Ba mươi ba tên trộm nghĩ rằng chúng làm ngai vàng phấn khích.",
  "th"
 ],
 [
  "Lesser leather never weathered wetter weather better.",
  "Da kém chẳng bao giờ chịu mưa ướt tốt hơn.",
  "lrn"
 ],
 [
  "Sheep shouldn't sleep in a shack.",
  "Cừu không nên ngủ trong lều.",
  "vowel"
 ]
];

// 💬 Câu dùng ngay theo mục đích học: {mục đích: [[câu, nghĩa]]}
export const TOPICS = {
 "daily": [
  [
   "Nice to meet you.",
   "Rất vui được gặp bạn."
  ],
  [
   "Could you say that again, please?",
   "Bạn nói lại giúp mình được không?"
  ],
  [
   "What does this word mean?",
   "Từ này nghĩa là gì?"
  ],
  [
   "I live with my family.",
   "Mình sống cùng gia đình."
  ],
  [
   "What do you do for a living?",
   "Bạn làm nghề gì?"
  ],
  [
   "Sorry, I'm running a bit late.",
   "Xin lỗi, mình đến trễ một chút."
  ],
  [
   "Would you like something to drink?",
   "Bạn muốn uống gì không?"
  ],
  [
   "I'm just looking, thanks.",
   "Mình chỉ xem thôi, cảm ơn."
  ],
  [
   "Do you have this in a larger size?",
   "Cái này có cỡ lớn hơn không?"
  ],
  [
   "Let's meet at the coffee shop at eight.",
   "Tám giờ gặp nhau ở quán cà phê nhé."
  ],
  [
   "That sounds like a great idea.",
   "Ý đó nghe hay đấy."
  ],
  [
   "Thanks for your help, I really appreciate it.",
   "Cảm ơn bạn đã giúp, mình rất trân trọng."
  ]
 ],
 "travel": [
  [
   "Where is the check-in desk?",
   "Quầy làm thủ tục ở đâu?"
  ],
  [
   "I'd like a window seat, please.",
   "Cho tôi ghế cạnh cửa sổ."
  ],
  [
   "I'm here on vacation for one week.",
   "Tôi đến đây nghỉ một tuần."
  ],
  [
   "I have a reservation for two nights.",
   "Tôi đã đặt phòng hai đêm."
  ],
  [
   "How much is a ticket to the city center?",
   "Vé vào trung tâm thành phố bao nhiêu?"
  ],
  [
   "Which bus goes to the airport?",
   "Xe buýt nào đi sân bay?"
  ],
  [
   "Can I have the bill, please?",
   "Cho tôi xin hóa đơn."
  ],
  [
   "I'm allergic to peanuts.",
   "Tôi dị ứng đậu phộng."
  ],
  [
   "Could you take a picture of us?",
   "Bạn chụp giúp chúng tôi một tấm nhé?"
  ],
  [
   "I think I lost my passport.",
   "Tôi nghĩ mình làm mất hộ chiếu rồi."
  ],
  [
   "Is there a pharmacy near here?",
   "Gần đây có hiệu thuốc không?"
  ],
  [
   "Please take me to this address.",
   "Làm ơn chở tôi tới địa chỉ này."
  ]
 ],
 "work": [
  [
   "Can everyone hear me clearly?",
   "Mọi người nghe rõ tôi không?"
  ],
  [
   "Let me share my screen.",
   "Để tôi chia sẻ màn hình."
  ],
  [
   "I'll send you the file this afternoon.",
   "Chiều nay tôi gửi bạn tệp đó."
  ],
  [
   "Could we move the meeting to Thursday?",
   "Dời cuộc họp sang thứ Năm được không?"
  ],
  [
   "What's the deadline for this project?",
   "Hạn chót của dự án này là khi nào?"
  ],
  [
   "I have a question about the budget.",
   "Tôi có câu hỏi về ngân sách."
  ],
  [
   "Let's go over the main points.",
   "Ta điểm qua các ý chính nhé."
  ],
  [
   "I'm afraid we need more time.",
   "Tôi e là chúng ta cần thêm thời gian."
  ],
  [
   "Thank you for your quick response.",
   "Cảm ơn bạn đã trả lời nhanh."
  ],
  [
   "We finished the first part last week.",
   "Tuần trước chúng tôi xong phần đầu."
  ],
  [
   "Could you explain that in more detail?",
   "Bạn giải thích kỹ hơn được không?"
  ],
  [
   "I'll follow up with you by email.",
   "Tôi sẽ trao đổi tiếp với bạn qua email."
  ]
 ],
 "study": [
  [
   "Let me tell you a little about myself.",
   "Để tôi giới thiệu đôi chút về bản thân."
  ],
  [
   "I graduated from university last year.",
   "Tôi tốt nghiệp đại học năm ngoái."
  ],
  [
   "My biggest strength is that I learn fast.",
   "Điểm mạnh nhất của tôi là học nhanh."
  ],
  [
   "I worked there for three years.",
   "Tôi đã làm ở đó ba năm."
  ],
  [
   "I'm interested in this position because I love teaching.",
   "Tôi quan tâm vị trí này vì tôi yêu việc dạy học."
  ],
  [
   "That's a good question.",
   "Đó là một câu hỏi hay."
  ],
  [
   "Could I have a moment to think about it?",
   "Cho tôi suy nghĩ một chút được không?"
  ],
  [
   "In my opinion, both sides have a point.",
   "Theo tôi, cả hai bên đều có lý."
  ],
  [
   "I'd like to talk about my hometown.",
   "Tôi muốn nói về quê hương mình."
  ],
  [
   "There are several reasons for this.",
   "Có vài lý do cho việc này."
  ],
  [
   "I solved the problem by asking for help.",
   "Tôi giải quyết vấn đề bằng cách nhờ giúp đỡ."
  ],
  [
   "When can I expect to hear from you?",
   "Khi nào tôi có thể nhận được phản hồi?"
  ]
 ]
};

// 🛠️ Sửa câu sai: {nhóm: [[câu đúng, câu sai, nghĩa, vì sao]]}
export const USAGE = {
 "word": [
  [
   "I really like it.",
   "I very like it.",
   "Mình rất thích cái này.",
   "“Very” không đứng trước động từ. Trước động từ dùng “really”."
  ],
  [
   "I made a mistake.",
   "I did a mistake.",
   "Mình đã mắc một lỗi.",
   "Đi với “mistake” luôn là “make”: make a mistake."
  ],
  [
   "I did my homework.",
   "I made my homework.",
   "Mình đã làm bài tập về nhà.",
   "Việc phải làm (homework, housework, exercise) đi với “do”."
  ],
  [
   "Please turn on the light.",
   "Please open the light.",
   "Bật đèn giúp mình với.",
   "Đèn và thiết bị điện: “turn on” / “turn off”. “Open” dùng cho cửa, hộp, sách."
  ],
  [
   "Can I borrow your pen?",
   "Can I lend your pen?",
   "Mình mượn bút của bạn được không?",
   "“Borrow” là mượn của người khác. “Lend” là cho người khác mượn."
  ],
  [
   "She told me the truth.",
   "She said me the truth.",
   "Cô ấy đã nói thật với mình.",
   "“Tell” đi thẳng với người nghe: tell me. “Say” thì không: say something to me."
  ],
  [
   "The film was so boring.",
   "The film was so bored.",
   "Bộ phim chán quá.",
   "Thứ gây ra cảm giác dùng “-ing” (boring). Người có cảm giác dùng “-ed” (I'm bored)."
  ],
  [
   "Let's take a photo.",
   "Let's make a photo.",
   "Mình chụp một tấm ảnh đi.",
   "Chụp ảnh là “take a photo”."
  ],
  [
   "I missed the bus.",
   "I lost the bus.",
   "Mình bị lỡ xe buýt.",
   "Lỡ xe, lỡ chuyến là “miss”. “Lose” là làm mất đồ."
  ],
  [
   "What do you think about it?",
   "How do you think about it?",
   "Bạn nghĩ sao về việc đó?",
   "Hỏi ý kiến dùng “What do you think”, không dùng “How”."
  ]
 ],
 "verb": [
  [
   "I agree with you.",
   "I am agree with you.",
   "Mình đồng ý với bạn.",
   "“Agree” đã là động từ nên không cần “am/is/are”."
  ],
  [
   "She doesn't like coffee.",
   "She don't like coffee.",
   "Cô ấy không thích cà phê.",
   "Với he, she, it dùng “doesn't”, động từ sau giữ nguyên."
  ],
  [
   "I didn't see him yesterday.",
   "I didn't saw him yesterday.",
   "Hôm qua mình không gặp anh ấy.",
   "“Didn't” đã mang nghĩa quá khứ, động từ sau trở về dạng gốc: see."
  ],
  [
   "I have lived here for two years.",
   "I live here for two years.",
   "Mình sống ở đây được hai năm rồi.",
   "Việc bắt đầu trước đây và còn tiếp tục: “have” + động từ, đi với “for” hoặc “since”."
  ],
  [
   "I'm looking forward to seeing you.",
   "I'm looking forward to see you.",
   "Mình rất mong được gặp bạn.",
   "Sau “look forward to” dùng động từ “-ing”."
  ],
  [
   "How do you say this in English?",
   "How to say this in English?",
   "Cái này nói bằng tiếng Anh thế nào?",
   "Câu hỏi cần trợ động từ và chủ ngữ: “How do you…?”"
  ],
  [
   "Where do you live?",
   "Where you live?",
   "Bạn sống ở đâu?",
   "Câu hỏi với động từ thường cần “do/does/did” trước chủ ngữ."
  ],
  [
   "Do you know where he is?",
   "Do you know where is he?",
   "Bạn có biết anh ấy ở đâu không?",
   "Câu hỏi nằm trong câu khác thì không đảo: “where he is”."
  ],
  [
   "I enjoy reading books.",
   "I enjoy to read books.",
   "Mình thích đọc sách.",
   "Sau “enjoy” dùng động từ “-ing”, không dùng “to”."
  ],
  [
   "If it rains, I will stay home.",
   "If it will rain, I will stay home.",
   "Nếu trời mưa, mình sẽ ở nhà.",
   "Sau “if” nói về tương lai vẫn dùng hiện tại; “will” chỉ ở vế còn lại."
  ]
 ],
 "prep": [
  [
   "I'm good at cooking.",
   "I'm good in cooking.",
   "Mình nấu ăn giỏi.",
   "Giỏi việc gì là “good at”."
  ],
  [
   "It depends on the weather.",
   "It depends of the weather.",
   "Còn tùy thời tiết.",
   "“Depend” luôn đi với “on”."
  ],
  [
   "See you on Monday.",
   "See you in Monday.",
   "Hẹn gặp bạn thứ Hai.",
   "Ngày dùng “on”, tháng và năm dùng “in”, giờ dùng “at”."
  ],
  [
   "Let's discuss the plan.",
   "Let's discuss about the plan.",
   "Mình cùng bàn kế hoạch nhé.",
   "“Discuss” đi thẳng với việc cần bàn, không có “about”. (Nhưng: talk about.)"
  ],
  [
   "She is married to a doctor.",
   "She is married with a doctor.",
   "Chồng cô ấy là bác sĩ.",
   "Kết hôn với ai là “married to”."
  ],
  [
   "I'm waiting for the bus.",
   "I'm waiting the bus.",
   "Mình đang chờ xe buýt.",
   "Chờ ai, chờ gì cần “for”: wait for."
  ],
  [
   "Listen to this song.",
   "Listen this song.",
   "Nghe bài hát này đi.",
   "“Listen” cần “to” trước thứ được nghe."
  ],
  [
   "I want to go home.",
   "I want to go to home.",
   "Mình muốn về nhà.",
   "“Go home” không có “to”. (Nhưng: go to school, go to work.)"
  ],
  [
   "We arrived at the airport.",
   "We arrived to the airport.",
   "Bọn mình đã đến sân bay.",
   "“Arrive at” một địa điểm, “arrive in” thành phố hoặc nước; không dùng “to”."
  ],
  [
   "Can you explain this to me?",
   "Can you explain me this?",
   "Bạn giải thích cái này cho mình được không?",
   "“Explain” + điều cần giải thích + “to” + người nghe."
  ]
 ],
 "noun": [
  [
   "Can you give me some advice?",
   "Can you give me an advice?",
   "Bạn cho mình lời khuyên được không?",
   "“Advice” không đếm được: “some advice”, không có “an” hay “-s”."
  ],
  [
   "I have a lot of work today.",
   "I have many works today.",
   "Hôm nay mình nhiều việc lắm.",
   "“Work” nghĩa là công việc thì không đếm được: “a lot of work”."
  ],
  [
   "I am twenty years old.",
   "I am twenty year old.",
   "Mình hai mươi tuổi.",
   "Từ hai trở lên thì danh từ thêm “-s”: twenty years."
  ],
  [
   "She is a teacher.",
   "She is teacher.",
   "Cô ấy là giáo viên.",
   "Nói nghề của một người cần “a” hoặc “an”."
  ],
  [
   "There are many people here.",
   "There are many peoples here.",
   "Ở đây đông người quá.",
   "“People” đã là số nhiều của “person”, không thêm “-s”."
  ],
  [
   "I need some information.",
   "I need some informations.",
   "Mình cần một ít thông tin.",
   "“Information” không đếm được nên không bao giờ có “-s”."
  ],
  [
   "My hair is long.",
   "My hairs are long.",
   "Tóc mình dài.",
   "Tóc trên đầu nói chung là “hair”, số ít."
  ],
  [
   "Life is beautiful.",
   "The life is beautiful.",
   "Cuộc sống thật đẹp.",
   "Nói chung chung (life, love, music) thì không dùng “the”."
  ],
  [
   "Every student has a book.",
   "Every students have a book.",
   "Học sinh nào cũng có một cuốn sách.",
   "Sau “every” là danh từ số ít và động từ số ít."
  ],
  [
   "One of my friends lives in Japan.",
   "One of my friend lives in Japan.",
   "Một người bạn của mình sống ở Nhật.",
   "“One of” + danh từ số nhiều: one of my friends."
  ]
 ]
};
