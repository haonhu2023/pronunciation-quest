// Nội dung luyện tập (soạn tay). IPA, đáp án -s/-ed và vị trí trọng âm do tools/build-data.mjs tính từ CMUdict.
// Bậc khó (tier): 1 = dễ, quen thuộc · 2 = trung bình · 3 = khó (dài, ít gặp, cụm phụ âm nặng).
//   pairs:     [từ A, từ B, tier]           cặp từ chỉ khác nhau đúng âm cần luyện
//   words:     [từ, nghĩa, tier]
//   sentences: [câu, nghĩa, tier]           ngữ cảnh học sinh, sinh viên
//   sorts:     [từ, "ed" | "s", tier]       (chỉ thế giới Đuôi -s/-ed)
//   stress:    [từ, "âm|tiết", nghĩa, tier] (chỉ thế giới Trọng âm)
// Ghi đè cách đọc khi gói CMUdict (chỉ có cách đọc đầu tiên) chọn sai nghĩa hoặc sai trọng âm. Luôn ghi lý do.
export const PRON_OVERRIDES = {
  live: ["L IH1 V", "động từ 'sống' /lɪv/, không phải tính từ /laɪv/ (cặp live/leave)"],
  close: ["K L OW1 Z", "động từ 'đóng' /kloʊz/ (cặp clothes/close), không phải tính từ 'gần' /kloʊs/"],
  engineer: ["EH2 N JH AH0 N IH1 R", "trọng âm chính ở 'neer': en·gi·NEER"],
  thirty: ["TH ER1 T IY0", "ghi /ˈθɜːrti/ như từ điển cho người học (CMUdict ghi âm t đọc lướt)"],
  decided: ["D IH0 S AY1 D IH0 D", "bỏ trọng âm phụ lạ ở âm tiết đầu"],
  important: ["IH0 M P AO1 R T AH0 N T", "bỏ trọng âm phụ lạ ở âm tiết đầu"],
  instructions: ["IH0 N S T R AH1 K SH AH0 N Z", "bỏ trọng âm phụ lạ ở âm tiết đầu"],
  particularly: ["P ER0 T IH1 K Y AH0 L ER0 L IY0", "/pərˈtɪkjələrli/ như từ điển cho người học"],
  library: ["L AY1 B R EH2 R IY0", "âm cuối không nhấn /i/"],
  lead: ["L IY1 D", "hiện tại /liːd/ (dẫn dắt), khớp với giọng mẫu đọc từ đơn lẻ; cặp lead/read"],
  read: ["R IY1 D", "hiện tại /riːd/, khớp với giọng mẫu đọc từ đơn lẻ; cặp lead/read"]
};
export const LISTS = {
  final: {
    pairs: [
      ["seat", "see", 1], ["meet", "me", 1], ["bike", "buy", 1], ["wife", "why", 1], ["plate", "play", 1], ["road", "row", 1],
      ["feel", "fee", 1], ["note", "no", 1], ["need", "knee", 2], ["time", "tie", 2], ["size", "sigh", 2], ["move", "moo", 2],
      ["keep", "key", 2], ["light", "lie", 2], ["made", "may", 2], ["late", "lay", 2], ["sheet", "she", 2], ["great", "gray", 2],
      ["card", "car", 2], ["tool", "too", 3], ["goal", "go", 3], ["mile", "my", 3], ["phone", "foe", 3], ["rain", "ray", 3],
      ["loan", "low", 3], ["bean", "bee", 3],
      ["dice", "die", 1], ["base", "bay", 2], ["page", "pay", 2], ["weed", "we", 3]
    ],
    words: [
      ["seat", "chỗ ngồi", 1], ["bike", "xe đạp", 1], ["five", "số năm", 1], ["food", "thức ăn", 1], ["nice", "tốt, đẹp", 1],
      ["job", "công việc", 1], ["cat", "con mèo", 1], ["book", "quyển sách", 1],
      ["cheese", "phô mai", 2], ["school", "trường học", 2], ["life", "cuộc sống", 2], ["page", "trang sách", 2],
      ["bus", "xe buýt", 2], ["girl", "cô gái", 2], ["help", "giúp đỡ", 2], ["road", "con đường", 2],
      ["world", "thế giới", 3], ["music", "âm nhạc", 3], ["laugh", "cười", 3], ["people", "mọi người", 3],
      ["table", "cái bàn", 3], ["change", "thay đổi", 3], ["smile", "nụ cười", 3], ["online", "trực tuyến", 3],
      ["cake", "bánh ngọt", 1], ["shop", "cửa hàng", 1], ["message", "tin nhắn", 2], ["picnic", "buổi dã ngoại", 2], ["basketball", "bóng rổ", 3], ["difficult", "khó", 3]
    ],
    sentences: [
      ["I like that big black bike.", "Tôi thích chiếc xe đạp đen to đó.", 1],
      ["Take a seat and have some food.", "Ngồi xuống và ăn chút gì đi.", 1],
      ["Five kids feel good at school.", "Năm đứa trẻ thấy vui ở trường.", 1],
      ["Can you help me with this book?", "Bạn giúp mình với quyển sách này được không?", 1],
      ["My best friend has a new laptop.", "Bạn thân của mình có laptop mới.", 2],
      ["Please send the link to the group chat.", "Gửi đường link vào nhóm chat giúp mình nhé.", 2],
      ["We need to finish the test by nine.", "Chúng mình phải làm xong bài kiểm tra trước chín giờ.", 2],
      ["I lost my phone at the bus stop last night.", "Tối qua mình làm mất điện thoại ở bến xe buýt.", 2],
      ["The game was hard, but our team did well.", "Trận đấu khó nhưng đội mình chơi tốt.", 3],
      ["Could you speak a bit more slowly, please?", "Bạn có thể nói chậm hơn một chút được không?", 3],
      ["I like rice and fish.", "Tôi thích cơm và cá.", 1], ["Keep your desk neat.", "Giữ bàn học gọn gàng nhé.", 1], ["Write your name at the top of the page.", "Viết tên bạn ở đầu trang.", 2], ["The bike shop is next to the park.", "Cửa hàng xe đạp ở cạnh công viên.", 2], ["We had a picnic in the park last weekend.", "Cuối tuần trước chúng tôi đi dã ngoại ở công viên.", 3]
    ]
  },
  ending: {
    sorts: [
      ["walked", "ed", 1], ["played", "ed", 1], ["wanted", "ed", 1], ["stopped", "ed", 1], ["cleaned", "ed", 1], ["needed", "ed", 1],
      ["laughed", "ed", 2], ["lived", "ed", 2], ["watched", "ed", 2], ["started", "ed", 2], ["called", "ed", 2], ["missed", "ed", 2],
      ["decided", "ed", 3], ["liked", "ed", 3], ["studied", "ed", 3], ["ended", "ed", 3],
      ["cats", "s", 1], ["dogs", "s", 1], ["buses", "s", 1], ["books", "s", 1], ["eyes", "s", 1], ["maps", "s", 1],
      ["watches", "s", 2], ["phones", "s", 2], ["classes", "s", 2], ["games", "s", 2], ["boxes", "s", 2], ["friends", "s", 2],
      ["pages", "s", 3], ["months", "s", 3], ["clothes", "s", 3], ["changes", "s", 3],
      ["jumped", "ed", 1], ["painted", "ed", 2], ["kisses", "s", 2], ["laughs", "s", 3]
    ],
    words: [
      ["walked", "đã đi bộ", 1], ["played", "đã chơi", 1], ["wanted", "đã muốn", 1], ["cats", "những con mèo", 1],
      ["dogs", "những con chó", 1], ["watches", "những chiếc đồng hồ", 1], ["missed", "đã lỡ", 1], ["lived", "đã sống", 1],
      ["helped", "đã giúp", 2], ["finished", "đã hoàn thành", 2], ["decided", "đã quyết định", 2], ["studied", "đã học", 2],
      ["classes", "các lớp học", 2], ["friends", "bạn bè", 2], ["games", "trò chơi", 2], ["books", "những quyển sách", 2],
      ["laughed", "đã cười", 3], ["changed", "đã thay đổi", 3], ["answered", "đã trả lời", 3], ["practiced", "đã luyện tập", 3],
      ["boxes", "những cái hộp", 3], ["chooses", "chọn (ngôi thứ ba)", 3], ["posted", "đã đăng", 3], ["washes", "rửa (ngôi thứ ba)", 3],
      ["jumped", "đã nhảy", 1], ["opened", "đã mở", 1], ["painted", "đã sơn, vẽ", 2], ["invited", "đã mời", 2], ["brushes", "bàn chải (số nhiều)", 3], ["recommended", "đã gợi ý", 3]
    ],
    sentences: [
      ["She walked to the shops and bought two books.", "Cô ấy đi bộ tới cửa hàng và mua hai quyển sách.", 1],
      ["We played games and watched films last night.", "Tối qua chúng mình chơi game và xem phim.", 1],
      ["My parents cooked dinner and cleaned the kitchen.", "Bố mẹ mình nấu bữa tối và dọn bếp.", 1],
      ["He needed new glasses because his eyes hurt.", "Anh ấy cần kính mới vì mắt bị đau.", 2],
      ["I texted my friends and asked about the homework.", "Mình nhắn tin cho bạn bè hỏi về bài tập về nhà.", 2],
      ["The students finished their projects on Tuesday.", "Các bạn học sinh làm xong dự án vào thứ Ba.", 2],
      ["She posted three photos and got fifty likes.", "Cô ấy đăng ba tấm ảnh và được năm mươi lượt thích.", 2],
      ["We waited for the buses for twenty minutes.", "Chúng mình đợi xe buýt hai mươi phút.", 3],
      ["He practiced his speeches in front of his classmates.", "Anh ấy tập bài nói trước các bạn cùng lớp.", 3],
      ["The teacher checked our answers and smiled.", "Cô giáo kiểm tra câu trả lời của chúng mình rồi mỉm cười.", 3],
      ["I opened the box and smiled.", "Tôi mở hộp và mỉm cười.", 1], ["She jumped and laughed.", "Cô ấy nhảy lên và cười.", 1], ["They painted the walls and fixed the doors.", "Họ sơn tường và sửa cửa.", 2], ["He invited his friends to his party.", "Anh ấy mời bạn bè đến bữa tiệc của mình.", 2], ["The teachers recommended two books and three videos.", "Các thầy cô gợi ý hai cuốn sách và ba video.", 3]
    ]
  },
  cluster: {
    pairs: [
      ["sport", "support", 1], ["play", "pay", 1], ["glass", "gas", 1], ["desk", "deck", 1], ["fast", "fat", 1], ["tree", "tea", 1],
      ["grow", "go", 1], ["pray", "pay", 1], ["stop", "top", 1],
      ["blow", "below", 2], ["friend", "fend", 2], ["flight", "fight", 2], ["stay", "say", 2], ["smile", "mile", 2], ["spot", "pot", 2],
      ["snow", "no", 2], ["plane", "pain", 2], ["bread", "bed", 2], ["train", "rain", 2],
      ["texts", "tests", 3], ["lamp", "lap", 3], ["milk", "mill", 3], ["belt", "bell", 3], ["film", "fill", 3], ["world", "word", 3], ["build", "bill", 3],
      ["slow", "low", 1], ["black", "back", 2], ["clean", "keen", 2], ["spend", "send", 3]
    ],
    words: [
      ["street", "đường phố", 1], ["spring", "mùa xuân", 1], ["desk", "bàn học", 1], ["friend", "người bạn", 1],
      ["green", "màu xanh lá", 1], ["stop", "dừng lại", 1], ["class", "lớp học", 1], ["play", "chơi", 1],
      ["asked", "đã hỏi", 2], ["friends", "bạn bè", 2], ["world", "thế giới", 2], ["smart", "thông minh", 2],
      ["flight", "chuyến bay", 2], ["strong", "khỏe, mạnh", 2], ["project", "dự án", 2], ["slides", "trang trình chiếu", 2],
      ["texts", "tin nhắn", 3], ["months", "những tháng", 3], ["breakfast", "bữa sáng", 3], ["desks", "những cái bàn", 3],
      ["scripts", "kịch bản", 3], ["abstract", "trừu tượng", 3], ["instructions", "hướng dẫn", 3], ["twelfth", "thứ mười hai", 3],
      ["blue", "màu xanh dương", 1], ["sleep", "ngủ", 1], ["plastic", "nhựa", 2], ["grandmother", "bà", 2], ["tasks", "nhiệm vụ", 3], ["exactly", "chính xác", 3]
    ],
    sentences: [
      ["Spring is the start of the school year.", "Mùa xuân là lúc bắt đầu năm học.", 1],
      ["Stop playing and start your homework.", "Dừng chơi và bắt đầu làm bài tập đi.", 1],
      ["The train stops at the next street.", "Tàu dừng ở con phố tiếp theo.", 1],
      ["My friends asked for the best desk.", "Bạn mình xin chiếc bàn tốt nhất.", 2],
      ["Please print the slides for the class presentation.", "In giúp mình các trang chiếu cho bài thuyết trình của lớp.", 2],
      ["Strong students still ask simple questions.", "Học sinh giỏi vẫn hỏi những câu đơn giản.", 2],
      ["The guests sat in the front row and clapped.", "Khách mời ngồi hàng đầu và vỗ tay.", 2],
      ["She sent six texts before breakfast.", "Cô ấy gửi sáu tin nhắn trước bữa sáng.", 3],
      ["I spent the first twelve months studying grammar.", "Mình dành mười hai tháng đầu tiên để học ngữ pháp.", 3],
      ["We tested the script and fixed the bugs.", "Chúng mình chạy thử kịch bản và sửa lỗi.", 3],
      ["The black cat sleeps.", "Con mèo đen đang ngủ.", 1], ["Drink a glass of milk.", "Uống một ly sữa nhé.", 1], ["My grandmother grows plants in the garden.", "Bà tôi trồng cây trong vườn.", 2], ["Please close the door and switch off the light.", "Làm ơn đóng cửa và tắt đèn.", 2], ["She asks three questions in every class.", "Cô ấy hỏi ba câu trong mỗi buổi học.", 3]
    ]
  },
  lrn: {
    pairs: [
      ["light", "right", 1], ["long", "wrong", 1], ["lead", "read", 1], ["night", "light", 1], ["know", "low", 1], ["fly", "fry", 1],
      ["net", "let", 1], ["red", "led", 1],
      ["collect", "correct", 2], ["rice", "lice", 2], ["grass", "glass", 2], ["road", "load", 2], ["rock", "lock", 2], ["play", "pray", 2],
      ["lane", "rain", 2], ["lot", "not", 2],
      ["line", "nine", 3], ["late", "rate", 3], ["alive", "arrive", 3], ["glow", "grow", 3], ["cloud", "crowd", 3], ["lamp", "ramp", 3],
      ["lid", "rid", 3], ["low", "row", 3],
      ["lake", "rake", 1], ["liver", "river", 2], ["need", "lead", 2], ["clown", "crown", 3]
    ],
    words: [
      ["light", "ánh sáng", 1], ["right", "đúng, bên phải", 1], ["night", "ban đêm", 1], ["red", "màu đỏ", 1],
      ["no", "không", 1], ["rice", "cơm, gạo", 1], ["road", "con đường", 1], ["long", "dài", 1],
      ["really", "thật sự", 2], ["library", "thư viện", 2], ["lunch", "bữa trưa", 2], ["river", "dòng sông", 2],
      ["girl", "cô gái", 2], ["travel", "du lịch", 2], ["problem", "vấn đề", 2], ["early", "sớm", 2],
      ["already", "đã rồi", 3], ["brilliant", "xuất sắc", 3], ["parallel", "song song", 3], ["relevant", "liên quan", 3],
      ["regularly", "thường xuyên", 3], ["rarely", "hiếm khi", 3], ["rural", "nông thôn", 3], ["literally", "theo nghĩa đen", 3],
      ["rain", "mưa", 1], ["lemon", "quả chanh", 1], ["yellow", "màu vàng", 2], ["rabbit", "con thỏ", 2], ["laboratory", "phòng thí nghiệm", 3], ["responsible", "có trách nhiệm", 3]
    ],
    sentences: [
      ["Turn right at the light near the library.", "Rẽ phải ở đèn gần thư viện.", 1],
      ["No one knows the long road at night.", "Không ai biết con đường dài vào ban đêm.", 1],
      ["Please read the rules before you play.", "Đọc luật trước khi chơi nhé.", 1],
      ["Let me know when the class is over.", "Báo mình biết khi nào lớp học xong nhé.", 1],
      ["Larry really likes rice for lunch.", "Larry rất thích ăn cơm trưa.", 2],
      ["I learned a lot from the online lesson.", "Mình học được nhiều từ bài học trực tuyến.", 2],
      ["The library is closed on rainy holidays.", "Thư viện đóng cửa vào những ngày lễ mưa.", 2],
      ["Red lorry, yellow lorry.", "Xe tải đỏ, xe tải vàng.", 3],
      ["Her brother collects rare red rocks.", "Anh trai cô ấy sưu tầm những viên đá đỏ hiếm.", 3],
      ["Really, I would rather relax in the living room.", "Thật ra mình muốn thư giãn ở phòng khách hơn.", 3],
      ["Look at the red rose.", "Nhìn bông hồng đỏ kìa.", 1], ["Lily needs a new rug.", "Lily cần một tấm thảm mới.", 1], ["The rain fell all night long.", "Mưa rơi suốt đêm.", 2], ["Please lend me your ruler.", "Cho tôi mượn cây thước nhé.", 2], ["Our neighbor really loves yellow lilies.", "Hàng xóm của chúng tôi rất thích hoa ly vàng.", 3]
    ]
  },
  sh: {
    pairs: [
      ["ship", "sip", 1], ["she", "see", 1], ["shoe", "sue", 1], ["sheet", "seat", 1], ["sell", "shell", 1], ["sock", "shock", 1],
      ["chair", "share", 1], ["bus", "buzz", 1],
      ["save", "shave", 2], ["same", "shame", 2], ["watch", "wash", 2], ["cheap", "sheep", 2], ["choose", "shoes", 2], ["chin", "shin", 2],
      ["joke", "choke", 2], ["rise", "rice", 2], ["cheap", "jeep", 2],
      ["catch", "cash", 3], ["match", "mash", 3], ["ice", "eyes", 3], ["place", "plays", 3], ["price", "prize", 3], ["sink", "zinc", 3],
      ["chip", "ship", 1], ["shine", "sign", 2], ["shore", "sore", 2], ["sue", "zoo", 3]
    ],
    words: [
      ["she", "cô ấy", 1], ["fish", "con cá", 1], ["shop", "cửa hàng", 1], ["sure", "chắc chắn", 1],
      ["zoo", "sở thú", 1], ["job", "công việc", 1], ["chair", "cái ghế", 1], ["wash", "rửa", 1],
      ["station", "nhà ga", 2], ["music", "âm nhạc", 2], ["orange", "quả cam", 2], ["shower", "vòi sen", 2],
      ["chicken", "con gà", 2], ["teacher", "giáo viên", 2], ["shoulder", "vai", 2], ["jacket", "áo khoác", 2],
      ["vision", "tầm nhìn", 3], ["pleasure", "niềm vui", 3], ["machine", "máy móc", 3], ["special", "đặc biệt", 3],
      ["suggestion", "gợi ý", 3], ["measure", "đo lường", 3], ["usually", "thường thường", 3], ["television", "ti vi", 3],
      ["shoe", "chiếc giày", 1], ["juice", "nước ép", 1], ["chocolate", "sô-cô-la", 2], ["fashion", "thời trang", 2], ["decision", "quyết định", 3], ["occasion", "dịp", 3]
    ],
    sentences: [
      ["Sure, the shop near the station is cheap.", "Chắc chắn rồi, cửa hàng gần ga rẻ lắm.", 1],
      ["Which chair should I choose?", "Mình nên chọn cái ghế nào?", 1],
      ["Please put the cheese on the dish.", "Đặt phô mai lên đĩa giúp mình.", 1],
      ["Jim enjoys jazz music at the zoo.", "Jim thích nhạc jazz ở sở thú.", 2],
      ["Wash your hands before you share the chips.", "Rửa tay trước khi chia khoai tây chiên nhé.", 2],
      ["Show me the shoes you chose.", "Cho mình xem đôi giày bạn đã chọn.", 2],
      ["The machine makes fresh orange juice.", "Cái máy làm nước cam tươi.", 2],
      ["She sells seashells by the seashore.", "Cô ấy bán vỏ sò bên bờ biển.", 3],
      ["I usually watch the show on my phone.", "Mình thường xem chương trình trên điện thoại.", 3],
      ["Her special project is about ocean pollution.", "Dự án đặc biệt của cô ấy nói về ô nhiễm đại dương.", 3],
      ["She has a new shirt.", "Cô ấy có một chiếc áo sơ mi mới.", 1], ["Shut the door, please.", "Làm ơn đóng cửa lại.", 1], ["Which shoes should I wear?", "Tôi nên đi đôi giày nào?", 2], ["The children enjoy chocolate and cheese.", "Bọn trẻ thích sô-cô-la và phô mai.", 2], ["It was a difficult decision for the whole class.", "Đó là một quyết định khó với cả lớp.", 3]
    ]
  },
  vowel: {
    pairs: [
      ["ship", "sheep", 1], ["live", "leave", 1], ["sit", "seat", 1], ["full", "fool", 1], ["pull", "pool", 1], ["bad", "bed", 1],
      ["cat", "cut", 1], ["man", "men", 1],
      ["fit", "feet", 2], ["hit", "heat", 2], ["bit", "beat", 2], ["fill", "feel", 2], ["still", "steal", 2], ["cap", "cup", 2],
      ["hat", "hut", 2], ["ran", "run", 2],
      ["look", "Luke", 3], ["bag", "beg", 3], ["pan", "pen", 3], ["sat", "set", 3], ["cop", "cup", 3], ["cart", "cut", 3], ["dock", "duck", 3],
      ["sleep", "slip", 1], ["pack", "peck", 2], ["luck", "lack", 2], ["read", "rid", 3]
    ],
    words: [
      ["sheep", "con cừu", 1], ["ship", "con tàu", 1], ["leave", "rời đi", 1], ["live", "sống", 1],
      ["pool", "bể bơi", 1], ["bad", "tệ", 1], ["bed", "cái giường", 1], ["cup", "cái cốc", 1],
      ["green", "màu xanh lá", 2], ["cheap", "rẻ", 2], ["chip", "con chip", 2], ["foot", "bàn chân", 2],
      ["food", "thức ăn", 2], ["black", "màu đen", 2], ["must", "phải", 2], ["happy", "vui vẻ", 2],
      ["cookie", "bánh quy", 3], ["sugar", "đường", 3], ["butter", "bơ", 3], ["magazine", "tạp chí", 3],
      ["stomach", "dạ dày", 3], ["receive", "nhận", 3], ["cupboard", "tủ chén", 3], ["colleague", "đồng nghiệp", 3],
      ["tea", "trà", 1], ["book", "quyển sách", 1], ["apple", "quả táo", 2], ["bucket", "cái xô", 2], ["vegetable", "rau", 3], ["umbrella", "cái ô", 3]
    ],
    sentences: [
      ["The sheep is on the ship.", "Con cừu ở trên tàu.", 1],
      ["Please sit in this seat.", "Mời ngồi vào chỗ này.", 1],
      ["The bad man had a cup in bed.", "Gã xấu uống một cốc trên giường.", 1],
      ["Put your foot in the pool.", "Thò chân xuống bể bơi đi.", 2],
      ["Can you fill the cup with fresh milk?", "Bạn rót đầy cốc sữa tươi được không?", 2],
      ["We sat on the black mat and ate jam.", "Chúng mình ngồi trên tấm thảm đen và ăn mứt.", 2],
      ["He left his hat in the hut.", "Anh ấy để quên mũ trong túp lều.", 2],
      ["Eat a little cookie with your tea.", "Ăn một chiếc bánh quy nhỏ với trà nhé.", 3],
      ["I live here, but I leave at six.", "Mình sống ở đây nhưng sáu giờ mình đi.", 3],
      ["Look at the full moon, Luke.", "Nhìn trăng tròn kìa, Luke.", 3],
      ["The cat sat on a mat.", "Con mèo ngồi trên tấm thảm.", 1], ["I need a cup of tea.", "Tôi cần một tách trà.", 1], ["Please read this book with me.", "Đọc cuốn sách này cùng tôi nhé.", 2], ["He ran fast to catch the bus.", "Anh ấy chạy nhanh để bắt xe buýt.", 2], ["Luckily, we had an umbrella in the rain.", "May mà chúng tôi có ô khi trời mưa.", 3]
    ]
  },
  vb: {
    pairs: [
      ["very", "berry", 1], ["vest", "best", 1], ["vote", "boat", 1], ["van", "ban", 1], ["vest", "west", 1], ["vine", "wine", 1],
      ["fan", "pan", 1], ["pig", "big", 1], ["pear", "bear", 1], ["fan", "van", 1],
      ["vet", "bet", 2], ["verse", "worse", 2], ["vent", "went", 2], ["vow", "wow", 2], ["fast", "past", 2], ["feel", "peel", 2],
      ["coffee", "copy", 2], ["pack", "back", 2], ["pull", "bull", 2], ["leaf", "leave", 2], ["safe", "save", 2],
      ["curve", "curb", 3], ["viper", "wiper", 3], ["fork", "pork", 3], ["cap", "cab", 3], ["ferry", "very", 3], ["marvel", "marble", 3],
      ["vet", "wet", 1], ["pet", "bet", 1], ["fine", "vine", 2], ["veil", "wail", 3]
    ],
    words: [
      ["very", "rất", 1], ["video", "video", 1], ["voice", "giọng nói", 1], ["visit", "thăm", 1],
      ["water", "nước", 1], ["window", "cửa sổ", 1], ["pen", "cây bút", 1], ["big", "to, lớn", 1],
      ["travel", "du lịch", 2], ["vegetables", "rau củ", 2], ["wave", "con sóng", 2], ["favorite", "yêu thích", 2],
      ["private", "riêng tư", 2], ["problem", "vấn đề", 2], ["popular", "phổ biến", 2], ["weekend", "cuối tuần", 2],
      ["vivid", "sống động", 3], ["everywhere", "mọi nơi", 3], ["November", "tháng Mười Một", 3], ["obviously", "rõ ràng là", 3],
      ["wolves", "những con sói", 3], ["developer", "lập trình viên", 3], ["reservation", "sự đặt chỗ", 3], ["proverb", "tục ngữ", 3],
      ["seven", "bảy", 1], ["wet", "ướt", 1], ["vacation", "kỳ nghỉ", 2], ["whisper", "thì thầm", 2], ["vulnerable", "dễ bị tổn thương", 3], ["available", "có sẵn", 3]
    ],
    sentences: [
      ["My best friend has a very good voice.", "Bạn thân của mình có giọng rất hay.", 1],
      ["We visit our village every week.", "Tuần nào chúng mình cũng về thăm làng.", 1],
      ["Can I borrow your pen and paper?", "Mình mượn bút và giấy của bạn được không?", 1],
      ["The water is very warm.", "Nước rất ấm.", 1],
      ["I want to travel with my family in November.", "Mình muốn đi du lịch cùng gia đình vào tháng Mười Một.", 2],
      ["Her favorite video is about wild wolves.", "Video yêu thích của cô ấy nói về những con sói hoang.", 2],
      ["We went to the west beach by van.", "Chúng mình đi xe van ra bãi biển phía tây.", 2],
      ["Please put the vegetables in the bowl.", "Cho rau vào bát giúp mình nhé.", 2],
      ["Seven brave wolves walked over the river.", "Bảy con sói dũng cảm đi qua sông.", 3],
      ["Every weekend we review our vocabulary.", "Cuối tuần nào chúng mình cũng ôn từ vựng.", 3],
      ["We have seven blue pens.", "Chúng tôi có bảy cây bút xanh.", 1], ["Wear warm clothes in winter.", "Mặc đồ ấm vào mùa đông.", 1], ["Our vacation was very peaceful.", "Kỳ nghỉ của chúng tôi rất yên bình.", 2], ["Victor bought a big brown bag.", "Victor mua một cái túi to màu nâu.", 2], ["Is a private room available for five people?", "Có phòng riêng cho năm người không?", 3]
    ]
  },
  th: {
    pairs: [
      ["think", "sink", 1], ["three", "tree", 1], ["thin", "tin", 1], ["thank", "tank", 1], ["they", "day", 1], ["then", "den", 1],
      ["mouth", "mouse", 1], ["bath", "bat", 1],
      ["thick", "tick", 2], ["thought", "taught", 2], ["three", "free", 2], ["path", "pass", 2], ["faith", "face", 2], ["worth", "worse", 2],
      ["those", "doze", 2], ["though", "dough", 2],
      ["breathe", "breeze", 3], ["thumb", "sum", 3], ["tenth", "tense", 3], ["both", "boat", 3], ["math", "mat", 3], ["fourth", "fort", 3],
      ["thing", "sing", 1], ["thigh", "tie", 2], ["their", "dare", 2], ["oath", "oat", 3]
    ],
    words: [
      ["think", "nghĩ", 1], ["three", "số ba", 1], ["thank", "cảm ơn", 1], ["this", "cái này", 1],
      ["that", "cái đó", 1], ["they", "họ", 1], ["mouth", "cái miệng", 1], ["bath", "tắm", 1],
      ["mother", "mẹ", 2], ["weather", "thời tiết", 2], ["birthday", "sinh nhật", 2], ["month", "tháng", 2],
      ["thirty", "ba mươi", 2], ["together", "cùng nhau", 2], ["nothing", "không gì cả", 2], ["healthy", "khỏe mạnh", 2],
      ["thousand", "nghìn", 3], ["Thursday", "thứ Năm", 3], ["breathe", "thở", 3], ["southern", "phía nam", 3],
      ["athlete", "vận động viên", 3], ["mathematics", "toán học", 3], ["throughout", "suốt", 3], ["therefore", "vì vậy", 3],
      ["thing", "đồ vật", 1], ["father", "bố", 1], ["health", "sức khỏe", 2], ["without", "không có", 2], ["theory", "lý thuyết", 3], ["enthusiastic", "nhiệt tình", 3]
    ],
    sentences: [
      ["I think this is the third thing.", "Mình nghĩ đây là thứ thứ ba.", 1],
      ["Thank you for these three gifts.", "Cảm ơn vì ba món quà này.", 1],
      ["There is nothing in my mouth.", "Trong miệng mình không có gì cả.", 1],
      ["My mother's birthday is this month.", "Sinh nhật mẹ mình vào tháng này.", 2],
      ["Both of my brothers play together.", "Cả hai anh trai mình chơi cùng nhau.", 2],
      ["The weather is better than the other day.", "Thời tiết đẹp hơn hôm trước.", 2],
      ["This math test is worth thirty points.", "Bài kiểm tra toán này được ba mươi điểm.", 2],
      ["They thought the theater was thirty minutes away.", "Họ nghĩ nhà hát cách đây ba mươi phút.", 3],
      ["Three thin men breathe through their mouths.", "Ba người đàn ông gầy thở bằng miệng.", 3],
      ["Thursday is the thirteenth, I think.", "Mình nghĩ thứ Năm là ngày mười ba.", 3],
      ["This is my father.", "Đây là bố tôi.", 1], ["Thanks for the bath towel.", "Cảm ơn vì chiếc khăn tắm.", 1], ["Their teeth are healthy.", "Răng của họ khỏe mạnh.", 2], ["We walked home without them.", "Chúng tôi đi bộ về nhà mà không có họ.", 2], ["The theory is worth thinking about.", "Lý thuyết này đáng để suy nghĩ.", 3]
    ]
  },
  stress: {
    stress: [
      ["hotel", "ho|tel", "khách sạn", 1], ["banana", "ba|na|na", "quả chuối", 1], ["computer", "com|pu|ter", "máy tính", 1],
      ["photograph", "pho|to|graph", "bức ảnh", 1], ["teacher", "tea|cher", "giáo viên", 1], ["begin", "be|gin", "bắt đầu", 1],
      ["today", "to|day", "hôm nay", 1], ["visit", "vis|it", "thăm", 1],
      ["photography", "pho|tog|ra|phy", "nhiếp ảnh", 2], ["engineer", "en|gi|neer", "kỹ sư", 2], ["develop", "de|vel|op", "phát triển", 2],
      ["comfortable", "com|for|ta|ble", "thoải mái", 2], ["information", "in|for|ma|tion", "thông tin", 2], ["important", "im|por|tant", "quan trọng", 2],
      ["decide", "de|cide", "quyết định", 2], ["museum", "mu|se|um", "bảo tàng", 2], ["volunteer", "vol|un|teer", "tình nguyện", 2],
      ["education", "ed|u|ca|tion", "giáo dục", 2],
      ["photographer", "pho|tog|ra|pher", "nhiếp ảnh gia", 3], ["economic", "ec|o|nom|ic", "thuộc kinh tế", 3],
      ["technology", "tech|nol|o|gy", "công nghệ", 3], ["vocabulary", "vo|cab|u|lar|y", "từ vựng", 3],
      ["pronunciation", "pro|nun|ci|a|tion", "phát âm", 3], ["university", "u|ni|ver|si|ty", "đại học", 3],
      ["presentation", "pres|en|ta|tion", "bài thuyết trình", 3], ["communicate", "com|mu|ni|cate", "giao tiếp", 3],
      ["water", "wa|ter", "nước", 1], ["holiday", "hol|i|day", "kỳ nghỉ", 2], ["umbrella", "um|brel|la", "cái ô", 2], ["necessary", "nec|es|sar|y", "cần thiết", 3]
    ],
    words: [
      ["hotel", "khách sạn", 1], ["banana", "quả chuối", 1], ["computer", "máy tính", 1], ["teacher", "giáo viên", 1],
      ["today", "hôm nay", 1], ["begin", "bắt đầu", 1], ["happy", "vui vẻ", 1], ["student", "học sinh", 1],
      ["photography", "nhiếp ảnh", 2], ["engineer", "kỹ sư", 2], ["develop", "phát triển", 2], ["comfortable", "thoải mái", 2],
      ["information", "thông tin", 2], ["important", "quan trọng", 2], ["museum", "bảo tàng", 2], ["education", "giáo dục", 2],
      ["vocabulary", "từ vựng", 3], ["pronunciation", "phát âm", 3], ["university", "đại học", 3], ["technology", "công nghệ", 3],
      ["economic", "thuộc kinh tế", 3], ["photographer", "nhiếp ảnh gia", 3], ["presentation", "bài thuyết trình", 3], ["communicate", "giao tiếp", 3],
      ["water", "nước", 1], ["doctor", "bác sĩ", 1], ["holiday", "kỳ nghỉ", 2], ["umbrella", "cái ô", 2], ["necessary", "cần thiết", 3], ["environment", "môi trường", 3]
    ],
    sentences: [
      ["This computer is comfortable to use.", "Máy tính này dùng thoải mái.", 1],
      ["Today we begin a new topic.", "Hôm nay chúng ta bắt đầu chủ đề mới.", 1],
      ["The museum opens at ten tomorrow.", "Bảo tàng mở cửa lúc mười giờ ngày mai.", 1],
      ["The engineer took a photograph of the hotel.", "Kỹ sư chụp ảnh khách sạn.", 2],
      ["Vietnamese food is really interesting.", "Đồ ăn Việt rất thú vị.", 2],
      ["My teacher gave us important information.", "Thầy giáo cho chúng mình thông tin quan trọng.", 2],
      ["Technology is developing very fast.", "Công nghệ đang phát triển rất nhanh.", 3],
      ["Her presentation on the economy was excellent.", "Bài thuyết trình về kinh tế của cô ấy rất xuất sắc.", 3],
      ["I want to study photography at university.", "Mình muốn học nhiếp ảnh ở đại học.", 3],
      ["Good pronunciation helps you communicate.", "Phát âm tốt giúp bạn giao tiếp.", 3],
      ["The doctor is busy today.", "Hôm nay bác sĩ bận.", 1], ["Please give me some water.", "Làm ơn cho tôi ít nước.", 1], ["We had a holiday in December.", "Chúng tôi có kỳ nghỉ vào tháng Mười Hai.", 2], ["Take your umbrella with you.", "Mang theo ô nhé.", 2], ["Protecting the environment is necessary for everyone.", "Bảo vệ môi trường là việc cần thiết với mọi người.", 3]
    ]
  },
  // 🥁 Nhấn câu & nhịp điệu. sstress: từ được NHẤN viết HOA (từ nội dung: danh từ, động từ chính, tính từ, trạng từ, số,
  // dạng phủ định can't/don't…); từ viết thường là từ chức năng đọc nhẹ (xem tools/function-words.mjs, build kiểm).
  // words: từ ghép nhấn âm ĐẦU (BLACKboard, khác cụm tính từ + danh từ "black BOARD").
  rhythm: {
    sstress: [
      ["I LIKE COFFEE", "Tôi thích cà phê", 1], ["She LOVES MUSIC", "Cô ấy yêu âm nhạc", 1], ["He PLAYS FOOTBALL", "Anh ấy chơi bóng đá", 1],
      ["We NEED WATER", "Chúng tôi cần nước", 1], ["The BABY SLEEPS", "Em bé đang ngủ", 1], ["BIRDS can FLY", "Chim biết bay", 1],
      ["TOM is TIRED", "Tom mệt rồi", 1], ["I DON'T KNOW", "Tôi không biết", 1],
      ["She BOUGHT a NEW CAR", "Cô ấy mua một chiếc xe mới", 2], ["The CHILDREN are PLAYING OUTSIDE", "Bọn trẻ đang chơi ngoài trời", 2],
      ["My BROTHER WORKS in a HOSPITAL", "Anh trai tôi làm việc ở bệnh viện", 2], ["We WALKED to the BEACH", "Chúng tôi đi bộ ra bãi biển", 2],
      ["They are WATCHING a MOVIE", "Họ đang xem phim", 2], ["He ALWAYS DRINKS HOT TEA", "Anh ấy luôn uống trà nóng", 2],
      ["Could you OPEN the WINDOW", "Bạn mở giúp cửa sổ được không", 2],
      ["I CAN'T FIND my BLUE UMBRELLA ANYWHERE", "Tôi không tìm thấy chiếc ô xanh ở đâu cả", 3],
      ["She was WAITING for the LAST BUS to TOWN", "Cô ấy đang chờ chuyến xe buýt cuối vào thị trấn", 3],
      ["They DIDN'T WANT to GO because of the RAIN", "Họ không muốn đi vì trời mưa", 3],
      ["My MOTHER is COOKING DINNER for the WHOLE FAMILY", "Mẹ tôi đang nấu bữa tối cho cả nhà", 3],
      ["We should BUY some FRESH FRUIT and VEGETABLES", "Mình nên mua ít trái cây và rau tươi", 3],
      ["He has LIVED in PARIS for TEN YEARS", "Anh ấy đã sống ở Paris mười năm", 3],
      ["I will CALL you after the MEETING", "Tôi sẽ gọi cho bạn sau cuộc họp", 3],
      ["The SUN is HOT", "Mặt trời nóng", 1], ["DOGS can SWIM", "Chó biết bơi", 1], ["We are GOING to the PARK", "Chúng tôi đang đi công viên", 2], ["She HASN'T FINISHED her HOMEWORK YET", "Cô ấy vẫn chưa làm xong bài tập", 3]
    ],
    words: [
      ["toothbrush", "bàn chải đánh răng", 1], ["blackboard", "bảng đen", 1], ["airport", "sân bay", 1], ["classroom", "lớp học", 1],
      ["notebook", "quyển vở", 1], ["football", "bóng đá", 1], ["homework", "bài tập về nhà", 1], ["birthday", "sinh nhật", 1],
      ["bedroom", "phòng ngủ", 2], ["headache", "đau đầu", 2], ["rainbow", "cầu vồng", 2], ["toothpaste", "kem đánh răng", 2],
      ["newspaper", "tờ báo", 2], ["sunflower", "hoa hướng dương", 2], ["raincoat", "áo mưa", 2], ["postcard", "bưu thiếp", 2],
      ["sunglasses", "kính râm", 3], ["handbag", "túi xách", 3], ["greenhouse", "nhà kính trồng cây", 3], ["bookshop", "hiệu sách", 3],
      ["passport", "hộ chiếu", 3], ["keyboard", "bàn phím", 3], ["wallpaper", "giấy dán tường", 3], ["fireplace", "lò sưởi", 3],
      ["bathroom", "phòng tắm", 1], ["sunshine", "ánh nắng", 1], ["haircut", "kiểu tóc, lần cắt tóc", 2], ["bookcase", "tủ sách", 2], ["lighthouse", "ngọn hải đăng", 3], ["skateboard", "ván trượt", 3]
    ],
    sentences: [
      ["Tom likes hot tea", "Tom thích trà nóng", 1], ["She has a red bag", "Cô ấy có một cái túi đỏ", 1], ["We can see the moon", "Chúng ta có thể thấy mặt trăng", 1],
      ["My teacher gave me a book", "Cô giáo cho tôi một cuốn sách", 2], ["They are walking to the station", "Họ đang đi bộ đến nhà ga", 2],
      ["He wants to buy a new phone", "Anh ấy muốn mua một chiếc điện thoại mới", 2], ["I will call you after the meeting", "Tôi sẽ gọi bạn sau cuộc họp", 2],
      ["She doesn't like cold coffee in the morning", "Cô ấy không thích cà phê lạnh vào buổi sáng", 3],
      ["We were waiting for the bus for an hour", "Chúng tôi đã chờ xe buýt cả tiếng", 3],
      ["The best way to learn is to practice every day", "Cách học tốt nhất là luyện tập mỗi ngày", 3],
      ["Dogs like bones", "Chó thích xương", 1], ["I need a pen", "Tôi cần một cây bút", 1], ["We went to the beach on Sunday", "Chúng tôi đi biển vào Chủ nhật", 2], ["She is reading a book in the garden", "Cô ấy đang đọc sách trong vườn", 2], ["If it rains tomorrow we will stay at home", "Nếu mai trời mưa, chúng tôi sẽ ở nhà", 3]
    ]
  },
  // 🌊 Nguyên âm đôi & /ɜː/: cặp tối thiểu giữa nguyên âm đôi (eɪ aɪ oʊ aʊ ɔɪ) và nguyên âm đơn gần giống, và /ɜː/ (bird)
  diph: {
    pairs: [
      ["wait", "wet", 1], ["late", "let", 1], ["pain", "pen", 1], ["gate", "get", 1], ["bite", "bit", 1], ["time", "Tim", 1],
      ["now", "no", 1], ["coat", "cot", 1],
      ["right", "rate", 2], ["white", "wait", 2], ["hope", "hop", 2], ["note", "not", 2], ["down", "done", 2], ["found", "fund", 2],
      ["toy", "tow", 2], ["coin", "cone", 2],
      ["bird", "bud", 3], ["turn", "ton", 3], ["girl", "gull", 3], ["work", "walk", 3], ["shirt", "short", 3], ["first", "fast", 3],
      ["burn", "barn", 3], ["hurt", "heart", 3],
      ["mate", "met", 1], ["fight", "fit", 2], ["boil", "ball", 3], ["word", "ward", 3]
    ],
    words: [
      ["day", "ngày", 1], ["face", "khuôn mặt", 1], ["rain", "mưa", 1], ["nine", "chín", 1], ["time", "thời gian", 1], ["boat", "con thuyền", 1],
      ["home", "nhà", 1], ["now", "bây giờ", 1],
      ["night", "đêm", 2], ["five", "năm (số 5)", 2], ["phone", "điện thoại", 2], ["road", "con đường", 2], ["house", "ngôi nhà", 2],
      ["town", "thị trấn", 2], ["boy", "cậu bé", 2], ["oil", "dầu", 2],
      ["bird", "con chim", 3], ["girl", "cô gái", 3], ["word", "từ", 3], ["work", "công việc", 3], ["learn", "học", 3], ["turn", "rẽ, quay", 3],
      ["early", "sớm", 3], ["nurse", "y tá", 3],
      ["say", "nói", 1], ["eight", "tám", 1], ["noise", "tiếng ồn", 2], ["cloud", "đám mây", 2], ["purple", "màu tím", 3], ["journey", "chuyến đi", 3]
    ],
    sentences: [
      ["The boy has a toy", "Cậu bé có một món đồ chơi", 1], ["I like my new bike", "Tôi thích chiếc xe đạp mới của mình", 1], ["Go home now", "Về nhà ngay bây giờ", 1],
      ["The plane is late today", "Hôm nay máy bay đến trễ", 2], ["He found a coin in the house", "Anh ấy tìm thấy một đồng xu trong nhà", 2],
      ["The phone is on the table", "Điện thoại ở trên bàn", 2], ["We can't wait in the rain", "Chúng ta không thể đợi dưới mưa", 2],
      ["The early bird catches the worm", "Chim dậy sớm bắt được sâu", 3], ["The girl learned a new word at work", "Cô gái học được một từ mới ở chỗ làm", 3],
      ["Turn right at the third house", "Rẽ phải ở ngôi nhà thứ ba", 3],
      ["Say it again", "Nói lại lần nữa đi", 1], ["My bike is white", "Xe đạp của tôi màu trắng", 1], ["The noise woke the baby", "Tiếng ồn làm em bé thức giấc", 2], ["Nine kites flew in the sky", "Chín con diều bay trên trời", 2], ["Our journey home took eight hours", "Chuyến về nhà của chúng tôi mất tám tiếng", 3]
    ]
  },
  // 🔔 Âm cuối hữu thanh – vô thanh: cặp tối thiểu chỉ khác phụ âm CUỐI rung / không rung cổ họng (back/bag, rice/rise)
  voice: {
    pairs: [
      ["back", "bag", 1], ["bet", "bed", 1], ["seat", "seed", 1], ["white", "wide", 1], ["half", "have", 1], ["hat", "had", 1],
      ["pick", "pig", 1], ["lap", "lab", 1], ["mat", "mad", 1], ["cart", "card", 1],
      ["rope", "robe", 2], ["coat", "code", 2], ["race", "raise", 2], ["proof", "prove", 2], ["write", "ride", 2], ["tap", "tab", 2],
      ["duck", "dug", 2], ["beat", "bead", 2], ["sent", "send", 2], ["bent", "bend", 2],
      ["batch", "badge", 3], ["rich", "ridge", 3], ["loose", "lose", 3], ["peace", "peas", 3], ["belief", "believe", 3], ["advice", "advise", 3],
      ["grief", "grieve", 3], ["cease", "seize", 3]
    ],
    words: [
      ["bag", "cái túi", 1], ["bed", "cái giường", 1], ["dog", "con chó", 1], ["egg", "quả trứng", 1], ["kid", "đứa trẻ", 1], ["cab", "xe taxi", 1],
      ["rob", "cướp", 1], ["mud", "bùn", 1], ["leg", "cái chân", 1], ["pig", "con lợn", 1],
      ["rose", "hoa hồng", 2], ["nose", "cái mũi", 2], ["love", "yêu", 2], ["give", "cho, tặng", 2], ["please", "làm ơn", 2], ["because", "bởi vì", 2],
      ["drive", "lái xe", 2], ["grab", "chộp lấy", 2], ["slide", "cầu trượt, trang chiếu", 2], ["size", "kích cỡ", 2],
      ["bridge", "cây cầu", 3], ["judge", "thẩm phán", 3], ["large", "lớn", 3], ["village", "ngôi làng", 3], ["language", "ngôn ngữ", 3],
      ["advise", "khuyên", 3], ["believe", "tin", 3], ["surprise", "bất ngờ", 3], ["exercise", "bài tập, tập thể dục", 3], ["cabbage", "bắp cải", 3]
    ],
    sentences: [
      ["Put the bag on the bed.", "Để cái túi lên giường.", 1], ["The dog is in the cab.", "Con chó ở trong xe taxi.", 1],
      ["I need a big red bag.", "Tôi cần một cái túi to màu đỏ.", 1], ["Give the kid some food.", "Cho đứa trẻ ít đồ ăn.", 1],
      ["The pig rolled in the mud.", "Con lợn lăn trong bùn.", 1],
      ["He loves to drive his old car.", "Anh ấy thích lái chiếc xe cũ của mình.", 2], ["My nose is red because of the cold.", "Mũi tôi đỏ vì lạnh.", 2],
      ["Please grab a seat and wait.", "Mời ngồi và chờ một chút.", 2], ["The boys had a good time at the zoo.", "Bọn con trai đã vui vẻ ở sở thú.", 2],
      ["Did you read the news?", "Bạn đọc tin tức chưa?", 2],
      ["The judge believed the kids were telling the truth.", "Thẩm phán tin rằng bọn trẻ nói thật.", 3],
      ["We drove across the large bridge to the village.", "Chúng tôi lái xe qua cây cầu lớn để tới làng.", 3],
      ["She was surprised by the size of the village.", "Cô ấy ngạc nhiên vì ngôi làng rộng như vậy.", 3],
      ["I'd advise you to exercise five days a week.", "Tôi khuyên bạn tập thể dục năm ngày mỗi tuần.", 3],
      ["Please don't lose the keys to the garage.", "Làm ơn đừng làm mất chìa khóa nhà để xe.", 3]
    ]
  },
  boss: {
    pairs: [
      ["thread", "shred", 2], ["clothes", "close", 2], ["thirty", "dirty", 2], ["walked", "walk", 2], ["sixth", "six", 3],
      ["lice", "rice", 2], ["world", "word", 3], ["sheep", "cheap", 2], ["months", "mouths", 3], ["fifth", "fit", 3]
    ],
    words: [
      ["clothes", "quần áo", 2], ["months", "những tháng", 2], ["strengths", "điểm mạnh", 3], ["rhythm", "nhịp điệu", 2],
      ["particularly", "đặc biệt", 3], ["vegetables", "rau củ", 2], ["sixth", "thứ sáu", 3], ["thoroughly", "kỹ lưỡng", 3],
      ["squirrel", "con sóc", 3], ["temperature", "nhiệt độ", 3], ["anxiety", "sự lo lắng", 3], ["twelfth", "thứ mười hai", 3]
    ],
    sentences: [
      ["Peter Piper picked a peck of pickled peppers.", "Câu nói nhịu kinh điển.", 2],
      ["She asked three friends to watch the sixth show.", "Cô ấy rủ ba người bạn xem buổi diễn thứ sáu.", 2],
      ["The engineers walked through the streets last Thursday.", "Các kỹ sư đi bộ qua các con phố thứ Năm tuần trước.", 3],
      ["How much wood would a woodchuck chuck?", "Câu nói nhịu về con sóc đất.", 2],
      ["Six thick thistle sticks.", "Sáu cành cây kế dày.", 3],
      ["Fresh fried fish, fish fresh fried.", "Cá chiên tươi, cá tươi chiên.", 3],
      ["The thirty-three thieves thought that they thrilled the throne.", "Câu nói nhịu với âm TH.", 3],
      ["Red leather, yellow leather.", "Da đỏ, da vàng.", 3]
    ]
  }
};

