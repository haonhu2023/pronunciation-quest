# Pronunciation Quest

Game luyện phát âm tiếng Anh cho người Việt, xây dựng **dựa trên nghiên cứu về lỗi thực tế** (xem [RESEARCH.md](RESEARCH.md)).


## ⚖️ Chấm công bằng (v3.30.1)
Trình duyệt có thể ghi "20", "that is", "wanna", "&", "everyday" cho cùng một cách đọc: các dạng này không bị trừ điểm và không ghi lỗi oan (test chạy mọi câu trong app). "ill" cho "I'll" vẫn tính sai vì đọc khác nhau.
Ngược lại, trình duyệt cũng có thể tự "sửa hộ" chữ khi bạn đọc sai, nên 100 điểm chưa chắc là đọc chuẩn hoàn toàn; muốn chấm từng âm thì dùng bộ chấm trên máy.

## 💬 Góp ý (v3.30)
Cài đặt → **Góp ý cho app**: 3 câu hỏi, gửi bằng bảng chia sẻ của máy (Zalo, email…), chép chữ, hoặc đăng GitHub (công khai). App không tự gửi gì; thông tin kèm theo (phiên bản, loại máy, số ngày và số câu đã luyện) hiện rõ và bỏ chọn được. Sau 3 ngày luyện, app mời góp ý đúng một lần.
Danh hiệu theo XP (Tập sự → Chăm chỉ → Bền bỉ → Huyền thoại) đo **độ chăm**, không phải trình độ.

## 🐣 Lần đầu dùng (v3.29)
Xong bài kiểm tra thì hiện kết luận ngắn (tối đa 3 nhóm nên sửa trước, nhóm đã ổn) và một nút luyện ngay; bảng số đầy đủ ở **Xem chi tiết**. Mỗi nhóm chỉ đo 2 câu nên là ước lượng.
Micro bị chặn, không có micro, hoặc hai lần không nghe rõ: app chỉ cách sửa theo loại máy và luôn cho tự đánh giá để đi tiếp. Tên mục trong cài đặt có thể khác tùy máy và phiên bản trình duyệt.

## 🔗 Chia sẻ link (v3.28)
Link dán lên Facebook, Zalo… có tiêu đề, mô tả và ảnh xem trước (`share.jpg`). Mở link ngay trong ứng dụng đó thì app nhắc chuyển sang Chrome/Safari, vì micro ở trình duyệt nhúng thường không chạy và tiến độ không chuyển đi được.
Giới hạn: nhận ra ứng dụng qua chuỗi userAgent nên có thể sót; một số ứng dụng chặn nút "Mở bằng Chrome", khi đó dùng "Chép link". Mới thử bằng userAgent giả lập, chưa thử trên từng ứng dụng thật.

## 🛠️ Sửa câu sai (v3.27)
40 lỗi **dùng từ và ngữ pháp** hay gặp (dùng từ, động từ, giới từ, danh từ và mạo từ; mỗi nhóm 10): chọn câu đúng → xem lý do một dòng → đọc to câu đúng để máy chấm.
Câu chọn sai được hỏi lại cuối buổi và quay lại theo lịch ôn; Luyện 5 phút có 1 câu loại này (tối đa 2 khi đến hạn). Đã chọn đúng thì lần sau phải **tự ghép câu** từ các từ rời (có từ thừa), vì hai lựa chọn thì đoán bừa cũng đúng một nửa. Điểm là điểm chọn/ghép câu, không phải điểm đọc.
Giới hạn: đây là danh sách lỗi phổ biến, **không phải khóa ngữ pháp**; soạn theo hiểu biết chung, không lấy từ kho dữ liệu lỗi, chưa được giáo viên duyệt. App không tự phát hiện lỗi ngữ pháp trong câu bạn tự nói. Bản es/pt/id là dịch máy.

## 🔧 Sửa ngay (v3.25)
Đọc chưa đạt thì ngoài tên lỗi, thẻ **Sửa ngay** có: hình miệng của âm đúng, **một cách tự kiểm** (tay lên cổ, soi gương, hơi vào lòng bàn tay, vỗ tay theo âm tiết)
và nút nghe chậm **riêng từ bị sai**. Lời nhắc vẫn hiện trong lúc đọc lại; **Thử lại** là nút chính, một chạm là đọc luôn. Lỗi không có cách tự kiểm chắc chắn thì không hiện thẻ.
Hồ sơ có mục **Từ từng đọc sai, nay đã nhớ**: chỉ tính từ vẫn đọc đúng khi ôn lại sau nhiều ngày. Câu dùng ngay có nghĩa tiếng Tây Ban Nha, Bồ Đào Nha, Indonesia (dịch máy).
Giới hạn: lời tự kiểm soạn theo mô tả ngữ âm phổ thông, chưa được giáo viên ngữ âm duyệt; tên lỗi phụ thuộc việc máy nghe đúng.

## 💬 Học đúng thứ mình cần, và dễ quay lại (v3.24)
Dựa trên ba nhu cầu của thuyết tự quyết (Ryan & Deci, 2000: tự chủ, thấy mình có năng lực, gắn kết), thay vì thêm phần thưởng:
- **Câu dùng ngay:** người chơi chọn học để làm gì (giao tiếp hằng ngày, du lịch, công việc, phỏng vấn/du học), mỗi mục 12 câu nói được ngoài đời.
  Tiến độ đếm bằng "nói được 5/12 câu" (lần đọc gần nhất từ 75 điểm). Luyện 5 phút có 1–2 câu lấy từ mục này. Soạn ở `TOPICS` trong `tools/lists.mjs`.
- **Nghe mình tiến bộ** (Hồ sơ): ghi cùng một câu lúc mới học và vài tuần sau, nghe liền hai bản. Bản ghi chỉ nằm trên máy (IndexedDB), xóa được, không có trong file sao lưu.
- **Quay lại nhẹ nhàng:** nghỉ từ 3 ngày thì buổi đầu chỉ 4 câu; Mo nhắc tổng số ngày đã luyện (không bao giờ mất) thay vì nói về chuỗi đã đứt.

Giới hạn: đây là lựa chọn thiết kế theo lý thuyết, **chưa đo trên người dùng thật** xem có làm người học quay lại nhiều hơn không.

## Chạy
Cần **Node ≥ 18**:
```bash
node server.js        # hoặc: npm start
```
Rồi mở http://localhost:8000 bằng **Chrome hoặc Edge** và cho phép micro khi được hỏi. Hai trình duyệt này có nhận dạng giọng nói để chấm điểm.

- Trình duyệt khác vẫn chơi được: bật Azure (xem bên dưới) để được chấm, nếu không thì phần đọc chuyển sang tự đánh giá.
- Từ bản 3, game dùng ES modules nên **không mở trực tiếp file `index.html` được**. Phải chạy qua server, hoặc bản trên GitHub Pages.

### Cài như app trên điện thoại (PWA)
Mở trang bằng Chrome (Android) và chọn **Thêm vào màn hình chính**; với Safari (iPhone) chọn **Chia sẻ → Thêm vào MH chính**.
Sau lần mở đầu tiên, game **chơi được cả khi không có mạng**, trừ phần chấm bằng Azure.
Tiến độ lưu trên máy (IndexedDB). Vào **⚙️ Cài đặt → Dữ liệu** để xuất hoặc nhập file sao lưu khi đổi máy.

