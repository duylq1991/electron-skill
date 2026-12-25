# Electron Skills

Bộ skill giúp AI phát triển và phát hành ứng dụng Electron. Dùng với Codex, Claude Code hoặc Antigravity.

| Skill | Công dụng |
| --- | --- |
| [electron-builder](skills/electron-builder/README.md) | Tạo app, thiết kế kiến trúc, xây tính năng và kiểm tra ứng dụng. |
| [electron-release](skills/electron-release/README.md) | Tích hợp cập nhật tự động, đóng gói và phát hành qua GitHub Releases hoặc Cloudflare theo cấu hình từng phiên bản. |

## Cài đặt

**1. Chuẩn bị:** Cài Git và Node.js 18 trở lên (kèm npm). Clone repo này về máy, rồi mở terminal tại thư mục `electron-skill` vừa clone.

**2. Chọn công cụ đang dùng:** Các lệnh bên dưới cài cho Codex. Nếu dùng công cụ khác, thay `--target codex` theo bảng:

| Công cụ | Tham số cài đặt |
| --- | --- |
| Codex | `--target codex` |
| Claude Code | `--target claude` |
| Antigravity | `--target antigravity` |

**3. Cài skill cần dùng:** Chạy từng nhóm lệnh từ thư mục `electron-skill`. Có thể cài một hoặc cả hai skill.

Cài **electron-builder** để phát triển ứng dụng:

```sh
npm --prefix skills/electron-builder run skill:check
npm --prefix skills/electron-builder run skill:install -- --target codex --apply
```

Cài **electron-release** để đóng gói và phát hành:

```sh
npm --prefix skills/electron-release run skill:check
npm --prefix skills/electron-release run skill:install -- --target codex --apply
```

Lệnh `skill:check` kiểm tra skill; chỉ chạy lệnh cài tiếp theo khi kiểm tra thành công. Không cần chạy `npm install`.

**4. Bắt đầu dùng:** Mở dự án trong công cụ đã chọn và gọi skill theo ví dụ bên dưới. Nếu chưa thấy skill, mở một phiên làm việc mới.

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
