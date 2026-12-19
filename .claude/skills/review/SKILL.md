---
name: review
description: Review thay đổi hiện tại (git diff) của Pronunciation Quest — tìm lỗi logic, thiếu xử lý lỗi, thiếu test, vi phạm quy ước CLAUDE.md. Chỉ báo cáo, không sửa.
---
# Review thay đổi

1. Lấy phạm vi: `git status --short`, `git diff HEAD` (gồm cả thay đổi chưa stage). Nếu trống, dùng `git diff HEAD~1`.
   File mới chưa theo dõi: đọc trực tiếp.
2. Chỉ đọc các file trong diff và hàm bao quanh hunk; tra nơi gọi bằng Grep khi hàm đổi chữ ký/giá trị trả về.
3. Tìm:
   - **Lỗi logic**: điều kiện sai, off-by-one, null/undefined, thiếu `await`, nhầm biến, giá trị 0 bị coi là falsy.
   - **Thiếu xử lý lỗi**: promise không bắt lỗi, `catch` nuốt lỗi, mạng/micro/cache thất bại không có đường lùi.
   - **Thiếu test**: logic mới trong `src/engine/` không có unit test; luồng UI mới không có e2e.
   - **Vi phạm quy ước** (CLAUDE.md): chuỗi hiển thị thiếu `t()` hoặc thiếu bản dịch `en.js`; sửa tay `src/data/worlds.js`/`arpa.js`;
     thêm file trong `src/`/`icons/` mà không cập nhật `PRECACHE`/`VERSION` trong `sw.js`; thư mục mới không có trong `pages.yml`;
     `package.json` và `sw.js` lệch phiên bản; tài liệu nói quá độ chính xác.
4. KHÔNG tự sửa file, không commit. Có thể chạy `npm test` hoặc `node tools/i18n-keys.mjs en` để xác nhận nghi vấn.

## Báo cáo (tiếng Việt, ngắn gọn)
Nhóm theo mức độ, mỗi mục: `đường/dẫn:dòng` — vấn đề — tình huống gây lỗi — hướng sửa.
- 🔴 Nghiêm trọng: sai kết quả, mất dữ liệu, crash, lộ key/tốn tiền ngoài ý muốn.
- 🟠 Trung bình: thiếu xử lý lỗi, thiếu test cho logic mới, vi phạm quy ước gây lỗi khi deploy/offline.
- 🟡 Nhỏ: đặt tên, chú thích sai, dọn dẹp.
Không có vấn đề thì ghi rõ "Không phát hiện vấn đề" và nêu đã kiểm những gì.