## Cách hoạt động
**Học hiệu quả**
1. **Kiểm tra đầu vào** (24 câu, khoảng 5 phút): đo điểm của bạn ở 12 nhóm lỗi hay gặp. Sau 14 ngày, game nhắc kiểm tra lại.
2. **Lộ trình cá nhân**: 3 thế giới ưu tiên được tính bằng (100 − điểm) × mức ảnh hưởng tới độ dễ hiểu, và được mở khóa ngay.
3. **Luyện theo bậc khó**: mỗi thế giới có 3 bậc; câu hỏi được chọn theo kỹ năng của bạn.
4. **Nghe nhiều giọng**: câu nghe đổi giọng vùng và tốc độ mỗi lần phát (high variability phonetic training).
5. **Chẩn đoán lỗi + khẩu hình**: máy gọi tên lỗi. Nút **👄 Xem khẩu hình** hiện sơ đồ "Âm đúng" cạnh "Bạn đang đọc".
6. **Ghi âm để so sánh**: ghi giọng mình, xem dạng sóng, nghe "Mẫu rồi mình". Âm thanh chỉ nằm trong máy.
7. **Ôn hôm nay** (ôn tập ngắt quãng kiểu Leitner): mục sai quay lại ngày mai; đúng thì giãn dần 3 → 7 → 14 → 30 ngày. Đọc đúng lại khi chưa đến hạn không làm giãn lịch. Khi nợ hơn 8 thẻ, Luyện 5 phút tự ôn 6 thẻ và bớt câu mới
   để nợ không dồn (mô phỏng 60 ngày, mỗi ngày 8 câu: từ khoảng 75–106 thẻ còn 13–21; là mô phỏng, chưa phải người học thật). Trang chính chỉ hiện số thẻ của một lượt ôn.
   Trong **Luyện 5 phút**, **Ôn hôm nay** và **Luyện đúng lỗi**, tối đa 3 câu sai được hỏi lại ngay cuối buổi (điểm vẫn tính lần đầu);
   màn kết quả liệt kê các câu chưa đạt để bấm nghe lại.
8. **Hồ sơ**: 8 thẻ tiến bộ có đường xu hướng, bảng số liệu, lỗi gặp nhiều nhất, huy hiệu, kỷ lục.

**Vui và giữ thói quen**
- **Hôm nay**: mục tiêu 3/5/10/15 phút và 3 nhiệm vụ đổi mỗi ngày (+20 XP mỗi nhiệm vụ, +50 khi xong cả 3).
- **Chuỗi ngày** có đóng băng: cứ 7 ngày liên tiếp được 1 lượt (giữ tối đa 2), lỡ 1 ngày không mất chuỗi.
- **⚡ Tốc độ**: 60 giây nghe-chọn, combo nhân điểm tới ×4. **❤️ Sinh tồn**: 3 mạng, khó dần mỗi 5 câu.
- **⚔️ Boss** riêng cho mỗi thế giới (Quái Nuốt Âm, Rắn Mất Đuôi…): đọc câu để gây sát thương, mở khi qua cả 3 màn.
- **34 huy hiệu**, **Vẹt Mo** đồng hành, âm thanh và rung (tắt được trong Cài đặt), **thẻ chia sẻ thành tích** (ảnh PNG).

**🏆 Giải đấu tuần (v3.19)**
- Mỗi tuần (thứ Hai → hết Chủ nhật, giờ máy) thi **XP kiếm được trong tuần** với 19 đối thủ trong bảng 20 người.
- 5 giải: 🥉 Đồng → 🥈 Bạc → 🥇 Vàng → 💠 Bạch kim → 💎 Kim cương. Hết tuần: top 5 lên giải, 5 người cuối xuống giải.
- Thưởng xu: hạng 1 +50, hạng 2–3 +30, hạng 4–10 +10 (chỉ khi tuần đó có luyện). Lần mở app đầu tuần mới hiện thẻ tổng kết một lần.
- 3 huy hiệu: lên Giải Vàng, lên Giải Kim cương, vô địch tuần.
- **Giới hạn nói thật**: app chạy offline, không có máy chủ nên **đối thủ là người chơi ảo 🤖 do máy mô phỏng** (cố định
  theo tuần, giải và máy; XP tăng dần trong tuần, giải càng cao càng nhiều XP). Không phải người thật, giao diện ghi rõ.
  Nghỉ nhiều tuần chỉ tổng kết tuần cuối cùng đã chơi.

**🏠 Trang chính (v3.22)**
- Một nút chính "▶️ Luyện 5 phút", ngay dưới là mục tiêu phút và 3 nhiệm vụ ngày; **bấm một nhiệm vụ là vào đúng chỗ để làm**.
- Tốc độ, Sinh tồn, Líu lưỡi tuần, Giải đấu gom vào một lưới. Thế giới còn khóa được gập lại.
- Menu còn 3 mục. "Cơ sở" (nghiên cứu) mở từ tiêu đề bản đồ; bài kiểm tra mở từ trang chính hoặc Hồ sơ.
- Cài đặt: phần Azure, thí điểm và quyền riêng tư gập lại, bấm mới mở.

**🪙 Xu và cửa hàng (v3.18)**
- **Kiếm xu bằng luyện tập**:
  - qua level lần đầu +5, mỗi sao mới +2 (chơi lại chỉ được xu phần sao tăng thêm);
  - rương +20, rương Boss +40;
  - mỗi nhiệm vụ ngày +5, xong cả 3 +15, đạt mục tiêu phút +10.
  Người chơi cũ được quà chào mừng một lần: 50 xu + 2 xu mỗi sao đã có trên Đường chinh phục (tối đa 300).
- **Cửa hàng** (nút 🪙 trên đầu trang, nút trong màn Đường chinh phục):
  - 6 trang phục cho Vẹt Mo (60–300 xu), hiện trên Mo ở mọi lời thoại;
  - 3 giao diện Đường chinh phục: Rừng, Biển, Vũ trụ (150–250 xu);
  - ❄️ vé đóng băng chuỗi (100 xu, giữ tối đa 2 như trước);
  - 🛡️ khiên Boss (80 xu, giữ tối đa 3): tự dùng 1 cái khi vào trận Boss, trận đó có 4 khiên.
- Không có tiền thật, không quảng cáo, không hộp ngẫu nhiên, không mua được sao hay level. Xu và đồ đã mua lưu trên máy, có trong bản sao lưu.

**🧗 Đường chinh phục (v3.17)**
- Một con đường **120 level** (12 chương × 10 level, mỗi chương là một nhóm lỗi), mỗi level 5 câu, khoảng 1 phút. Thẻ lớn
  "▶️ Level N" trên trang chính (có ngay cả khi chưa làm bài kiểm tra đầu vào); bấm "Xem đường đi" để thấy các nút level xếp zíc-zắc.
