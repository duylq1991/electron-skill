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


## Release verifier regression suite

From this skill directory run `npm run skill:test -- "ABSOLUTE_TRUSTED_PROJECT_PATH"` with Node 20+ and a trusted project containing yaml 2 and semver 7. For a disposable dependency directory use `npm install --prefix "ABSOLUTE_TEMP_PATH" --ignore-scripts --no-save yaml@2 semver@7` and pass that directory instead. Remove only the disposable directory afterwards. The suite uses the example maps, builds synthetic temporary bundles, and tests both strategies, receipts, promotion and rollback offline. It does not execute an installer, contact a provider or demonstrate an installed update. Run alongside skill:check before changing verifiers or examples.
