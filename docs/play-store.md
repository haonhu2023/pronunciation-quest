# Đưa Pronunciation Quest lên Google Play

Ứng dụng Android là một **Trusted Web Activity (TWA)**: vỏ Android mở trang
`https://haonhu2023.github.io/pronunciation-quest/` toàn màn hình bằng Chrome. Dự án Android do Bubblewrap 1.28.1
sinh ra, nằm ở `android/` (cấu hình gốc: `android/twa-manifest.json`).

- **Sửa game (web)** → người dùng app tự nhận bản mới, **không phải nộp lại** lên Play.
- **Chỉ build lại gói** khi đổi biểu tượng, tên, màu, quyền hoặc theo yêu cầu của Play (ví dụ nâng targetSdk).
  `versionCode` tự tăng theo số lần chạy workflow; `versionName` sửa tay trong `android/app/build.gradle`.

## Giới hạn
- TWA cần Chrome (hoặc trình duyệt hỗ trợ TWA) trên điện thoại; không có thì app mở dạng tab tùy chỉnh.
- Chấm bằng nhận dạng giọng nói của Chrome cần mạng. Bộ chấm trên máy tải ~242 MB.
- Giao diện có tiếng Việt, Anh, Tây Ban Nha, Bồ Đào Nha, Indonesia (ba tiếng sau là bản dịch máy, chưa có người bản ngữ duyệt).
- Gói được build trên GitHub Actions; chưa chạy thử trên điện thoại thật.

## 1. Repo xác minh tên miền (một lần)
Android chỉ ẩn thanh địa chỉ khi tên miền xác nhận app qua `https://haonhu2023.github.io/.well-known/assetlinks.json`.
File phải ở **gốc** tên miền, nên cần repo riêng `haonhu2023.github.io`:
1. Tạo repo công khai `haonhu2023.github.io`.
2. Thêm file `.well-known/assetlinks.json` (nội dung: `android/assetlinks.json`) và file rỗng `.nojekyll`
   (không có file này GitHub Pages bỏ qua thư mục bắt đầu bằng dấu chấm).
3. Settings → Pages → Source: *Deploy from a branch*, nhánh `main`, thư mục `/ (root)`.
4. Kiểm tra: mở `https://haonhu2023.github.io/.well-known/assetlinks.json` thấy nội dung JSON.

## 2. Khóa ký tải lên (upload key)
- Khóa nằm trong file `upload.keystore`; mật khẩu và khóa (dạng base64) gộp trong một dòng JSON `PQ_UPLOAD_KEY.txt`.
- **Không commit** hai file này (`.gitignore` đã chặn). Cất bản sao ở nơi riêng tư (ví dụ Google Drive cá nhân).
- Thêm secret: repo `pronunciation-quest` → Settings → Secrets and variables → Actions → *New repository secret*,
  tên `PQ_UPLOAD_KEY`, giá trị = toàn bộ nội dung `PQ_UPLOAD_KEY.txt`.
- Vân tay SHA-256 của khóa này đã có trong `android/assetlinks.json` (dòng đầu).
- Mất khóa tải lên vẫn cứu được: Play Console → Thiết lập → Ký ứng dụng → yêu cầu đặt lại khóa tải lên.

## 3. Build gói
GitHub → Actions → **Android** → *Run workflow*. Xong (~5–10 phút) tải artifact **android-release**:
- `app-release.aab`: nộp lên Play.
- `app-release.apk`: cài thử trực tiếp lên điện thoại Android (bật "Cài ứng dụng không rõ nguồn gốc").

## 4. Play Console
1. Đăng ký tài khoản (25 USD, xác minh danh tính). Tài khoản **cá nhân** mới phải thử nghiệm kín:
   ít nhất 12 người thử liên tục 14 ngày trước khi xin phát hành công khai (quy định có thể đổi, xem Play Console).
2. *Tạo ứng dụng*: tên, ngôn ngữ mặc định Tiếng Việt, loại Ứng dụng, Miễn phí.
3. Điền mục *Thiết lập ứng dụng*: chính sách quyền riêng tư, quyền truy cập ứng dụng (không cần đăng nhập),
   quảng cáo (không), phân loại nội dung, đối tượng mục tiêu, an toàn dữ liệu. Gợi ý trả lời: `store/listing.md`.
4. *Trang thông tin trên Cửa hàng*: chữ và ảnh trong `store/` (`store/listing.md`).
5. *Thử nghiệm kín* → tạo bản phát hành → tải `app-release.aab` lên → thêm danh sách email người thử → gửi duyệt.
6. Sau lần tải đầu: *Thiết lập → Ký ứng dụng* → chép **vân tay SHA-256 của khóa ký ứng dụng** (khóa của Google)
   → thay dòng `THAY_BANG_VAN_TAY_KHOA_KY_CUA_GOOGLE_PLAY` trong `assetlinks.json` ở **cả** repo `haonhu2023.github.io`
   và `android/assetlinks.json`. Thiếu bước này, app tải từ Play sẽ hiện thanh địa chỉ.
7. Hết thời gian thử nghiệm: *Sản xuất* → chọn quốc gia (có thể chọn tất cả) → gửi duyệt.

## Sinh lại dự án Android (khi cần)
```bash
npx @bubblewrap/cli@1.28.1 update --skipVersionUpgrade --manifest=android/twa-manifest.json
```
Bubblewrap tải biểu tượng từ `iconUrl` (trang GitHub Pages). Sau khi sinh lại, áp lại khối `signingConfigs` và
`versionCode`/`versionName` trong `android/app/build.gradle` (Bubblewrap ghi đè file này).