// 🚑 Tai nạn phát âm: câu muốn nói (say) và câu người bản xứ nghe nhầm (wrong) khi đọc sai ĐÚNG MỘT từ.
// Chỉ đùa về âm, không dùng từ nhạy cảm. build-data kiểm: khác đúng một từ, cả hai từ có trong CMUdict và đọc khác nhau.
//   [nhóm lỗi, say, wrong, nghĩa đúng, nghĩa "tai nạn", emoji]
export const ACCIDENTS = [
  ["vb", "It's very good.", "It's berry good.", "Rất ngon/rất tốt.", "Quả mọng… ngon. 🫐", "🫐"],
  ["vb", "Let's vote.", "Let's boat.", "Mình bỏ phiếu đi.", "Mình… đi thuyền đi. ⛵", "⛵"],
  ["vb", "This coffee is hot.", "This copy is hot.", "Cà phê này nóng.", "Bản photo này… nóng hổi. 📠", "📠"],
  ["vb", "I see a bear.", "I see a pear.", "Tôi thấy một con gấu!", "Tôi thấy… một quả lê. 🍐", "🍐"],
  ["final", "Can I have a seat?", "Can I have a sea?", "Cho tôi một chỗ ngồi nhé?", "Cho tôi… một cái biển? 🌊", "🌊"],
  ["final", "What time is it?", "What tie is it?", "Mấy giờ rồi?", "Cái cà vạt nào đây? 👔", "👔"],
  ["final", "I lost my phone.", "I lost my foe.", "Tôi làm mất điện thoại.", "Tôi làm mất… kẻ thù của mình. 🦹", "🦹"],
  ["ending", "I cooked dinner.", "I cook dinner.", "Tối qua tôi nấu cơm.", "Ngày nào tôi cũng nấu cơm (mẹ: ủa thật hả? 😳)", "🍳"],
  ["ending", "I watched TV all day.", "I watch TV all day.", "Hôm qua tôi xem TV cả ngày.", "Ngày nào tôi cũng nằm xem TV cả ngày. 🛋️", "🛋️"],
  ["cluster", "Can I have a glass of water?", "Can I have a gas of water?", "Cho tôi một cốc nước nhé?", "Cho tôi… một bình khí nước? 💨", "💨"],
  ["cluster", "I play soccer.", "I pay soccer.", "Tôi chơi bóng đá.", "Tôi trả tiền cho… bóng đá. 💸", "💸"],
  ["cluster", "The bread is fresh.", "The bed is fresh.", "Bánh mì mới ra lò.", "Cái giường… mới ra lò. 🛏️", "🛏️"],
  ["lrn", "I love rice.", "I love lice.", "Tôi mê cơm.", "Tôi mê… chấy. 🐛", "🐛"],
  ["lrn", "Let me fly.", "Let me fry.", "Cho tôi bay.", "Cho tôi… chiên giòn. 🍳", "🍳"],
  ["lrn", "I collect stamps.", "I correct stamps.", "Tôi sưu tầm tem.", "Tôi chấm bài… cho tem. ✍️", "✍️"],
  ["lrn", "Turn right here.", "Turn light here.", "Rẽ phải ở đây.", "Rẽ… ánh sáng ở đây? ✨", "✨"],
  ["sh", "Watch the dog.", "Wash the dog.", "Trông con chó giúp mình.", "Tắm cho con chó giúp mình. 🛁🐶", "🛁"],
  ["sh", "I bought cheap shoes.", "I bought sheep shoes.", "Tôi mua giày rẻ.", "Tôi mua giày… cho cừu. 🐑👟", "🐑"],
  ["sh", "She sells fish.", "See sells fish.", "Cô ấy bán cá.", "“Nhìn” bán cá?! 👀🐟", "👀"],
  ["vowel", "I'm full.", "I'm fool.", "Tôi no rồi.", "Tôi là… đồ ngốc. 🤡", "🤡"],
  ["vowel", "I live here.", "I leave here.", "Tôi sống ở đây.", "Tôi bỏ đi khỏi đây. 🏃", "🏃"],
  ["vowel", "Look at the ship.", "Look at the sheep.", "Nhìn con tàu kìa.", "Nhìn con cừu kìa. 🐑", "🚢"],
  ["vowel", "I want a pen.", "I want a pan.", "Tôi muốn một cây bút.", "Tôi muốn… một cái chảo. 🍳", "🖊️"],
  ["vowel", "Can I have a cup?", "Can I have a cop?", "Cho tôi một cái cốc nhé?", "Cho tôi… một anh cảnh sát? 👮", "👮"],
  ["vowel", "I walk to school.", "I work to school.", "Tôi đi bộ đến trường.", "Tôi đi làm… ở trường. 💼", "💼"],
  ["th", "I have three kids.", "I have tree kids.", "Tôi có ba đứa con.", "Tôi có những đứa con… là cây. 🌳", "🌳"],
  ["th", "I'm thirty.", "I'm dirty.", "Tôi ba mươi tuổi.", "Tôi… bẩn. 🫢", "🫢"],
  ["th", "Thank you!", "Tank you!", "Cảm ơn bạn!", "Xe tăng bạn! 🪖", "🪖"],
  ["th", "I think so.", "I sink so.", "Tôi nghĩ vậy.", "Tôi… chìm vậy. 🌊", "🌊"],
  ["stress", "I ate a dessert.", "I ate a desert.", "Tôi ăn món tráng miệng.", "Tôi ăn… cả sa mạc. 🏜️", "🏜️"],
  ["rhythm", "I can come tonight.", "I can't come tonight.", "Tối nay tôi đến được.", "Tối nay tôi KHÔNG đến được (mọi người ngồi chờ vô ích 😅)", "🙅"],
  ["diph", "I bought a coat.", "I bought a cot.", "Tôi mua một cái áo khoác.", "Tôi mua… một cái giường xếp. 🛏️", "🛏️"],
  ["diph", "Let's wait here.", "Let's wet here.", "Mình đợi ở đây nhé.", "Mình… làm ướt chỗ này nhé. 💦", "💦"],
  ["voice", "I need a bag.", "I need a back.", "Tôi cần một cái túi.", "Tôi cần… một cái lưng. 🫠", "🎒"],
  ["voice", "Can I have a seed?", "Can I have a seat?", "Cho tôi xin một hạt giống nhé?", "Cho tôi xin một chỗ ngồi nhé? (người ta mời bạn ngồi 🪑)", "🌱"]
];