- Level 1–3 bậc dễ, 4–6 bậc vừa, 7–9 bậc khó, **level 10 là Boss** của chương (dùng lại Boss có sẵn, sao theo số khiên còn lại).
- **Sao**: trung bình từ 60 được 1★ và mở level kế tiếp, từ 75 được 2★, từ 90 được 3★. Chơi lại không mất sao đã có.
- **Rương 🎁** ở level 5 và 10 (nhận một lần): +40 XP; rương Boss +80 XP và 1 lượt đóng băng chuỗi (giữ tối đa 2).
- **Thông minh**:
  - thứ tự chương theo bài kiểm tra đầu vào (nhóm "cần nhất" = (100 − điểm) × mức ưu tiên đi trước), chốt sau bài kiểm tra hoặc khi qua level đầu tiên để kiểm tra lại không xáo trộn đường đã đi;
  - mỗi level có 1 câu là **thẻ ôn đến hạn**, không có thì là câu nhắm đúng **lỗi gần nhất** của bạn;
  - độ khó tự chỉnh ngay trong level;
  - **⏩ Nhảy cóc**: kỹ năng nhóm từ 80 và chương chưa có sao thì được làm 5 câu khó; trung bình từ 80 là cả chương tính là qua (vẫn quay lại lấy sao được).
- Thêm 4 huy hiệu (qua 10 / 50 / mọi level, 3 sao ở 30 level) và nhiệm vụ ngày "Qua 2 level".
- Bản đồ thế giới, các màn, thử thách lên bậc vẫn giữ nguyên; Đường chinh phục là cách chơi thêm, dùng chung nội dung.

**Cuốn hút & hài hước (v3.5)**
- **▶️ Luyện 5 phút**: một nút to trên bản đồ, ghép 8 câu gồm thẻ đến hạn, câu thuộc điểm yếu và 1 "tai nạn phát âm". Xong phiên có lời mời "⚡ Thêm 60 giây Tốc độ?".
- **🚑 Tai nạn phát âm** (35 câu): nghe một người nói "I love rice" hay "I love lice", rồi đoán người bản xứ hiểu là "Tôi mê cơm" hay "Tôi mê… chấy 🐛". Khi bạn đọc mà máy nghe ra đúng từ "tai nạn", Mo hiện bong bóng 🚑. Các thẻ đã gặp được gom vào **📒 Sổ tai nạn** trong Hồ sơ.
- **🦜 Vẹt Mo hai tính cách**: 😏 **Cà khịa** (mặc định) hoặc 😇 **Hiền**. Câu thoại hợp với từng họ lỗi, ví dụ "Âm cuối đi đâu rồi? Mo báo công an tìm giúp 🚓". Chỉ đùa về âm, về boss và về chính Mo, không bao giờ chê người học.
- **⚔️ Boss biết nói**: lời thoại đổi theo lượng máu và khi thắng hoặc thua.
- **🌀 Líu lưỡi tuần này**: mỗi tuần một câu (17 câu, đổi theo tuần ISO), lưu kỷ lục, kèm **ảnh thách đấu** gửi bạn bè.
- **⏰ Nhắc luyện**: Cài đặt → tải tệp `.ics` lặp hằng ngày theo giờ bạn chọn, mở bằng app Lịch. Không cần máy chủ.
- **🎮 Chơi thử 1 phút** ngay ở hướng dẫn lần đầu (3 câu tai nạn) trước khi làm bài kiểm tra.

**🔔 Thế giới "Âm cuối hữu thanh – vô thanh" (v3.15)**
- Thế giới thứ 12, sau Nguyên âm đôi. 28 cặp tối thiểu chỉ khác ở phụ âm cuối rung/không rung: /p–b/ /t–d/ /k–g/ /f–v/ /s–z/ /tʃ–dʒ/ (back/bag, seat/seed, rice/rise, half/have, batch/badge, loose/lose, advice/advise), 30 từ, 15 câu, boss 🔕 Kẻ Tắt Rung, 2 thẻ tai nạn (bag → back, seed → seat).
- Máy gọi tên hai lỗi mới: **Âm cuối hữu thanh → vô thanh** (bag → "back") và **Âm cuối vô thanh → hữu thanh** (seat → "seed"), có họ lỗi riêng nên "Luyện đúng lỗi của tôi" ra bài của thế giới này. Khi chấm bằng Azure, lỗi ở âm vị cuối từ (/ɡ/ nghe như /k/…) cũng được gọi đúng tên này; lỗi ở đầu từ vẫn giữ tên cũ (/b/ → /p/).
- Thay đổi hành vi: trước đây leave → "leaf" được báo là "V → F"; nay báo là "Âm cuối hữu thanh → vô thanh" vì đúng bản chất lỗi hơn. V → F ở đầu từ (very → "fery") không đổi.
- **Giới hạn nói thẳng:** bộ chấm trình duyệt chỉ thấy chữ, nên chỉ bắt được lỗi khi máy nghe ra hẳn một từ khác (bag → back). Nếu bạn đọc /g/ chưa đủ rung nhưng máy vẫn đoán đúng "bag" thì máy không biết. Tài liệu này chưa có nghiên cứu riêng về cặp hữu thanh – vô thanh cuối từ của người Việt (xem RESEARCH.md mục 11).

**📚 Mở rộng nội dung (v3.15)**
- Mọi thế giới (trừ Boss) giờ có **30 từ và 15 câu** (trước là 24 từ, 10 câu), mỗi thế giới thêm 4 mục ở màn nhận biết (ví dụ dice/die, sleep/slip, thing/sing, water, "The SUN is HOT"). Từ và cặp từ mới đều được `npm run build:data` kiểm bằng CMUdict như cũ.
- Bài kiểm tra đầu vào giờ 24 câu (2 × 12 nhóm); bài đọc thí điểm giữ 10 câu cũ để so sánh trước/sau được.

**🔧 Rà soát lần 2 (v3.14.2)**
- **Số đọc đúng không còn bị chấm sai**: nhận dạng giọng của Chrome hay trả chữ số ("three" → "3", "thirty minutes" →
  "30 minutes", "sixth" → "6th"), trước đây bị bỏ khi so sánh nên đọc đúng "three" ở thế giới Âm TH vẫn bị 0 điểm. Giờ
  chữ số được đổi ra chữ trước khi chấm (cả bài thí điểm và bong bóng 🚑).
- **Mất mạng khi chấm giọng**: nhận dạng của trình duyệt gửi giọng lên máy chủ, nên khi ngoại tuyến trước đây app cứ báo
  "Không nghe rõ". Giờ app nói rõ lý do, mở phần ghi âm để so với mẫu và cho tự đánh giá; không tìm thấy micro cũng được báo riêng.
- **File sao lưu hỏng không làm treo app**: nhập một bản sao lưu sửa tay (ví dụ `srs: {"x": null}`) trước đây làm app lỗi
  ngay khi mở, và lỗi mãi vì bản hỏng đã được lưu. Giờ mọi trường lồng nhau được kiểm kiểu và bỏ mục hỏng.

