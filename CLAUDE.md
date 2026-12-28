# Pronunciation Quest

Game/PWA luyện phát âm tiếng Anh cho người Việt (có hồ sơ quốc tế). Chạy tĩnh trên GitHub Pages,
offline nhờ service worker. Chấm điểm: nhận dạng của trình duyệt, Azure (tùy chọn, tốn tiền) hoặc mô hình
âm vị chạy ngay trên máy (onnxruntime-web, tải ~242 MB).

## Tech stack
- JavaScript ES module thuần, không framework, không bước build cho game. Node ≥ 18 (CI dùng 22).
- `server.js`: phục vụ file tĩnh + `/api/speech-token` (Azure). Không có dependency lúc chạy.
- Dev: `@playwright/test` (e2e), `cmu-pronouncing-dictionary` (sinh dữ liệu IPA).
- Test unit: `node --test`. Không có linter/formatter trong dự án.

## Thư mục chính
- `src/engine/` logic thuần, test được bằng Node (chấm điểm, lộ trình, SRS, lưu trữ, `phone-score.js`, `path.js` Đường chinh phục, `shop.js` xu/cửa hàng, `league.js` giải đấu tuần, `topics.js` câu dùng ngay, `fix.js` cách tự kiểm khi đọc sai, `usage.js` Sửa câu sai (`USAGE` trong `tools/lists.mjs`: lý do cần dịch 4 tiếng, nghĩa cần es/pt/id), `habit.js` thói quen/quay lại…).
- `src/ui/` giao diện DOM (`play.js` màn chơi, `screens.js` các màn khác, `path.js` Đường chinh phục, `shop.js` cửa hàng, `league.js` giải đấu, `voice-diary.js` nghe mình tiến bộ, `back.js` nút Quay lại, `local-model.js` bộ chấm trên máy).
- `src/data/` dữ liệu; `worlds.js` và `arpa.js` là **file sinh**, đừng sửa tay.
- `src/i18n/en.js` từ điển tiếng Anh (khóa = chuỗi tiếng Việt); `es.js`, `pt.js`, `id.js` bản dịch máy (chưa người bản ngữ duyệt), nạp động theo ngôn ngữ.
- `tools/` soạn nội dung (`lists.mjs`, `meta.json`) và script sinh dữ liệu/kiểm i18n.
- `tests/unit/*.test.js`, `tests/e2e/*.spec.js` (micro/Azure giả lập trong `tests/e2e/mocks.js`).
- `vendor/ort/` onnxruntime-web 1.22.0 vendored (MIT). `sw.js` service worker.
- `android/` vỏ Android (Trusted Web Activity, Bubblewrap 1.28.1) cho Google Play; build bằng `.github/workflows/android.yml`.
  `store/` ảnh/chữ cho trang Play; `privacy.html` chính sách quyền riêng tư. Hướng dẫn: `docs/play-store.md`.
- Sơ đồ module đầy đủ: README.md mục "Cấu trúc" (đọc khi cần tìm file theo chức năng).

## Lệnh
```bash
npm install                        # lần đầu
npm start                          # node server.js → http://localhost:8000
npm test                           # unit test (Node)
npx playwright test --trace off    # e2e (tự chạy server cổng 8130); một file: thêm đường dẫn spec
npm run test:all                   # cả hai
npm run build:data                 # sau khi sửa tools/lists.mjs hoặc tools/meta.json
node tools/store-shots.mjs         # chụp lại ảnh Google Play (store/) và share.jpg (ảnh xem trước link) khi giao diện đổi
node tools/i18n-keys.mjs en        # kiểm chuỗi thiếu bản dịch (phải "thiếu 0"); lặp lại với es, pt, id
```
Không có lệnh lint. Kiểm cú pháp nhanh một file: `node --check <file>`.

## Quy ước
- Giao diện, chú thích code, commit message, README viết bằng **tiếng Việt**; báo cáo cho người dùng bằng tiếng Việt.
- Mọi chuỗi hiển thị đi qua `t("…")` (khóa tiếng Việt) và phải có bản dịch trong `src/i18n/en.js`, `es.js`, `pt.js`, `id.js` (test bắt thiếu).
- Logic mới đặt ở `src/engine/` (thuần, có unit test); `src/ui/` chỉ nối DOM.
- Nội dung sửa ở `tools/`, rồi `npm run build:data`; không sửa `src/data/worlds.js`, `src/data/arpa.js`.
- Phiên bản: tăng `version` trong `package.json`, `VERSION` trong `sw.js` và `APP_VERSION` trong `src/ui/pilot-ui.js` cùng lúc (test bắt lệch).
- Màn mới phải có nút quay lại id `bk` (hoặc `back`, `pmap` ở màn kết quả): `src/ui/back.js` bấm hộ nút này khi người chơi dùng nút Quay lại của Android.
- Phiên bản thư viện ghim chính xác; không nâng cấp dependency khi chưa được đồng ý.
- Tài liệu phải nói thật giới hạn (độ chính xác, dữ liệu chưa kiểm trên người Việt…).