// 🌀 Câu líu lưỡi cho thử thách tuần: [câu, nghĩa/ghi chú, nhóm lỗi luyện nhiều nhất]
export const TWISTERS = [
  ["Vincent vowed vengeance very vehemently.", "Vincent thề trả thù rất quyết liệt.", "vb"],
  ["She sells seashells by the seashore.", "Cô ấy bán vỏ sò bên bờ biển.", "sh"],
  ["Red lorry, yellow lorry.", "Xe tải đỏ, xe tải vàng.", "lrn"],
  ["Peter Piper picked a peck of pickled peppers.", "Peter Piper hái một đấu ớt ngâm.", "cluster"],
  ["Six thick thistle sticks.", "Sáu cành kế dày.", "th"],
  ["Fresh fried fish, fish fresh fried.", "Cá chiên tươi, cá tươi chiên.", "sh"],
  ["How much wood would a woodchuck chuck?", "Con sóc đất ném được bao nhiêu gỗ?", "vowel"],
  ["Three free throws.", "Ba cú ném phạt.", "th"],
  ["Truly rural.", "Thật sự nông thôn.", "lrn"],
  ["Which witch is which?", "Phù thủy nào là phù thủy nào?", "sh"],
  ["A big black bug bit a big black bear.", "Con bọ đen to cắn con gấu đen to.", "final"],
  ["I scream, you scream, we all scream for ice cream.", "Tôi hét, bạn hét, ta cùng hét đòi kem.", "cluster"],
  ["Toy boat, toy boat, toy boat.", "Thuyền đồ chơi, thuyền đồ chơi.", "final"],
  ["Betty bought a bit of better butter.", "Betty mua một chút bơ ngon hơn.", "final"],
  ["The thirty three thieves thought that they thrilled the throne.", "Ba mươi ba tên trộm nghĩ rằng chúng làm ngai vàng phấn khích.", "th"],
  ["Lesser leather never weathered wetter weather better.", "Da kém chẳng bao giờ chịu mưa ướt tốt hơn.", "lrn"],
  ["Sheep shouldn't sleep in a shack.", "Cừu không nên ngủ trong lều.", "vowel"]
];

