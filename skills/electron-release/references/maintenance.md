# Bảo trì electron-release

Skill nằm trong `skills/electron-release` của repo chung. Mỗi skill có version và changelog riêng; cả bộ dùng chung lịch sử Git.

## Chỉnh sửa

Sửa hướng dẫn, tài liệu, script hoặc tài nguyên trong thư mục skill, rồi chạy tại thư mục đó:

```sh
npm run skill:check
npm run skill:version -- patch --note "Describe the change" --date YYYY-MM-DD
npm run skill:check
npm run skill:install -- --target codex --apply
```

Thay ngày bằng ngày thực tế. Dùng `patch` cho bản sửa, `minor` cho tính năng mới tương thích, `major` cho thay đổi không tương thích. Lệnh tăng version chỉ sửa metadata và changelog của skill đang chọn; không đổi version app.

## Commit và chia sẻ

Commit và push tại repo chung. Khi cần đánh dấu phiên bản riêng, dùng tag dạng `electron-release-v3.0.1` với version thực tế. Giữ nguyên tag đã phát hành.

Người dùng cập nhật repo chung bằng `git pull --ff-only`, sau đó cài lại từng skill cần dùng. Bản cài trong công cụ là bản sử dụng; repo source là nơi chỉnh sửa lâu dài.
