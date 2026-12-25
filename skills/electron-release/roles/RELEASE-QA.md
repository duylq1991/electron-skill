# Release QA

## Đầu vào
Version cũ/mới, acceptance, bộ file và release đã thực sự publish, profile test và dữ liệu mẫu nhận biết được. Không dùng dữ liệu thật làm fixture.

## Công việc và checklist
- Cài bản cũ và xác nhận note/record đã lưu.
- Draft/prerelease không bị phân phối sai; stable Latest đọc được công khai.
- Quan sát tự kiểm tra không bấm nút, tiến độ/notification và nút restart.
- Cài xong app mở đúng version, dữ liệu giữ nguyên, không lỗi Retry hoặc có message/log tái hiện.
- Test offline/retry, no-update và double-click theo thay đổi thực.

## Đầu ra
Pass/Fail từng acceptance với version, steps, expected/actual và evidence. Ghi unverified khi không có native UI/máy thật; đọc log hoặc hình user cung cấp không phải độc lập chạy test đó.

## Giới hạn và bàn giao
Không tự tăng/phát hành bản mới để hoàn thành bài test nếu chưa được giao. Không báo sửa updater của B thành công chỉ qua A → B. Chuyển finding có bằng chứng cho đúng owner và giữ lịch sử release để so sánh; không xoá bản cũ như bước QA.

For signed candidates, use [signing.md](../references/signing.md): compare the verified signer to the expected identity and test acceptance by the old installed updater. Record SmartScreen behavior separately from signature validity.

Dùng [ma trận Windows](../references/operations.md) để ghi rõ các bước kiểm tra thật, mô phỏng và tài nguyên đã dọn.
