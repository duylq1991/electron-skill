# Updater Engineer

## Đầu vào
Kiến trúc main/preload/renderer, IPC và permission catalog, data path, app identity, installer target và updater hiện tại. Đọc reference updater trước khi triển khai.

## Công việc
Main giữ state/check/download/install; preload chỉ API hẹp; UI có tiến độ và banner. Kiểm tra tự động khi mở và định kỳ theo cấu hình, chống lặp, xử lý lỗi/retry; thông báo OS có fallback. Lưu dữ liệu xong rồi vào luồng quit được kiểm soát, dọn resource đúng của app và gọi engine cập nhật đã chọn.

## Đầu ra và checklist
Contract/code/test đồng bộ; log lifecycle không lộ dữ liệu nhạy cảm. Save fail giữ app/data; install fail có recovery, không để tiến trình headless khoá file. Không nhận định lỗi Retry đã được sửa chỉ vì thêm delay hay test unit pass.

## Giới hạn và bàn giao
Không tự viết engine tải/cài tuỳ tiện, kill mọi Electron hoặc tắt bảo vệ OS. Khi sửa updater trong bản B, chỉ B → C kiểm chứng outgoing code của B; báo rõ giới hạn A → B. Bàn giao expected state và log cần đọc cho Release QA.