**🔧 Rà soát toàn dự án (v3.14.1)**
- Giao diện tiếng Anh không còn sót vài chữ tiếng Việt không dấu ("🔊 Nghe", "Tham gia", tốc độ giọng "nhanh", "Sau" ở trang giáo viên); có test chặn tái diễn.
- Chẩn đoán: bỏ "e" câm (bike → "bik", home → "hom") được gọi đúng là nguyên âm ngắn thay nguyên âm đôi/dài, không còn báo nhầm "bỏ âm cuối k"; luật /ɜː/ "or" chỉ áp dụng cho "wor" (work), vì "or" thường đọc /ɔː/.
- Thử thách lên bậc không thể làm liền hai lần; độ khó thích ứng dời mỗi câu đúng một bậc theo đúng chiều; phím số chọn từ ở màn nhấn câu.
- Trang hướng dẫn cập nhật số câu kiểm tra đầu vào (22).

**🌊 Thế giới "Nguyên âm đôi & /ɜː/" (v3.14)**
- Thế giới thứ 11, sau Nhấn câu & nhịp điệu. 24 cặp tối thiểu giữa nguyên âm đôi (/eɪ aɪ oʊ aʊ ɔɪ/) và nguyên âm đơn gần giống (wait/wet, bite/bit, coat/cot, found/fund) cùng /ɜː/ (bird/bud, shirt/short, work/walk), 24 từ, 10 câu, boss 🌪️ Lốc Xoáy Nguyên Âm, 2 thẻ tai nạn (coat → cot, wait → wet).
- Dùng lại các màn nghe phân biệt, nói cho máy phân biệt, đọc từ, đọc câu. Máy gọi tên hai lỗi mới: **Nguyên âm đôi → đơn** (wait → "wet") và **/ɜː/ → nguyên âm khác** (bird → "bud"), thuộc họ lỗi riêng nên "Luyện đúng lỗi của tôi" ra bài của đúng thế giới này.
- Nhân tiện sửa chẩn đoán: "e" câm (bite → "bit") và "w/y" sau nguyên âm (now → "no") không còn bị gọi nhầm là "bỏ âm cuối".
- **Nói thẳng:** tài liệu này chưa có nghiên cứu thực nghiệm riêng về nhóm này (mô tả âm vị chuẩn và quan sát giảng dạy). Theo Lingua Franca Core, độ dài nguyên âm là cốt lõi nhưng chất lượng nguyên âm được phép biến thể, nên hồ sơ quốc tế xếp ưu tiên thấp (0,5; người Việt 0,65, là ước lượng). Chẩn đoán dựa vào chữ máy ghi nên chỉ nhận ra một phần các cặp (19/24 cặp theo chiều từ đích → chữ máy nghe), phần còn lại vẫn chấm điểm nhưng không gọi tên lỗi.
- Chưa có sơ đồ khẩu hình cho các âm này.

