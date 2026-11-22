# Pronunciation Quest

Game luyện phát âm tiếng Anh cho người Việt, xây dựng **dựa trên nghiên cứu về lỗi thực tế** (xem [RESEARCH.md](RESEARCH.md)).

## Chạy
Mở `index.html` bằng **Chrome hoặc Edge** (cần hai trình duyệt này để nhận dạng giọng nói; cho phép micro khi được hỏi).
Trình duyệt khác vẫn chơi được: bài kiểm tra chỉ dùng câu nghe, phần đọc chuyển sang tự đánh giá.
Hoặc chạy qua HTTP: `python3 -m http.server -d pronunciation-quest 8000`.

## Cách hoạt động
1. **Kiểm tra đầu vào** (16 câu, ~4 phút): đo điểm của bạn ở 8 nhóm lỗi người Việt hay mắc.
2. **Hồ sơ phát âm**: điểm từng nhóm, và các lỗi máy phát hiện nhiều nhất (bỏ âm cuối, bỏ đuôi -ed, TH→T, SH→S, L→N, chèn nguyên âm…).
3. **Lộ trình cá nhân**: 3 thế giới ưu tiên = (100 − điểm) × mức ảnh hưởng tới độ dễ hiểu. Các thế giới này được mở khóa ngay.
4. **Luyện điểm yếu**: 8 câu trộn từ 2 nhóm yếu nhất.

## Cấp độ (thứ tự theo mức ảnh hưởng + bằng chứng)
| Cấp | Thế giới | Thử thách 1 |
|---|---|---|
| 1 | Âm cuối bị nuốt · Đuôi -s/-ed | Nghe phân biệt · Phân loại đuôi /t d ɪd/, /s z ɪz/ |
| 2 | Cụm phụ âm · L–R–N | Nghe phân biệt |
| 3 | S–SH–Z–J · Nguyên âm dài/ngắn | Nghe phân biệt |
| 4 | Âm TH · Trọng âm từ | Nghe phân biệt · Tìm âm tiết nhấn |
| 5 | Đấu trường Boss | Tổng hợp |

Mỗi thế giới có 3 thử thách (nhận biết → đọc từ → đọc câu), chấm 0–3 sao. Có XP, cấp bậc và chuỗi ngày luyện, lưu trong localStorage.

## Giới hạn
Chấm điểm dựa trên nhận dạng giọng nói của trình duyệt: máy so từ nó nghe được với từ đích rồi suy ra loại lỗi.
Cách này không phân tích âm vị trực tiếp, nên bắt tốt lỗi làm đổi từ (seat → see, think → sink) nhưng bỏ sót lỗi tinh tế.
Để chấm từng âm vị, cần tích hợp dịch vụ chuyên dụng (ví dụ Azure Pronunciation Assessment).

## Thêm nội dung
Sửa `data.js`. Trọng số ưu tiên nằm trong `PRIORITY`.
