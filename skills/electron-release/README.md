# electron-release

Skill giúp AI tích hợp cập nhật tự động, đóng gói và chuẩn bị phát hành ứng dụng Electron qua GitHub Releases hoặc Cloudflare R2/Worker theo cấu hình từng phiên bản. Dùng với Codex, Claude Code hoặc Antigravity.

## Chức năng

- Tích hợp hoặc sửa cơ chế kiểm tra, tải và cài bản cập nhật.
- Báo rõ khi thiếu chứng thư chính thức. Chỉ tạo bản thử chưa ký khi được yêu cầu rõ ràng.
- Cấu hình ký số và xác minh chữ ký bộ cài Windows; hướng dẫn signing/notarization cho macOS.
- Quản lý version ứng dụng, build trên máy và kiểm tra bộ cài trước khi phát hành.
- Giữ source private. Chọn nơi phát hành, quyền tải và quyền cập nhật độc lập cho từng phiên bản.
- Lưu file phát hành theo từng version ở thư mục ngoài source.

Mặc định, skill chuẩn bị file và hướng dẫn upload thủ công theo [ma trận phân phối](references/distribution.md) của dự án. Có thể dùng độc lập với skill `electron-builder`.

## Cài đặt

Cần Git, Node.js 18+ và npm. Clone repo chung rồi mở terminal tại thư mục `skills/electron-release`:

```sh
npm run skill:check
npm run skill:install -- --target codex --apply
```

Thay `codex` bằng `claude` hoặc `antigravity` để cài cho công cụ tương ứng. Không cần chạy `npm install` trong repo skill. Bỏ `--apply` nếu muốn xem trước vị trí cài.

Xem thêm [hướng dẫn cài đặt](INSTALL.md).

## Sử dụng

Mở dự án Electron. Trong Codex, gọi `$electron-release` kèm yêu cầu, ví dụ:

```text
Dùng $electron-release tích hợp cập nhật tự động qua GitHub Releases cho app này.

Dùng $electron-release đóng gói bản 1.0.3, tag v1.0.3. Tôi sẽ tự upload.
```

Với Claude Code hoặc Antigravity, dùng `/electron-release` kèm yêu cầu.

Quy trình phát hành: kiểm tra dự án → tăng version → build local → kiểm tra file → upload lên GitHub Releases hoặc Cloudflare theo cấu hình → thử cập nhật từ bản đã cài.

Với Windows NSIS mặc định, bộ phát hành gồm file cài `.exe`, file `.exe.blockmap` và `latest.yml` cùng phiên bản. Khi đã kiểm chứng chế độ full-installer, dùng đúng hai tệp EXE và latest.yml. Cần thử cập nhật trên app thật để kiểm tra ứng dụng mở được và dữ liệu được giữ lại.

Tài liệu chi tiết: [cập nhật tự động](references/updater.md) · [đóng gói](references/package.md) · [ký số](references/signing.md) · [phát hành](references/publish.md).

## Cập nhật và tùy chỉnh

Tại thư mục skill, chạy:

```sh
git pull --ff-only
npm run skill:check
npm run skill:install -- --target codex --apply
```

Để tùy chỉnh, sửa [SKILL.md](SKILL.md), tài liệu trong `references/` hoặc mẫu trong `assets/`, rồi kiểm tra và cài lại. Xem [hướng dẫn bảo trì](references/maintenance.md) để quản lý version của skill.

Với Cloudflare ở chế độ đơn giản, upload bộ cài và blockmap nếu cần vào `releases/<version>/`, kiểm tra tải được, rồi ghi đè `latest.yml` ở gốc bucket sau cùng để công bố bản cập nhật. Xem [quy trình Cloudflare](references/cloudflare.md).

## Phát hành nhiều phiên bản

Xem [ma trận phân phối](references/distribution.md), [lịch kiểm tra](references/update-scheduling.md), [duyệt và khôi phục](references/staging.md), [kiểm thử Windows và link tạm](references/operations.md). Các công cụ kiểm tra cục bộ không ghi lên máy chủ.
