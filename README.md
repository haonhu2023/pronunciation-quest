# Pronunciation Quest

Game luyện phát âm tiếng Anh cho người Việt, xây dựng **dựa trên nghiên cứu về lỗi thực tế** (xem [RESEARCH.md](RESEARCH.md)).

## Chạy
Mở `index.html` bằng **Chrome hoặc Edge** (cần hai trình duyệt này để nhận dạng giọng nói; cho phép micro khi được hỏi).
Trình duyệt khác vẫn chơi được: bài kiểm tra chỉ dùng câu nghe, phần đọc chuyển sang tự đánh giá.
Hoặc chạy `node pronunciation-quest/server.js` rồi mở http://localhost:8000 (cần thiết nếu dùng Azure, xem bên dưới).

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

## Chấm từng âm bằng Azure Pronunciation Assessment
Có hai bộ chấm:
- **Trình duyệt** (mặc định, Chrome/Edge): máy so từ nó nghe được với từ đích rồi suy ra loại lỗi. Bắt tốt lỗi làm đổi từ (seat → see), bỏ sót lỗi tinh tế.
- **Azure** (chạy được trên mọi trình duyệt có micro): chấm **từng âm vị** (IPA), cho biết âm bạn thực sự phát ra (ví dụ /θ/ → /t/), âm cuối bị nuốt, từ bị bỏ sót.
  Với câu, Azure chấm thêm Trôi chảy / Đầy đủ / Ngữ điệu. Hồ sơ có thêm mục "Âm vị yếu nhất".

### Cách 1 – Token server (khuyên dùng, key không lộ ra trình duyệt)
1. Tạo tài nguyên **Speech** trên portal.azure.com, rồi lấy **KEY 1** và **Region** ở mục *Keys and Endpoint*.
2. Chạy (cần Node ≥ 18, không cần `npm install`):
   ```bash
   AZURE_SPEECH_KEY=<key> AZURE_SPEECH_REGION=southeastasia node pronunciation-quest/server.js
   ```
   PowerShell: `$env:AZURE_SPEECH_KEY="<key>"; $env:AZURE_SPEECH_REGION="southeastasia"; node pronunciation-quest\server.js`
3. Mở http://localhost:8000. Game tự nhận token server và bật Azure.

Server chỉ phát các file của game và `/api/speech-token`. Token sống 10 phút, mỗi IP được xin tối đa 30 lần/phút.
Đặt `HOST=0.0.0.0` nếu muốn máy khác trong mạng LAN truy cập.

### Cách 2 – Nhập key trực tiếp (chỉ trên máy cá nhân)
Vào **⚙️ Cài đặt**, chọn "Nhập key trực tiếp", điền key + region. Key được lưu trong trình duyệt, nên **không dùng cách này khi đưa game lên mạng**.

Azure Speech SDK (v1.53.0) được tải từ jsDelivr khi cần. Nếu Azure lỗi, game cho phép quay lại chấm bằng trình duyệt.

## Thêm nội dung
Sửa `data.js`. Trọng số ưu tiên nằm trong `PRIORITY`.
