# electron-builder

Skill giúp AI tạo và phát triển ứng dụng Electron: thiết kế kiến trúc, xây tính năng, sửa lỗi và kiểm tra ứng dụng. Dùng với Codex, Claude Code hoặc Antigravity.

Đây là skill hướng dẫn AI, khác với thư viện npm cùng tên.

Xem [vòng đời dữ liệu](references/data-lifecycle.md) để tách phiên bản, xử lý chuyển hồ sơ giữa tác vụ và kiểm chứng khôi phục.

## Phân loại tự động

Agent đọc yêu cầu tự nhiên và chuyển dữ kiện thành tham số. Python chọn một trong bảy luồng theo [quy tắc định tuyến](references/intake-and-routing.md). [BA](roles/BA.md) phụ trách phân tích nghiệp vụ.

| Luồng | Điểm vào | Ví dụ tham số |
|---|---|---|
| [01](workflows/01-idea.md) | Ý tưởng | --spec idea |
| [02](workflows/02-brief-spec.md) | Đặc tả ngắn | --spec brief |
| [03](workflows/03-full-spec.md) | Đặc tả đầy đủ | --spec full |
| [04](workflows/04-ui-first.md) | Thiết kế | --ui |
| [05](workflows/05-inheritance.md) | Tiếp quản hoặc kế thừa | --source --takeover hoặc --source --reuse |
| [06](workflows/06-feature.md) | Tính năng mới | --source --feature |
| [07](workflows/07-unit-and-fix.md) | Unit hoặc sửa nhỏ | --unit INV-024 --manifest units.json hoặc --small |

Thử từ thư mục skill bằng lệnh sau.

```sh
python scripts/route.py --goal plan --spec brief
python -B scripts/test_route.py
```

## Chức năng

- Tạo dự án mẫu Electron + Vite + React, có tính năng ghi chú và lưu dữ liệu.
- Tổ chức code theo nghiệp vụ, kết nối giao diện với xử lý và dữ liệu qua preload/IPC.
- Chia tính năng lớn thành các phần việc có yêu cầu và tiêu chí kiểm tra rõ ràng.
- Phát triển tiếp ứng dụng có sẵn, kế thừa cấu trúc và quy ước của dự án.

## Cài đặt

Cần Git, Node.js 18+, npm và Python 3.9+ (định tuyến và kiểm thử, chỉ dùng thư viện chuẩn). Clone repo chung rồi mở terminal tại thư mục `skills/electron-builder`:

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

## v4.0.0

Xem [nghiệm thu theo đơn vị](references/acceptance.md), [kiểm thử nhiều tầng](references/testing.md) và [kiểm tra hardcode](references/no-hardcode.md). Dự án tạo mới có sáu lệnh kiểm chứng trong [mẫu ứng dụng](assets/project/README.md). Dự án hiện hữu cần tích hợp theo hợp đồng và công cụ riêng.
