# Lưu ý chi tiết (đọc khi cần)

## Deploy GitHub Pages
- `pages.yml` copy danh sách file/thư mục cố định vào `_site/`; thiếu thư mục là trang trên web lỗi 404 dù chạy local được.
- Bước `deploy-pages` đôi khi lỗi "No artifacts named github-pages" (đã gặp ở v3.15.1 và v3.16.0).
  "Re-run failed jobs" không giúp (báo "Multiple artifacts"); chạy mới bằng workflow_dispatch thì được:
  `gh api -X POST repos/haonhu2023/pronunciation-quest/actions/workflows/pages.yml/dispatches -f ref=main`.

## Service worker (`sw.js`)
- File đã lưu được dùng luôn, không tải lại từng file (tránh trộn file hai phiên bản): quên tăng `VERSION` thì người chơi
  không bao giờ nhận bản mới. Khi phát triển trên localhost, bật "Update on reload"/"Bypass for network" trong DevTools.
- Cache theo `VERSION`; bản mới chờ người chơi bấm "Tải lại" (không tự skipWaiting).
- Khi activate, xóa mọi cache khác `VERSION` **trừ** `pq-model-*` (mô hình ~242 MB và `vendor/ort/`).
- `isolate()` thêm COOP `same-origin` + COEP `credentialless` cho trang và cho `vendor/ort/` (worker nhiều luồng);
  thiếu COEP ở worker thì `InferenceSession.create` treo khi chạy nhiều luồng. `server.js` thêm header tương tự.
- Đừng `caches.open()` chỉ để kiểm tra: nó tạo cache rỗng (test cập nhật SW sẽ thấy cache lạ). Dùng `caches.has()` trước.

## Bộ chấm trên máy
- `src/ui/local-model.js`: tải mô hình (URL ghim revision trên huggingface.co), lưu cache `pq-model-1`, chạy onnxruntime-web.
- `src/engine/phone-score.js`: GOP trên CTC; ngưỡng `THRESH.sub/del` theo âm, hiệu chỉnh trên SpeechOcean762 (người học
  Trung Quốc, chưa kiểm trên người Việt). Kết quả đổi sang dạng JSON của Azure để dùng chung `azure-interpret.js`.
- Từ nào không có trong `src/data/arpa.js` thì câu đó không chấm trên máy (lùi về trình duyệt).
- Số liệu đo và giới hạn công bố ở README mục "Chấm từng âm ngay trên máy"; đổi ngưỡng thì phải đo lại và sửa số liệu.
- Unit test dùng log-prob thật trong `tests/fixtures/phone-lp.json`; e2e giả lập `window.__pq.local`.
- Chạy thật không cần micro: thay `navigator.mediaDevices.getUserMedia` bằng `MediaStreamDestination` phát file wav (giọng tổng hợp
  piper-tts), chuyển `fetch` mô hình sang máy chủ cục bộ. Nên làm lại mỗi khi sửa `local-model.js`, `recorder.js`, `phone-score.js`:
  e2e chỉ dùng bản giả lập. Đổi luật chặn điểm (`CONFUSED`) thì đo cả từ đọc đúng lẫn đọc sai; chặn mọi âm bị báo lỗi làm trượt oan ~12%.
- Mạng: tải mô hình cần các host huggingface.co, cdn-lfs.hf.co, cas-bridge.xethub.hf.co, us.aws.cdn.hf.co.

## Chấm điểm và chi phí
- Trình duyệt trả về chữ, không trả về âm: từ đồng âm (missed/mist) tính là đúng nhờ bảng `HOMO` trong `src/data/arpa.js`
  (sinh từ CMUdict, chỉ lấy cách đọc chính). Không thêm cách đọc phụ: sẽ gộp cả lỗi cần bắt (base/bass, will/we'll).
- Micro đang mở thì không phát mẫu (`micBusy` trong `play.js`), nếu không máy sẽ chấm luôn giọng mẫu.
- `src/engine/scorer.js` `pickScorer`: điều kiện Azure xét trước, rồi bộ chấm trên máy, rồi trình duyệt.
- Azure có hạn mức lượt/ngày (Cài đặt) và `TOKEN_DAILY_LIMIT` phía server.