// 💬 Câu dùng ngay: câu nói được ngoài đời, theo mục đích học. [câu, nghĩa]
export const TOPICS = {
  daily: [
    ["Nice to meet you.", "Rất vui được gặp bạn."],
    ["Could you say that again, please?", "Bạn nói lại giúp mình được không?"],
    ["What does this word mean?", "Từ này nghĩa là gì?"],
    ["I live with my family.", "Mình sống cùng gia đình."],
    ["What do you do for a living?", "Bạn làm nghề gì?"],
    ["Sorry, I'm running a bit late.", "Xin lỗi, mình đến trễ một chút."],
    ["Would you like something to drink?", "Bạn muốn uống gì không?"],
    ["I'm just looking, thanks.", "Mình chỉ xem thôi, cảm ơn."],
    ["Do you have this in a larger size?", "Cái này có cỡ lớn hơn không?"],
    ["Let's meet at the coffee shop at eight.", "Tám giờ gặp nhau ở quán cà phê nhé."],
    ["That sounds like a great idea.", "Ý đó nghe hay đấy."],
    ["Thanks for your help, I really appreciate it.", "Cảm ơn bạn đã giúp, mình rất trân trọng."]
  ],
  travel: [
    ["Where is the check-in desk?", "Quầy làm thủ tục ở đâu?"],
    ["I'd like a window seat, please.", "Cho tôi ghế cạnh cửa sổ."],
    ["I'm here on vacation for one week.", "Tôi đến đây nghỉ một tuần."],
    ["I have a reservation for two nights.", "Tôi đã đặt phòng hai đêm."],
    ["How much is a ticket to the city center?", "Vé vào trung tâm thành phố bao nhiêu?"],
    ["Which bus goes to the airport?", "Xe buýt nào đi sân bay?"],
    ["Can I have the bill, please?", "Cho tôi xin hóa đơn."],
    ["I'm allergic to peanuts.", "Tôi dị ứng đậu phộng."],
    ["Could you take a picture of us?", "Bạn chụp giúp chúng tôi một tấm nhé?"],
    ["I think I lost my passport.", "Tôi nghĩ mình làm mất hộ chiếu rồi."],
    ["Is there a pharmacy near here?", "Gần đây có hiệu thuốc không?"],
    ["Please take me to this address.", "Làm ơn chở tôi tới địa chỉ này."]
  ],
  work: [
    ["Can everyone hear me clearly?", "Mọi người nghe rõ tôi không?"],
    ["Let me share my screen.", "Để tôi chia sẻ màn hình."],
    ["I'll send you the file this afternoon.", "Chiều nay tôi gửi bạn tệp đó."],
    ["Could we move the meeting to Thursday?", "Dời cuộc họp sang thứ Năm được không?"],
    ["What's the deadline for this project?", "Hạn chót của dự án này là khi nào?"],
    ["I have a question about the budget.", "Tôi có câu hỏi về ngân sách."],
    ["Let's go over the main points.", "Ta điểm qua các ý chính nhé."],
    ["I'm afraid we need more time.", "Tôi e là chúng ta cần thêm thời gian."],
    ["Thank you for your quick response.", "Cảm ơn bạn đã trả lời nhanh."],
    ["We finished the first part last week.", "Tuần trước chúng tôi xong phần đầu."],
    ["Could you explain that in more detail?", "Bạn giải thích kỹ hơn được không?"],
    ["I'll follow up with you by email.", "Tôi sẽ trao đổi tiếp với bạn qua email."]
  ],
  study: [
    ["Let me tell you a little about myself.", "Để tôi giới thiệu đôi chút về bản thân."],
    ["I graduated from university last year.", "Tôi tốt nghiệp đại học năm ngoái."],
    ["My biggest strength is that I learn fast.", "Điểm mạnh nhất của tôi là học nhanh."],
    ["I worked there for three years.", "Tôi đã làm ở đó ba năm."],
    ["I'm interested in this position because I love teaching.", "Tôi quan tâm vị trí này vì tôi yêu việc dạy học."],
    ["That's a good question.", "Đó là một câu hỏi hay."],
    ["Could I have a moment to think about it?", "Cho tôi suy nghĩ một chút được không?"],
    ["In my opinion, both sides have a point.", "Theo tôi, cả hai bên đều có lý."],
    ["I'd like to talk about my hometown.", "Tôi muốn nói về quê hương mình."],
    ["There are several reasons for this.", "Có vài lý do cho việc này."],
    ["I solved the problem by asking for help.", "Tôi giải quyết vấn đề bằng cách nhờ giúp đỡ."],
    ["When can I expect to hear from you?", "Khi nào tôi có thể nhận được phản hồi?"]
  ]
};

