# Pronunciation Quest

Game luyện phát âm tiếng Anh cho người Việt, xây dựng **dựa trên nghiên cứu về lỗi thực tế** (xem [RESEARCH.md](RESEARCH.md)).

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
1. **Kiểm tra đầu vào** (16 câu, khoảng 4 phút): đo điểm của bạn ở 8 nhóm lỗi người Việt hay mắc. Sau 14 ngày, game nhắc kiểm tra lại.
2. **Lộ trình cá nhân**: 3 thế giới ưu tiên được tính bằng (100 − điểm) × mức ảnh hưởng tới độ dễ hiểu, và được mở khóa ngay.
3. **Luyện theo bậc khó**: mỗi thế giới có 3 bậc. Câu hỏi được chọn theo kỹ năng của bạn: dưới 50 điểm chỉ bậc 1, từ 50 tới bậc 2, từ 80 mọi bậc.
4. **Nghe nhiều giọng**: câu nghe đổi giọng vùng (Mỹ, Anh, Úc… tùy máy có giọng nào) và tốc độ mỗi lần phát, để tai quen với nhiều cách nói (high variability phonetic training).
5. **Chẩn đoán lỗi + khẩu hình**: máy gọi tên lỗi (bỏ âm cuối, TH→T, SH→S, L→N, chèn nguyên âm…). Nút **👄 Xem khẩu hình** hiện sơ đồ "Âm đúng" cạnh "Bạn đang đọc".
6. **Ghi âm để so sánh**: sau khi chấm, ghi lại giọng mình, xem dạng sóng và nghe xen kẽ "Mẫu rồi mình". Âm thanh chỉ nằm trong máy.
7. **Ôn hôm nay** (ôn tập ngắt quãng kiểu Leitner): mục đọc sai quay lại ngày hôm sau; đọc đúng thì giãn dần 3 → 7 → 14 → 30 ngày.
8. **Hồ sơ phát âm**: 8 thẻ tiến bộ (điểm hiện tại, ▲/▼ so với lần đầu, đường xu hướng), bảng số liệu theo ngày, các lỗi gặp nhiều nhất.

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
   AZURE_SPEECH_KEY=<key> AZURE_SPEECH_REGION=southeastasia node server.js
   ```
   PowerShell: `$env:AZURE_SPEECH_KEY="<key>"; $env:AZURE_SPEECH_REGION="southeastasia"; node server.js`
3. Mở http://localhost:8000. Game tự nhận token server và bật Azure.

Server chỉ phát các file của game và `/api/speech-token`. Token sống 10 phút, mỗi IP được xin tối đa 30 lần/phút.
Đặt `HOST=0.0.0.0` nếu muốn máy khác trong mạng LAN truy cập.

### Cách 2 – Nhập key trực tiếp (chỉ trên máy cá nhân)
Vào **⚙️ Cài đặt**, chọn "Nhập key trực tiếp", điền key + region. Key được lưu trong trình duyệt, nên **không dùng cách này khi đưa game lên mạng**.

Azure Speech SDK (v1.53.0) được tải từ jsDelivr khi cần. Nếu Azure lỗi, game cho phép quay lại chấm bằng trình duyệt.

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
src/data/worlds.js       nội dung 9 thế giới (SINH TỰ ĐỘNG từ tools/, đừng sửa tay)
src/engine/              logic thuần (test được bằng Node)
  analyze.js             suy loại lỗi từ chữ máy nghe được
  scoring.js             chấm điểm từ/câu
  azure-interpret.js     diễn giải kết quả Azure theo âm vị
  game.js                trạng thái, lộ trình, mở khóa, tạo câu hỏi
  storage.js             IndexedDB + bản sao localStorage, migrate, sao lưu
  srs.js                 ôn tập ngắt quãng (Leitner 5 hộp)
  err-phone.js           từ lỗi suy ra âm đúng / âm đang đọc
  voices.js              chọn giọng vùng, tốc độ (nghe nhiều giọng)
src/ui/                  giao diện: màn hình, trình chơi, âm thanh, client Azure,
                         recorder.js (ghi âm), mouth.js (sơ đồ khẩu hình), charts.js (thẻ tiến bộ)
tools/                   soạn nội dung + sinh dữ liệu từ CMUdict (chỉ dùng khi phát triển)
server.js                phục vụ game + /api/speech-token
tests/unit, tests/e2e    kiểm thử
```

## Kiểm thử
```bash
npm install            # lần đầu
npm test               # unit test (Node)
npx playwright install chromium   # lần đầu
npm run test:e2e       # E2E: micro/Azure giả lập, ôn tập (tua đồng hồ), ghi âm, khẩu hình, tiến bộ, offline, sao lưu
```
GitHub Actions chạy cả hai mỗi lần push (`.github/workflows/ci.yml`).

## Triển khai
- **Game (tĩnh)**: `.github/workflows/pages.yml` đưa game lên GitHub Pages khi push vào `main`. Bật một lần ở Settings → Pages → Source: **GitHub Actions**.
- **Token server cho Azure** (GitHub Pages không chạy được server): chạy `server.js` ở dịch vụ có Node, ví dụ Render, Railway hoặc Azure App Service. Đặt các biến:
  - `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`
  - `HOST=0.0.0.0`
  - `ALLOWED_ORIGIN=https://<tài-khoản>.github.io`

  Trong game, vào ⚙️ Cài đặt và đặt URL token server thành `https://<server-của-bạn>/api/speech-token`.
