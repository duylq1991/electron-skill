# electron-builder

Skill giúp AI tạo và phát triển ứng dụng Electron: thiết kế kiến trúc, xây tính năng, sửa lỗi và kiểm tra ứng dụng. Dùng với Codex, Claude Code hoặc Antigravity.

Đây là skill hướng dẫn AI, khác với thư viện npm cùng tên.

## Chức năng

- Tạo dự án mẫu Electron + Vite + React, có tính năng ghi chú và lưu dữ liệu.
- Tổ chức code theo nghiệp vụ, kết nối giao diện với xử lý và dữ liệu qua preload/IPC.
- Chia tính năng lớn thành các phần việc có yêu cầu và tiêu chí kiểm tra rõ ràng.
- Phát triển tiếp ứng dụng có sẵn, kế thừa cấu trúc và quy ước của dự án.

## Cài đặt

Cần Git, Node.js 18+ và npm. Clone repo chung rồi mở terminal tại thư mục `skills/electron-builder`:

```sh
npm run skill:check
npm run skill:install -- --target codex --apply
```

Thay `codex` bằng `claude` hoặc `antigravity` để cài cho công cụ tương ứng. Không cần chạy `npm install` trong repo skill. Bỏ `--apply` nếu muốn xem trước vị trí cài.

Xem thêm [hướng dẫn cài đặt](INSTALL.md).

## Sử dụng

Trong Codex, gọi `$electron-builder` kèm yêu cầu, ví dụ:

```text
Dùng $electron-builder tạo app quản lý công việc, lưu dữ liệu trên máy.

Dùng $electron-builder thêm tính năng tìm kiếm khách hàng vào app hiện tại.
```

Với Claude Code hoặc Antigravity, dùng `/electron-builder` kèm yêu cầu.

Để tự tạo dự án mẫu, chạy từ thư mục skill:

```sh
node scripts/create-project.cjs --destination ../../../my-electron-app --name my-electron-app --product "My Electron App"
cd ../../../my-electron-app
npm install
npm run dev
```

Xem [hướng dẫn dự án mẫu](references/project-starter.md) để build và kiểm tra app. Khi cần đóng gói hoặc cập nhật ứng dụng qua GitHub Releases, dùng skill `electron-release`.

## Cập nhật và tùy chỉnh

Tại thư mục skill, chạy:

```sh
git pull --ff-only
npm run skill:check
npm run skill:install -- --target codex --apply
```

Để tùy chỉnh, sửa [SKILL.md](SKILL.md), tài liệu trong `references/` hoặc mẫu trong `assets/`, rồi kiểm tra và cài lại. Xem [hướng dẫn bảo trì](references/maintenance.md) để quản lý version của skill.
