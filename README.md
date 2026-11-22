# Pronunciation Quest

Game luyện phát âm tiếng Anh cho người Việt: tập trung vào các âm hay phát sai.

## Chạy
Mở `index.html` bằng **Chrome hoặc Edge** (nhận dạng giọng nói cần các trình duyệt này; cho phép micro khi được hỏi).
Trình duyệt khác vẫn chơi được, nhưng phần đọc chuyển sang chế độ tự đánh giá.
Có thể phục vụ qua HTTP: `python3 -m http.server -d pronunciation-quest 8000`.

## Cấu trúc game
7 thế giới theo cấp độ: TH → R/L → SH/CH/S → V/W/Z/J → nguyên âm → âm cuối → Boss.
Mỗi thế giới có 3 thử thách (Nghe & phân biệt, Đọc từ, Đọc câu), chấm 0–3 sao.
Qua cả 3 thử thách (≥1 sao) thì mở thế giới kế tiếp. Có XP, cấp bậc, chuỗi ngày luyện (lưu trong localStorage).

## Thêm nội dung
Sửa `data.js`: mỗi thế giới có `pairs` (cặp từ tối thiểu), `words`, `sentences`.

## Giới hạn
Chấm điểm dựa vào việc nhận dạng giọng nói của trình duyệt (so khớp từ nghe được với từ đích),
không phân tích từng âm vị. Phù hợp để luyện và phát hiện lỗi rõ, chưa thay thế giáo viên.
