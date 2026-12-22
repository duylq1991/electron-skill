# Cài electron-builder

Clone repo chung, rồi mở terminal tại `skills/electron-builder`.

Cần Git, Node.js 18+, npm và Python 3.9+ (định tuyến và kiểm thử, chỉ dùng thư viện chuẩn). Không cần chạy `npm install` trong thư mục skill.

```sh
npm run skill:check
npm run skill:install -- --target codex --apply
```

Thay `codex` bằng `claude` hoặc `antigravity` để cài cho công cụ tương ứng. Bỏ `--apply` để xem trước vị trí cài; thêm `--root PATH` để chọn thư mục chứa các skill.

Chỉ skill đang chọn được cài. Nếu công cụ chưa nhận diện skill, mở phiên mới rồi gọi tên skill kèm yêu cầu.

## Cập nhật

Chạy `git pull --ff-only` trong repo chung, rồi chạy lại hai lệnh trên tại thư mục skill cần cập nhật. Nếu source có thay đổi chưa commit, xử lý trước khi pull.

Installer sao lưu bản cũ đã quản lý và từ chối ghi đè bản cài có sửa riêng. Nên chỉnh sửa trong repo source rồi cài lại.
