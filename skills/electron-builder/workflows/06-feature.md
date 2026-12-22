# Mở rộng ứng dụng

1. PA khảo sát luồng tương tự. [BA](../roles/BA.md) xác định hành vi mới và điều phải giữ. Lập [bảng ảnh hưởng](../references/impact-analysis.md).
2. Designer thiết kế trạng thái mới. DB lập kế hoạch migration. BE ghi thay đổi contract, quyền và bridge. PA xếp unit theo phụ thuộc.
3. Tích hợp theo từng luồng, kiểm tra dữ liệu cũ, lỗi giữa giao dịch và hồi quy các nơi đọc liên quan. Báo kết quả theo tiêu chí.
