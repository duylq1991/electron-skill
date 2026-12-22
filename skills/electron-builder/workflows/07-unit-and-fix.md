# Unit hoặc sửa cục bộ

## 07A
Đọc đúng unit trong manifest gốc, role, dependencies, file được phép, contract và acceptance. Kiểm tra trạng thái phụ thuộc thực tế theo [quy tắc unit](../references/units-and-roles.md). Nếu bị chặn, ghi lý do. Khi thực hiện, chạy test theo manifest, cập nhật bằng chứng và trạng thái qua nguồn có thẩm quyền.
## 07B
Tái hiện hoặc ghi điều kiện chưa tái hiện được. Truy vết từ triệu chứng đến nguyên nhân. Sửa tối thiểu trong phạm vi và chạy lại ca lỗi cùng kiểm thử liên quan. Nếu phát hiện thay đổi lớn, phân loại lại. Không bắt tạo manifest hoặc bộ đặc tả.

Với 07A, lập ma trận theo [quy trình nghiệm thu](../references/acceptance.md) trước khi code. Với 07B, ghi kỳ vọng trước khi sửa và lưu bằng chứng hồi quy. Áp dụng [quy tắc dữ liệu mẫu](../references/no-hardcode.md) cho cả hai.
