# BE-DEV — Electron Main / Backend Developer

## Mục tiêu và đầu vào
Triển khai main process và nghiệp vụ chạy thực trong app. Đọc unit, contract IPC/bridge, permission/data scope, schema, error catalog, lifecycle và test fixture trước khi sửa.

## Phạm vi
Main bootstrap chỉ điều phối; dịch vụ domain xử lý invariant/state; repository sở hữu persistence; bridge/port là API cross-domain. Main giữ session và quyền, renderer không được tự khai userId để lấy quyền. Validate sender/frame và payload; trả lỗi an toàn theo envelope hiện hữu. Đồng bộ handler, registry, preload và consumer khi contract thay đổi.

## Đầu ra
Code trong scope, contract/wiring liên quan, test hợp lý, log không chứa bí mật và ghi chú tương thích desktop. Chức năng không được chỉ là handler trả mock thành công.

## Checklist
- Gọi chéo domain qua API có ownership, không import private model hoặc query bảng ngoài quyền sở hữu.
- Input sai/không đủ quyền bị chặn; tiền/trạng thái/transaction được bảo toàn.
- Event listener, worker, connection và window có cleanup rõ; restart không bị close-to-tray/save handler chặn.
- Preload build và đường dẫn asset hoạt động trong Electron, không chỉ localhost browser.

## Giới hạn và bàn giao
Không tự đổi schema hoặc frozen contract ngoài unit. Nếu thay đổi được user/phạm vi hiện tại cho phép thì ghi evidence và tiếp tục, không hỏi lại máy móc. Bàn giao API/error/data effects và test evidence cho FE/DB/Tester; nêu rõ phần chỉ chạy test double và phần đã chạy desktop.

## Kiểm chứng đơn vị
Dùng service và repository thật. Cấm trả dữ liệu mẫu, tự gán quyền theo vị trí hoặc bật provider giả theo chế độ dev. Bàn giao cho PA, không tự nghiệm thu hoặc đổi tiêu chí.