// 🛠️ Sửa câu sai: lỗi dùng từ/ngữ pháp hay gặp. [câu đúng, câu sai, nghĩa, vì sao]
// Câu sai phải sai rõ ràng ngay cả khi không đọc nghĩa (giao diện tiếng Anh không hiện nghĩa).
export const USAGE = {
  word: [
    ["I really like it.", "I very like it.", "Mình rất thích cái này.", "“Very” không đứng trước động từ. Trước động từ dùng “really”."],
    ["I made a mistake.", "I did a mistake.", "Mình đã mắc một lỗi.", "Đi với “mistake” luôn là “make”: make a mistake."],
    ["I did my homework.", "I made my homework.", "Mình đã làm bài tập về nhà.", "Việc phải làm (homework, housework, exercise) đi với “do”."],
    ["Please turn on the light.", "Please open the light.", "Bật đèn giúp mình với.", "Đèn và thiết bị điện: “turn on” / “turn off”. “Open” dùng cho cửa, hộp, sách."],
    ["Can I borrow your pen?", "Can I lend your pen?", "Mình mượn bút của bạn được không?", "“Borrow” là mượn của người khác. “Lend” là cho người khác mượn."],
    ["She told me the truth.", "She said me the truth.", "Cô ấy đã nói thật với mình.", "“Tell” đi thẳng với người nghe: tell me. “Say” thì không: say something to me."],
    ["The film was so boring.", "The film was so bored.", "Bộ phim chán quá.", "Thứ gây ra cảm giác dùng “-ing” (boring). Người có cảm giác dùng “-ed” (I'm bored)."],
    ["Let's take a photo.", "Let's make a photo.", "Mình chụp một tấm ảnh đi.", "Chụp ảnh là “take a photo”."],
    ["I missed the bus.", "I lost the bus.", "Mình bị lỡ xe buýt.", "Lỡ xe, lỡ chuyến là “miss”. “Lose” là làm mất đồ."],
    ["What do you think about it?", "How do you think about it?", "Bạn nghĩ sao về việc đó?", "Hỏi ý kiến dùng “What do you think”, không dùng “How”."]
  ],
  verb: [
    ["I agree with you.", "I am agree with you.", "Mình đồng ý với bạn.", "“Agree” đã là động từ nên không cần “am/is/are”."],
    ["She doesn't like coffee.", "She don't like coffee.", "Cô ấy không thích cà phê.", "Với he, she, it dùng “doesn't”, động từ sau giữ nguyên."],
    ["I didn't see him yesterday.", "I didn't saw him yesterday.", "Hôm qua mình không gặp anh ấy.", "“Didn't” đã mang nghĩa quá khứ, động từ sau trở về dạng gốc: see."],
    ["I have lived here for two years.", "I live here for two years.", "Mình sống ở đây được hai năm rồi.", "Việc bắt đầu trước đây và còn tiếp tục: “have” + động từ, đi với “for” hoặc “since”."],
    ["I'm looking forward to seeing you.", "I'm looking forward to see you.", "Mình rất mong được gặp bạn.", "Sau “look forward to” dùng động từ “-ing”."],
    ["How do you say this in English?", "How to say this in English?", "Cái này nói bằng tiếng Anh thế nào?", "Câu hỏi cần trợ động từ và chủ ngữ: “How do you…?”"],
    ["Where do you live?", "Where you live?", "Bạn sống ở đâu?", "Câu hỏi với động từ thường cần “do/does/did” trước chủ ngữ."],
    ["Do you know where he is?", "Do you know where is he?", "Bạn có biết anh ấy ở đâu không?", "Câu hỏi nằm trong câu khác thì không đảo: “where he is”."],
    ["I enjoy reading books.", "I enjoy to read books.", "Mình thích đọc sách.", "Sau “enjoy” dùng động từ “-ing”, không dùng “to”."],
    ["If it rains, I will stay home.", "If it will rain, I will stay home.", "Nếu trời mưa, mình sẽ ở nhà.", "Sau “if” nói về tương lai vẫn dùng hiện tại; “will” chỉ ở vế còn lại."]
  ],
  prep: [
    ["I'm good at cooking.", "I'm good in cooking.", "Mình nấu ăn giỏi.", "Giỏi việc gì là “good at”."],
    ["It depends on the weather.", "It depends of the weather.", "Còn tùy thời tiết.", "“Depend” luôn đi với “on”."],
    ["See you on Monday.", "See you in Monday.", "Hẹn gặp bạn thứ Hai.", "Ngày dùng “on”, tháng và năm dùng “in”, giờ dùng “at”."],
    ["Let's discuss the plan.", "Let's discuss about the plan.", "Mình cùng bàn kế hoạch nhé.", "“Discuss” đi thẳng với việc cần bàn, không có “about”. (Nhưng: talk about.)"],
    ["She is married to a doctor.", "She is married with a doctor.", "Chồng cô ấy là bác sĩ.", "Kết hôn với ai là “married to”."],
    ["I'm waiting for the bus.", "I'm waiting the bus.", "Mình đang chờ xe buýt.", "Chờ ai, chờ gì cần “for”: wait for."],
    ["Listen to this song.", "Listen this song.", "Nghe bài hát này đi.", "“Listen” cần “to” trước thứ được nghe."],
    ["I want to go home.", "I want to go to home.", "Mình muốn về nhà.", "“Go home” không có “to”. (Nhưng: go to school, go to work.)"],
    ["We arrived at the airport.", "We arrived to the airport.", "Bọn mình đã đến sân bay.", "“Arrive at” một địa điểm, “arrive in” thành phố hoặc nước; không dùng “to”."],
    ["Can you explain this to me?", "Can you explain me this?", "Bạn giải thích cái này cho mình được không?", "“Explain” + điều cần giải thích + “to” + người nghe."]
  ],
  noun: [
    ["Can you give me some advice?", "Can you give me an advice?", "Bạn cho mình lời khuyên được không?", "“Advice” không đếm được: “some advice”, không có “an” hay “-s”."],
    ["I have a lot of work today.", "I have many works today.", "Hôm nay mình nhiều việc lắm.", "“Work” nghĩa là công việc thì không đếm được: “a lot of work”."],
    ["I am twenty years old.", "I am twenty year old.", "Mình hai mươi tuổi.", "Từ hai trở lên thì danh từ thêm “-s”: twenty years."],
    ["She is a teacher.", "She is teacher.", "Cô ấy là giáo viên.", "Nói nghề của một người cần “a” hoặc “an”."],
    ["There are many people here.", "There are many peoples here.", "Ở đây đông người quá.", "“People” đã là số nhiều của “person”, không thêm “-s”."],
    ["I need some information.", "I need some informations.", "Mình cần một ít thông tin.", "“Information” không đếm được nên không bao giờ có “-s”."],
    ["My hair is long.", "My hairs are long.", "Tóc mình dài.", "Tóc trên đầu nói chung là “hair”, số ít."],
    ["Life is beautiful.", "The life is beautiful.", "Cuộc sống thật đẹp.", "Nói chung chung (life, love, music) thì không dùng “the”."],
    ["Every student has a book.", "Every students have a book.", "Học sinh nào cũng có một cuốn sách.", "Sau “every” là danh từ số ít và động từ số ít."],
    ["One of my friends lives in Japan.", "One of my friend lives in Japan.", "Một người bạn của mình sống ở Nhật.", "“One of” + danh từ số nhiều: one of my friends."]
  ]
};