**🥁 Thế giới "Nhấn câu & nhịp điệu" (v3.13)**
- Thế giới thứ 10, nằm sau Trọng âm từ. Tiếng Việt đọc theo nhịp âm tiết nên người Việt hay đọc đều từng tiếng; tiếng Anh **nhấn các từ mang nghĩa** (danh từ, động từ chính, tính từ, trạng từ, phủ định) và **đọc lướt từ chức năng** (the, a, to, of, can, was, he…).
- Màn 1 **👆 Chạm từ được nhấn** (loại câu mới `sstress`): nghe câu rồi chạm các từ được nhấn; chấm theo quy tắc, trừ điểm cho từ nhấn nhầm hoặc bỏ sót, Mo nhắc đúng từ sai. Màn 2 đọc 24 **từ ghép nhấn âm đầu** (BLACKboard khác black BOARD), màn 3 đọc 10 câu; Boss mới ⏱️ Máy Gõ Nhịp; 1 thẻ tai nạn (can / can't).
- **Giới hạn nói thẳng:** nhận dạng giọng của trình duyệt chỉ trả ra chữ nên **bộ chấm trình duyệt không chấm được nhịp giọng đọc**; màn 1 kiểm quy tắc, không phải kiểm giọng. Khi câu được chấm bằng **Azure**, máy có chấm ngữ điệu: điểm Ngữ điệu, lỗi "Đọc đều đều" (lên xuống giọng quá ít) và "Ngắt hơi sai chỗ" (ngừng giữa một cụm nghĩa, kiểu đọc rời từng từ; từ v3.14.3). Từ v3.15.1 lỗi ngắt hơi có lời nhắc riêng của Mo (đọc liền một hơi cả cụm), trước đó Mo dùng nhầm lời nhắc về nhấn từ; "Luyện đúng lỗi" vẫn đưa về thế giới này. Azure vẫn không cho biết từ nào được nhấn, nên chưa chấm được đúng/sai từng từ nhấn khi đọc. Hồ sơ quốc tế xếp nhóm này ưu tiên thấp vì Lingua Franca Core (Jenkins 2000) xem nhịp stress-timed và dạng yếu của từ chức năng là không cốt lõi; nó giúp NGHE hiểu người bản xứ. Với người Việt chưa có nghiên cứu riêng trong tài liệu này (xem RESEARCH.md).
- Câu "nhấn câu" viết ở `tools/lists.mjs` với từ nhấn viết HOA; `npm run build:data` **từ chối** câu mơ hồ (từ HOA là từ chức năng, hoặc từ thường không phải từ chức năng, xem `tools/function-words.mjs`). Bài kiểm tra đầu vào giờ 20 câu (2 × 10 nhóm); bài đọc thí điểm giữ 10 câu cũ.

**🧗 Bậc thạo và thử thách lên bậc (v3.12)**
- Mỗi nhóm âm có **Bậc thạo 0–3** ("Thạo Bậc 2/3" trên bản đồ và đầu thế giới). Các màn luôn ra câu ở bậc bạn *đang luyện* (= bậc thạo + 1); người chơi cũ chưa có bậc thạo thì giữ nguyên bậc suy từ điểm kỹ năng như trước.
- Khi điểm kỹ năng của nhóm từ 70, thế giới hiện **🚀 Thử thách lên Bậc N**: 6 câu đúng bậc N (nghe/nói cặp, đọc từ, đọc câu), trung bình từ 80 là lên bậc, mở câu khó hơn cho cả các màn, bài luyện lỗi và Luyện 5 phút. Trượt thì không mất gì và không đổi điểm kỹ năng; XP chỉ tính lần đạt đầu tiên của mỗi bậc. Vừa lên bậc thì phải luyện ít nhất 2 lượt ở bậc mới mới được thử thách tiếp (không lên liền hai bậc). Huy hiệu mới 🧗 *Leo bậc* và 🏆 *Cao thủ*.
- **Độ khó thích ứng ngay trong màn**: 2 câu đúng liên tiếp (từ 85 điểm) thì mỗi câu còn lại khó lên một bậc, 2 câu kém liên tiếp (dưới 55) thì mỗi câu dễ xuống một bậc, Mo báo bằng một dòng nhỏ. Luôn trong bậc 1–3 và chỉ lệch ±1 so với bậc đang luyện; không có câu thay thế phù hợp thì giữ nguyên.
- Hoàn toàn offline; logic ở `src/engine/levels.js` (thuần, có test).

**🩺 Luyện đúng lỗi của tôi thông minh hơn (v3.11)**
- Bài luyện giờ nhắm đúng lỗi **GẦN NHẤT** bạn mắc phải, không chỉ lỗi nhiều lần nhất từ trước đến giờ - vừa mắc một lỗi mới hôm nay là bài luyện kế tiếp đổi mục tiêu ngay, không cần đợi nó thành lỗi lớn nhất trong lịch sử.
- Mục "đọc từ" trong bài luyện giờ cũng ưu tiên đúng âm bị lỗi (trước đây chỉ mục "nói cặp từ" làm vậy).
- Vẹt Mo nhắc đích danh từ bạn vừa đọc sai (ví dụ "“think”: thè nhẹ đầu lưỡi ra giữa hai răng nhé."), kèm "(hôm nay đã N lần)" nếu lặp lại trong ngày - chỉ trong bài luyện này, mọi chỗ khác Mo vẫn nói như cũ.
- Hoàn toàn offline, không thêm máy chủ hay phụ thuộc mạng nào.
- **v3.11.1** (sửa theo rà soát): lỗi chấm bằng Azure và đọc câu được ghi đúng thời điểm (trước đó bị ghi mốc 1970); âm cuối và đuôi -s/-ed lấy đúng âm của từ bạn vừa đọc sai (/k/, /d/, /z/…) thay vì đoán /t/ - không biết chắc thì luyện cả nhóm, không đoán; lỗi bỏ sót từ không còn bị xếp nhầm vào âm cuối; mỗi bài luyện có 4/8 câu đọc từ (1 nhóm lỗi: 5/8); thẻ gợi ý nói rõ tổng lỗi của nhóm và lỗi gần nhất; bản sao lưu có dữ liệu lỗi hỏng không làm treo app; sửa luôn một lỗi cũ làm câu đọc có lỗi TH bị kẹt ở "Đang nghe...".

**🗺️ Hồ sơ theo tiếng mẹ đẻ cho nhiều nước (v3.9)**
- Có 5 hồ sơ: 🇻🇳 Người Việt · 🌍 Quốc tế · 🇯🇵🇰🇷 Nhật/Hàn · 🇨🇳 Trung Quốc · 🇪🇸🇧🇷 Tây Ban Nha/Bồ Đào Nha. App tự chọn theo ngôn ngữ của máy (ja/ko, zh, es/pt), đổi được trong Cài đặt.
- Mỗi hồ sơ có thứ tự ưu tiên riêng, dựa theo Swan & Smith (2001) *Learner English* và Lingua Franca Core:
  - Nhật/Hàn: L–R, cụm phụ âm, V/F đứng đầu;
  - Trung Quốc: âm cuối, đuôi -s/-ed đứng đầu;
  - Tây Ban Nha/Bồ Đào Nha: nguyên âm dài – ngắn, "Espain", b/v đứng đầu.
- Phần "Vì sao cần luyện" nêu lỗi điển hình của từng tiếng mẹ đẻ. Cấp độ hiển thị được tính theo thứ hạng ưu tiên. TH luôn thấp nhất ở mọi hồ sơ quốc tế.

**🎯 Nói cho máy phân biệt · 📈 Tuần này · 🩺 Luyện đúng lỗi của tôi (v3.8)**
- **🎯 Nói cho máy phân biệt** (loại câu mới `pairsay`): người học đọc liền hai từ của một cặp ("ship … sheep"), máy phải nghe ra đúng từng từ. Nếu nghe A thành B, nửa đó 0 điểm, máy gọi tên lỗi, có khẩu hình và bong bóng 🚑. Mỗi màn "Đọc từ" có 2 câu loại này, Luyện 5 phút có 1 câu. Huy hiệu mới 🎯 *Miệng phân minh*.
- **📈 Tuần này của bạn**: số ngày và phút luyện, số câu, tỉ lệ đúng, nhóm tiến bộ nhất, tai nạn và huy hiệu mới, có so sánh ▲/▼ với tuần trước. Mo nhận xét theo tính cách, kèm ảnh chia sẻ. Thẻ hiện trên bản đồ từ thứ Hai đến thứ Tư, và xem được bất cứ lúc nào trong Hồ sơ.
- **🩺 Luyện đúng lỗi của tôi**: lấy 2 lỗi máy ghi nhiều nhất và ghép 8 câu (nghe, nói cặp, đọc từ) từ đúng thế giới đó, ưu tiên các cặp chứa đúng âm bị lỗi. App gợi ý trên bản đồ khi một lỗi đã gặp từ 3 lần.

**🦷 Thế giới V – W – B – P – F (v3.7)**
- Thế giới thứ 9, nằm trước TH. Gồm 27 cặp từ (very/berry, vest/west, fan/pan, pig/big, coffee/copy…), 24 từ, 10 câu, 4 câu "Tai nạn phát âm" mới (very → berry 🫐, vote → boat ⛵, coffee → copy 📠, bear → pear 🍐), 1 câu líu lưỡi và boss 🐝 **Ong Vò Ve**.
- Máy nhận ra thêm các lỗi W → V, V → F, F → P, P → F, P → B, B → P, kèm hình khẩu hình so sánh. Bước so "khung phụ âm" mới giúp bắt lỗi cả khi máy ghi chính tả khác (vote → "boat", coffee → "copy").
- Mức ưu tiên: hồ sơ quốc tế 75% (lỗi rất phổ biến ở người nói tiếng Tây Ban Nha, Đức, Hindi, Nhật, Hàn, Ả Rập); hồ sơ người Việt 55% (thiếu /p/ đầu từ, very → "berry"; chủ yếu là quan sát giảng dạy).
- Bài kiểm tra đầu vào giờ có 18 câu (2 câu × 9 nhóm), khoảng 5 phút. Bài đọc thí điểm vẫn giữ 10 câu cũ để so sánh trước/sau được.

**🌐 Đa ngôn ngữ, cho mọi quốc gia (v3.6)**
- **Giao diện Tiếng Việt / English / Español / Português / Bahasa Indonesia** (v3.20). App tự chọn theo ngôn ngữ của máy, đổi được ở Cài đặt hoặc ngay bước 1 của hướng dẫn. Có hơn 700 câu đã dịch, kể cả câu đùa của Mo và lời thoại boss (bản tiếng Anh viết lại cho hợp kiểu đùa tiếng Anh).
- **Giới hạn của bản Tây Ban Nha, Bồ Đào Nha (Brazil) và Indonesia:** đây là **bản dịch máy từ bản tiếng Anh, chưa được người bản ngữ duyệt**; có thể có câu chưa tự nhiên. Nội dung luyện và phần giải thích vẫn chủ yếu nhắm lỗi của người Việt (hồ sơ quốc tế/Tây Ban Nha–Bồ Đào Nha chỉ đổi thứ tự ưu tiên và lời giải thích). Máy dùng `in`/`id` → Indonesia; ngôn ngữ khác ngoài danh sách → English. Chỉ nạp từ điển của ngôn ngữ đang dùng (mỗi file ~140 KB).
- **Hồ sơ theo tiếng mẹ đẻ**, chọn trong Cài đặt:
  - 🇻🇳 **Người Việt**: thứ tự ưu tiên và bằng chứng từ nghiên cứu về người học Việt Nam (như trước).
  - 🌍 **Người học quốc tế**: xếp theo *Lingua Franca Core* (Jenkins 2000) và tải chức năng (Munro & Derwing 2006). Phụ âm cuối, cụm phụ âm, nguyên âm dài – ngắn, L–R và trọng âm được ưu tiên; TH xuống thấp nhất vì hiếm khi làm người nghe quốc tế hiểu sai. Phần "Vì sao cần luyện" nêu lỗi điển hình của người nói tiếng Trung, Nhật, Hàn, Tây Ban Nha, Ả Rập…
- Ở tiếng Anh, câu luyện không hiện nghĩa tiếng Việt. Câu "Tai nạn phát âm" hiện nghĩa bằng tiếng Anh, kèm emoji.
- **Thêm ngôn ngữ mới:** tạo `src/i18n/<mã>.js` (khóa là câu tiếng Việt trong code), thêm vào `LANGS` trong `src/i18n/index.js`, rồi chạy `node tools/i18n-keys.mjs <mã>` để biết còn thiếu câu nào. Unit test `tests/unit/i18n.test.js` kiểm tra không thiếu câu nào, các chỗ `{n}` và thẻ HTML được giữ nguyên.
- Trang hướng dẫn có hai bản: `guide.html` (tiếng Việt) và `guide-en.html` (tiếng Anh), trỏ sang nhau.
- **Công cụ thí điểm cho giáo viên** (v3.10) đã có cả tiếng Anh: thẻ "Tham gia thí điểm", bài đọc 10 câu và trang tổng hợp `pilot.html`. Tên file xuất theo ngôn ngữ (`pq-report-…json` / `pq-reading-…zip`). Cột CSV giữ nguyên tên không dấu để phân tích ổn định.

**Dễ dùng cho mọi người**
- Giao diện **sáng/tối** (theo máy hoặc tự chọn), **chữ lớn**, tôn trọng "giảm chuyển động" của hệ thống.
- **Bàn phím**: 1/2/3 chọn · R nghe lại · Space micro · Enter tiếp tục. Hỗ trợ trình đọc màn hình (`aria-live`, nhãn nút, chuyển tiêu điểm).
- **Hướng dẫn lần đầu** 3 bước cùng Vẹt Mo. **Nút Cài app**, và báo **"Có bản mới"** (cập nhật khi người chơi bấm, không đổi giữa lúc đang làm bài).
- Lighthouse (giả lập điện thoại): Accessibility / Best Practices / SEO đều **100** cho `index.html`, `guide.html`, `pilot.html`, cả nền sáng và tối.

## Hướng dẫn và thí điểm
- **[guide.html](guide.html)**: hướng dẫn cho học sinh, giáo viên, cách chạy thí điểm, quyền riêng tư.
- **Trong app** (⚙️ Cài đặt → 🧪 Tham gia thí điểm): học sinh nhập **mã** (không phải tên) và đồng ý; app ghi nhật ký luyện theo ngày.
  - **Xuất báo cáo thí điểm**: file JSON ẩn danh, không tên, không âm thanh.
  - **Thu bài đọc 10 câu** (đồng ý riêng): file `.zip` gồm bản ghi và điểm máy.
- **[pilot.html](pilot.html)** cho giáo viên (chạy hoàn toàn trên máy, không gửi dữ liệu đi): kéo thả các file vào để xem
  - giữ chân ngày 1/7/28, phút luyện mỗi ngày;
  - điểm trước → sau theo nhóm lỗi, mức tăng ở 2 nhóm yếu nhất, so với mục tiêu;
  - lỗi phổ biến.

  Giáo viên cũng nghe và chấm độ dễ hiểu 1–9 từng câu, rồi xem máy chấm khớp người nghe tới đâu: tỉ lệ báo nhầm / bỏ sót ở từng ngưỡng, kèm ngưỡng đề xuất. Xuất được CSV.

## Cấp độ (thứ tự theo mức ảnh hưởng + bằng chứng)
| Cấp | Thế giới | Thử thách 1 |
|---|---|---|
| 1 | Âm cuối bị nuốt · Đuôi -s/-ed | Nghe phân biệt · Phân loại đuôi /t d ɪd/, /s z ɪz/ |
| 2 | Cụm phụ âm · L–R–N · Âm cuối hữu thanh – vô thanh | Nghe phân biệt |
| 3 | S–SH–Z–J · Nguyên âm dài/ngắn · V–W–B–P–F | Nghe phân biệt |
| 4 | Âm TH · Trọng âm từ · Nhấn câu & nhịp điệu · Nguyên âm đôi & /ɜː/ | Nghe phân biệt · Tìm âm tiết nhấn · Chạm từ được nhấn |
| 5 | Đấu trường Boss | Tổng hợp |

Mỗi thế giới có 3 thử thách (nhận biết → đọc từ → đọc câu), chấm 0–3 sao. Có XP, cấp bậc và chuỗi ngày luyện, lưu trong localStorage.

## Chấm từng âm bằng Azure Pronunciation Assessment
Có ba bộ chấm:
- **Trình duyệt** (mặc định, Chrome/Edge): máy so từ nó nghe được với từ đích rồi suy ra loại lỗi. Bắt tốt lỗi làm đổi từ (seat → see), bỏ sót lỗi tinh tế.
- **Trên máy** (tùy chọn, tải một lần ~242 MB): chấm từng âm vị ngay trong trình duyệt, không cần máy chủ hay key. Xem mục [Chấm từng âm ngay trên máy](#chấm-từng-âm-ngay-trên-máy).
- **Azure** (chạy được trên mọi trình duyệt có micro): chấm **từng âm vị** (IPA), cho biết âm bạn thực sự phát ra (ví dụ /θ/ → /t/), âm cuối bị nuốt, từ bị bỏ sót.
  Với câu, Azure chấm thêm Trôi chảy / Đầy đủ / Ngữ điệu, báo lỗi "Đọc đều đều" và "Ngắt hơi sai chỗ". Hồ sơ có thêm mục "Âm vị yếu nhất".

### Cách 1 – Token server (khuyên dùng, key không lộ ra trình duyệt)
1. Tạo tài nguyên **Speech** trên portal.azure.com, rồi lấy **KEY 1** và **Region** ở mục *Keys and Endpoint*.
2. Chạy (cần Node ≥ 18, không cần `npm install`):
   ```bash
   AZURE_SPEECH_KEY=<key> AZURE_SPEECH_REGION=southeastasia node server.js
   ```
   PowerShell: `$env:AZURE_SPEECH_KEY="<key>"; $env:AZURE_SPEECH_REGION="southeastasia"; node server.js`
3. Mở http://localhost:8000. Game tự nhận token server và bật Azure.

Server chỉ phát các file của game và `/api/speech-token`. Token sống 10 phút, mỗi IP được xin tối đa 30 lần/phút.
Đặt `HOST=0.0.0.0` nếu muốn máy khác trong mạng LAN truy cập.

### Cách 2 – Nhập key trực tiếp (chỉ trên máy cá nhân)
Vào **⚙️ Cài đặt**, chọn "Nhập key trực tiếp", điền key + region. Key được lưu trong trình duyệt, nên **không dùng cách này khi đưa game lên mạng**.

Azure Speech SDK (v1.53.0) được tải từ jsDelivr khi cần. Nếu Azure lỗi, game cho phép quay lại chấm bằng trình duyệt.

### Chấm kết hợp và kiểm soát chi phí
Khi đã bật Azure, game **không** dùng Azure cho mọi lần đọc. Azure chỉ được dùng cho:
- bài kiểm tra đầu vào và trận Boss;
- nhóm lỗi còn yếu (dưới 60 điểm);
- khi bạn bấm **🔬 Chấm kỹ**;
- trình duyệt không có nhận dạng giọng nói (iPhone Safari).

Còn lại game dùng nhận dạng miễn phí của trình duyệt.

Có hai lớp giới hạn:
- **Lượt chấm Azure mỗi ngày** (mặc định 40, chỉnh trong Cài đặt): hết lượt thì game tự lùi về chấm bằng trình duyệt, hoặc tự đánh giá.
- **Phía server**: `TOKEN_DAILY_LIMIT` (mặc định 100 token mỗi IP mỗi ngày).

## Chấm từng âm ngay trên máy
Bật trong **⚙️ Cài đặt → 🧠 Chấm từng âm ngay trên máy (thử nghiệm)** → **Tải mô hình**. Sau khi tải xong, mỗi lần đọc
được chấm ngay trong trình duyệt: không cần máy chủ, không cần key Azure, không giới hạn lượt, giọng không rời khỏi máy, chạy được khi mất mạng.

**Cách chấm.** Mô hình nhận dạng âm vị chuyển giọng đọc thành xác suất của từng âm IPA theo từng khung 20 ms. Game biết câu
đích nên tính, cho mỗi âm: chuỗi đúng khớp với giọng đọc tốt hơn bao nhiêu so với khi thay âm đó bằng âm khác hoặc bỏ hẳn
(cách tính "độ tốt phát âm" kiểu GOP trên CTC). Nếu một chuỗi sai khớp tốt hơn rõ rệt, âm đó bị đánh dấu sai và game biết âm
bạn đã đọc thành gì (/θ/ → /s/, bỏ âm cuối /n/…). Kết quả được đưa qua cùng bộ diễn giải của Azure, nên lời khuyên, lời
Mo, "Sổ lỗi" và "Âm vị yếu nhất" dùng chung. Có cho phép đọc nhẹ chuẩn (to → /tə/, nguyên âm không nhấn thành /ə/) để không bắt lỗi oan.

**Mô hình.** wav2vec2 "lv-60 espeak cv-ft" (Xu và cộng sự 2021, nhận dạng âm vị đa ngôn ngữ), bản ONNX lượng tử hóa 4 bit
của onnx-community, giấy phép Apache-2.0, ~242 MB, tải từ huggingface.co (phiên bản cố định) và lưu trong bộ nhớ đệm của
trình duyệt; cập nhật game không bắt tải lại. Thư viện chạy: onnxruntime-web 1.22.0 (MIT, kèm trong `vendor/ort/`, chỉ
WebAssembly). Xóa mô hình bằng nút trong Cài đặt.

**Độ chính xác (đo thật, nói thẳng):**
| Bộ dữ liệu | Kết quả |
|---|---|
| SpeechOcean762 tập test (1800 câu, ~33 nghìn âm, người học Trung Quốc, có điểm của người chấm) | Báo nhầm **4,5%** số âm người chấm cho là đúng; bắt được **50%** số âm người chấm cho 0 điểm (678 âm); tương quan với điểm người chấm r ≈ 0,40 |
| Giọng bản ngữ (LibriSpeech, 736 từ) | Báo lỗi 0,51% số âm, 1,9% số từ |

Từ có lỗi thuộc cặp âm hay nhầm (/θ/ → /s/, /l/ → /r/, /v/ → /b/…) hoặc nuốt phụ âm cuối được tối đa 70 điểm (chưa đạt, được đọc lại);
lỗi khác chỉ hiện gợi ý. Từ mất từ 75% số âm trở lên tính là bỏ sót. Đo bằng **giọng tổng hợp** (một giọng Mỹ, không phải người học):
đọc đúng 228 từ thì 7 từ bị dưới mức đạt (3%); đọc từ kia của cặp luyện (ship thay cho sheep…) 112 lần thì 39 lần bị dưới mức đạt (35%).
Nghĩa là máy vẫn **bỏ lọt khoảng hai phần ba** số lần nhầm trong các cặp từ này, nhất là nguyên âm.

Bắt tốt nhất các lỗi phụ âm: /ð/ → /z/, /θ/ → /s/, âm cuối hữu thanh ↔ vô thanh, bỏ âm cuối, /l/ → /r/. **Yếu với nguyên âm**
(ngưỡng nguyên âm được đặt chặt để không bắt lỗi oan, nên bỏ sót nhiều). Ngưỡng được hiệu chỉnh trên người học **Trung Quốc**
(SpeechOcean762 tập train, 1% báo nhầm cho mỗi âm), **chưa** kiểm trên người Việt. Azure vẫn chính xác hơn và có thêm điểm
trôi chảy/ngữ điệu; khi đã bật Azure, các lượt Azure (bài kiểm tra, Boss, nhóm yếu, Chấm kỹ) vẫn dùng Azure, còn lại dùng bộ chấm trên máy.

**Giới hạn:**
- Tải lần đầu ~242 MB (nên dùng Wi-Fi), cần trình duyệt có đủ bộ nhớ đệm; máy yếu/điện thoại chấm chậm hơn.
- Chấm nhanh nhất khi trang được "cô lập" (cross-origin isolated) để chạy nhiều luồng: service worker tự thêm header
  COOP/COEP nên trên GitHub Pages vẫn chạy nhiều luồng từ lần mở thứ hai. Trong Chromium đo được ~1,2 s cho 3,4 s giọng đọc
  (4 luồng), ~4,5 s nếu chỉ 1 luồng.
- Câu có từ không nằm trong từ điển phát âm của game (tên riêng…) thì không chấm trên máy mà lùi về trình duyệt.
- Chưa chấm trọng âm hay ngữ điệu.

Dữ liệu dùng để hiệu chỉnh và đo (chỉ dùng khi phát triển, không kèm trong game): SpeechOcean762 (CC BY 4.0, Zhang và cộng sự 2021),
LibriSpeech (CC BY 4.0, Panayotov và cộng sự 2015).

## Thêm nội dung
Nội dung được soạn trong `tools/lists.mjs`: từ, nghĩa, câu, bậc khó 1–3. Mô tả mỗi thế giới nằm trong `tools/meta.json`. Sau khi sửa, chạy:
```bash
npm run build:data
```
Script sẽ sinh `src/data/worlds.js`, lấy **IPA, đáp án đuôi -s/-ed và vị trí trọng âm từ CMUdict**, và dừng lại nếu có vấn đề: từ không có trong từ điển, cặp từ đọc giống nhau, số âm tiết không khớp, mục trùng.
Khi CMUdict chọn sai cách đọc (từ đồng hình khác âm như *live*, *lead*), thêm vào `PRON_OVERRIDES` kèm lý do.
`npm test` sẽ báo nếu quên chạy build.

Khi thêm hoặc đổi tên file trong `src/` hay `icons/`, cập nhật `PRECACHE` và tăng `VERSION` trong `sw.js`. Có test báo nếu quên.

## Cấu trúc
```
index.html, style.css, manifest.webmanifest, sw.js, icons/
src/main.js              khởi động, điều hướng, đăng ký service worker
src/data/worlds.js       nội dung 13 thế giới (12 nhóm lỗi + Boss) (SINH TỰ ĐỘNG từ tools/, đừng sửa tay)
src/engine/              logic thuần (test được bằng Node)
  analyze.js             suy loại lỗi từ chữ máy nghe được
  scoring.js             chấm điểm từ/câu
  azure-interpret.js     diễn giải kết quả Azure theo âm vị
  phone-score.js         chấm từng âm trên máy: GOP trên CTC, ngưỡng theo âm, đổi sang dạng kết quả Azure
  game.js                trạng thái, lộ trình, mở khóa, tạo câu hỏi
  storage.js             IndexedDB + bản sao localStorage, migrate, sao lưu
  srs.js                 ôn tập ngắt quãng (Leitner 5 hộp)
  fix.js                 cách tự kiểm cho từng lỗi, từ đã nhớ
  feedback.js            💬 soạn góp ý để người dùng tự gửi
  inapp.js               nhận ra trình duyệt nhúng (Facebook, Zalo…)
  usage.js               🛠️ Sửa câu sai (lỗi dùng từ, ngữ pháp)
  topics.js              câu dùng ngay theo mục đích học
  habit.js               tổng ngày luyện, ngày nghỉ, lúc mời ghi giọng
  err-phone.js           từ lỗi suy ra âm đúng / âm đang đọc
  voices.js              chọn giọng vùng, tốc độ (nghe nhiều giọng)
  events.js              một cửa cho mọi hành động: thống kê, kỷ lục, thời gian, nhiệm vụ, huy hiệu
  quests.js, achievements.js   nhiệm vụ hằng ngày, 31 huy hiệu
  modes.js               luật Tốc độ, Sinh tồn, Boss
  scorer.js              chọn bộ chấm (trình duyệt / Azure / tự đánh giá), hạn mức
  pilot.js, cohort.js    nhật ký/báo cáo thí điểm, tổng hợp nhóm và độ khớp máy–người nghe
  zip.js                 ghi/đọc ZIP (store + CRC32) cho bài đọc thí điểm
  levels.js              bậc thạo, thử thách lên bậc, độ khó thích ứng trong màn
  shop.js                🪙 xu, danh mục cửa hàng, mua/đeo, khiên Boss, quà chào mừng
  league.js              🏆 giải đấu tuần: đối thủ ảo, xếp hạng, lên/xuống giải, thưởng xu
  path.js                🧗 Đường chinh phục: thứ tự chương, câu của từng level, sao, rương, nhảy cóc
  session.js             phiên "Luyện 5 phút", câu chơi thử, líu lưỡi theo tuần ISO, luyện đúng lỗi của tôi
  report.js              báo cáo tuần (📈 Tuần này)
  ics.js                 tạo tệp lịch nhắc luyện (.ics lặp hằng ngày)
src/data/arpa.js         phát âm ARPAbet của mọi từ trong nội dung (SINH TỰ ĐỘNG từ CMUdict)
src/data/humor.js        câu thoại Vẹt Mo (Hiền / Cà khịa) theo điểm và theo họ lỗi
src/data/profiles.js     hồ sơ tiếng mẹ đẻ (vi / quốc tế): mức ưu tiên, cấp độ, bằng chứng
src/i18n/                index.js (t, tx, chọn ngôn ngữ), en.js (tiếng Anh), es.js / pt.js / id.js (dịch máy)
src/ui/                  giao diện: màn hình, trình chơi, âm thanh, client Azure,
                         recorder.js (ghi âm), mouth.js (sơ đồ khẩu hình), charts.js (thẻ tiến bộ),
                         modes.js (Tốc độ/Sinh tồn/Boss), rewards.js (thông báo thưởng), fx.js (âm thanh, rung, Vẹt Mo),
                         share.js (thẻ chia sẻ), onboarding.js, install.js (cài app, bản mới), pilot-ui.js
src/ui/shop.js           màn cửa hàng
src/ui/league.js         thẻ giải đấu, bảng xếp hạng tuần, thẻ tổng kết
src/ui/path.js           thẻ Đường chinh phục, màn đường đi, chơi level, màn kết quả
src/ui/local-model.js    tải/lưu mô hình, chạy onnxruntime-web, ghi âm → chấm trên máy
vendor/ort/              onnxruntime-web 1.22.0 (MIT)
src/pilot/app.js         bảng tổng hợp thí điểm (pilot.html)
guide.html, pilot.html   trang hướng dẫn, trang tổng hợp cho giáo viên
tools/                   soạn nội dung + sinh dữ liệu từ CMUdict (chỉ dùng khi phát triển)
server.js                phục vụ game + /api/speech-token
tests/unit, tests/e2e    kiểm thử
```

## Kiểm thử
```bash
npm install            # lần đầu
npm test               # unit test (Node)
npx playwright install chromium   # lần đầu
npm run test:e2e       # E2E: micro/Azure giả lập, ôn tập (tua đồng hồ), ghi âm, khẩu hình, tiến bộ,
                       #      nhiệm vụ, Tốc độ/Sinh tồn/Boss, chấm kết hợp, chia sẻ, offline, sao lưu,
                       #      giao diện sáng/tối, bàn phím, hướng dẫn lần đầu, cài app/bản mới, thí điểm → pilot.html,
                       #      Luyện 5 phút, tai nạn phát âm, Mo hai tính cách, boss thoại, líu lưỡi, .ics, chơi thử,
                       #      giao diện tiếng Anh + hồ sơ quốc tế (không sót chữ tiếng Việt)
```
GitHub Actions chạy cả hai mỗi lần push (`.github/workflows/ci.yml`).

## Triển khai
- **Game (tĩnh)**: `.github/workflows/pages.yml` đưa game lên GitHub Pages khi push vào `main`. Bật một lần ở Settings → Pages → Source: **GitHub Actions** (việc này cần quyền quản trị repo, workflow không tự bật được). Chưa bật thì bước deploy chỉ ghi cảnh báo và bỏ qua, không làm đỏ CI; bật xong, lần push sau (hoặc Actions → Deploy Pages → Run workflow) sẽ đưa game lên.
- **Token server cho Azure** (GitHub Pages không chạy được server): chạy `server.js` ở dịch vụ có Node, ví dụ Render, Railway hoặc Azure App Service. Đặt các biến:
  - `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`
  - `HOST=0.0.0.0`
  - `ALLOWED_ORIGIN=https://<tài-khoản>.github.io`
  - (tùy chọn) `TOKEN_DAILY_LIMIT=100`

  Trong game, vào ⚙️ Cài đặt và đặt URL token server thành `https://<server-của-bạn>/api/speech-token`.
- **Google Play (Android)**: `android/` là vỏ Trusted Web Activity (Bubblewrap) mở trang GitHub Pages; workflow
  `.github/workflows/android.yml` build `app-release.aab` đã ký (secret `PQ_UPLOAD_KEY`). Sửa game web thì app tự
  cập nhật, không phải nộp lại. Ảnh và chữ cho trang Play: `store/`. Chính sách quyền riêng tư: `privacy.html`.
  Các bước đầy đủ: `docs/play-store.md`. Chưa chạy thử trên điện thoại thật.