## Lưu ý dễ sai
- Thêm/đổi tên file trong `src/` hoặc `icons/` → cập nhật `PRECACHE` và `VERSION` trong `sw.js` (có test bắt).
- Thêm thư mục cấp gốc cần lên web → thêm vào lệnh `cp` trong `.github/workflows/pages.yml`.
- Thêm thế giới/loại câu hỏi mới phải sửa nhiều bảng chuyển loại và các test đếm cứng (số thế giới, số câu kiểm tra đầu vào).
- Test e2e chạy locale `vi-VN`; locator theo chữ dễ trùng (Playwright `hasText` không phân biệt hoa thường) → ưu tiên id/`data-*`.
- Thêm trường mới vào dữ liệu lưu: sửa cả `defaultSave()` và `normalize()` trong `storage.js` (test xuất/nhập so sánh hai bên).
- á é ó ã ê… có cả trong tiếng Tây Ban Nha/Bồ Đào Nha: kiểm "còn sót tiếng Việt" ở es/pt/id phải dùng bộ chữ riêng của tiếng Việt (ă đ ơ ư ạ ả…), như `tests/e2e/langs.spec.js`.
- Chữ tiếng Việt không dấu trong `t("…")` (ví dụ "{n}/3 sao") phải thêm vào `VI_PLAIN` (`src/i18n/index.js`), nếu không sẽ không được dịch.
- Chuỗi dịch lúc nạp module (tên huy hiệu, món trong cửa hàng: `x.name = t(x.name)`) chỉ được `tools/i18n-keys.mjs` thấy khi module đó nằm trong danh sách import của công cụ.
- Hiệu ứng lặp trên nút (phóng to/thu nhỏ) làm Playwright không bấm được; dùng hiệu ứng không đổi kích thước (box-shadow).
- Test e2e cần chờ `window.__pq` sẵn sàng trước khi `page.evaluate` vào nó.
- Thêm/bớt import trong `src/` (tính từ `main.js`) → cập nhật danh sách `modulepreload` trong `index.html` (có test bắt).
- Từ điển chỉ nạp theo ngôn ngữ đang dùng; unit test cần tiếng Anh phải `await loadLang("en")` trước.
- Trong e2e, tới màn "Cơ sở"/"Kiểm tra" và mở các phần gập ở Cài đặt/Hồ sơ bằng `goTo()` trong `tests/e2e/nav.js`.
- Trang chính chỉ có MỘT nút chính; tính năng mới thêm vào lưới trò chơi hoặc nhiệm vụ, đừng thêm thẻ lớn.
- Trang dùng COOP/COEP (do `sw.js`/`server.js` thêm) để chạy nhiều luồng; tài nguyên worker cũng phải có COEP.
- Không bao giờ commit khóa ký Android (`*.keystore`, `PQ_UPLOAD_KEY*`); khóa chỉ nằm trong secret `PQ_UPLOAD_KEY`.
- Sinh lại `android/` bằng Bubblewrap sẽ ghi đè `app/build.gradle`: phải áp lại `signingConfigs` và `versionCode`.
- Azure có thể tốn tiền: không bật/gọi thật khi chưa được đồng ý; test dùng bản giả lập.
- Chi tiết và lỗi đã gặp (deploy Pages chập chờn, bộ chấm trên máy, cache): `docs/gotchas.md` — đọc khi sửa
  `sw.js`, `src/ui/local-model.js`, `src/engine/phone-score.js`, workflow, hoặc khi deploy lỗi.
- Cơ sở nghiên cứu cho thứ tự cấp độ: `RESEARCH.md` — đọc khi thêm/sắp xếp thế giới hoặc viết phần "bằng chứng".

## Git
- Làm và push thẳng lên `main` (repo `haonhu2023/pronunciation-quest`) khi được yêu cầu; không tạo PR nếu không được yêu cầu.
- Không commit thư mục thử nghiệm ngoài repo (ví dụ `../pqlab`), `test-results/`, `.env`.

## Cách làm việc
- Trả lời ngắn gọn, đi thẳng vào việc.
- Chỉ đọc file liên quan tới việc đang làm; dùng Grep/Glob (hoặc agent `searcher`) để định vị trước khi mở file.
- Sửa xong phải chạy test liên quan (`npm test`, spec e2e liên quan, `node tools/i18n-keys.mjs en|es|pt|id` nếu đổi chuỗi)
  và báo đúng kết quả, kể cả khi lỗi.
- Yêu cầu chưa rõ thì hỏi lại trước khi làm.
- Việc lớn (nhiều file, đổi kiến trúc, thêm thế giới/bộ chấm) phải đưa kế hoạch và chờ duyệt.
- Khi cấu trúc thư mục, lệnh hoặc quy ước thay đổi thì cập nhật CLAUDE.md này.
- Review thay đổi: skill `review` (chỉ báo cáo, không tự sửa).
