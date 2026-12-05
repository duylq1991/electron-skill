# Electron Skills

Bộ skill giúp AI phát triển và phát hành ứng dụng Electron. Dùng với Codex, Claude Code hoặc Antigravity.

| Skill | Công dụng |
| --- | --- |
| [electron-builder](skills/electron-builder/README.md) | Tạo app, thiết kế kiến trúc, xây tính năng và kiểm tra ứng dụng. |
| [electron-release](skills/electron-release/README.md) | Tích hợp cập nhật tự động, đóng gói và phát hành qua GitHub Releases. |

## Cài đặt

Cần Git, Node.js 18+ và npm. Clone repo này, mở terminal tại thư mục repo rồi chọn skill cần cài:

```sh
cd skills/electron-builder
npm run skill:check
npm run skill:install -- --target codex --apply
```

Để cài skill phát hành, dùng thư mục `skills/electron-release`. Thay `codex` bằng `claude` hoặc `antigravity` nếu dùng công cụ tương ứng. Không cần chạy `npm install` trong thư mục skill.

## Sử dụng

Mở dự án cần làm việc và gọi skill kèm yêu cầu:

```text
Dùng $electron-builder tạo app quản lý công việc, lưu dữ liệu trên máy.

Dùng $electron-release đóng gói bản 1.0.3. Tôi sẽ tự upload lên GitHub Releases.
```

Với Claude Code hoặc Antigravity, dùng `/electron-builder` hoặc `/electron-release`.

## Cập nhật

Chạy `git pull --ff-only` tại thư mục repo, sau đó chạy lại lệnh kiểm tra và cài đặt trong từng thư mục skill cần cập nhật.

## Cấu trúc

```text
skills/
├── electron-builder/
└── electron-release/
```

Mỗi skill có hướng dẫn, script và tài nguyên riêng, có thể cài độc lập. Cả bộ dùng chung một repo Git. Để thêm skill mới, tạo thư mục `skills/<ten-skill>/` với file `SKILL.md` và các tài nguyên cần thiết.
