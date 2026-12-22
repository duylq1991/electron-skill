# Phân loại đầu vào

Agent tự đọc yêu cầu hiện tại, tệp đính kèm, hướng dẫn dự án và source liên quan. Tự chuyển bằng chứng thành tham số cho scripts/route.py. Người dùng chỉ cần mô tả công việc. Không suy đoán theo số chữ, tên file, từ khóa đơn lẻ hay sự tồn tại của package.json trong repo chứa skill.

Chọn --goal analysis khi chỉ khảo sát, tư vấn hoặc viết đặc tả, plan khi lập kế hoạch, implementation khi được yêu cầu xây dựng hoặc sửa. Khi chưa có yêu cầu thực thi, bắt đầu với analysis. Dừng ở đầu ra người dùng muốn kể cả khi sớm hơn giới hạn đó. Không tạo app khi chỉ phân tích. Tách các nhiệm vụ độc lập thành từng lần chạy.

## Thứ tự quyết định

1. Unit cụ thể được giao → --unit ID --manifest PATH (07A). Dùng đúng manifest hiện hành, đường dẫn tuyệt đối, đọc JSON danh sách hoặc đối tượng units, khóa id hoặc unit_id. Việc chỉ nhắc đến mã làm ví dụ không phải giao unit. Nếu schema riêng, xác minh theo công cụ dự án rồi dùng bản chiếu JSON tạm của các ID, giữ nguyên nguồn. Thiếu ID hoặc trùng thì xác minh lại, không chuyển sang sửa tự do.
2. Lỗi hoặc thay đổi cục bộ → --small (07B). Nếu thiếu source, chỉ chẩn đoán từ chứng cứ hiện có, tìm source trước khi sửa. Khi thay đổi lan sang quy tắc hoặc nhiều domain, đánh giá lại phạm vi.
3. Có mã ứng dụng liên quan → --source và một ý định. Dùng --takeover để tiếp quản (05A), --reuse để dùng nền tảng cho sản phẩm khác (05B), --feature để mở rộng app hiện tại (06). Nếu tiếp quản là mục tiêu chính kèm tính năng mới, chạy 05A rồi 06. Với tính năng cụ thể trên repo có sẵn, đi thẳng 06. Prototype tĩnh chỉ tính là UI.
4. Dự án mới → --spec full (03) khi có luồng, dữ liệu, quy tắc và tiêu chí đủ để rà soát. Kế tiếp ưu tiên --ui (04) khi có thiết kế thực tế. Sau đó --spec brief (02) khi có chức năng hoặc ràng buộc cụ thể, --spec idea (01) khi mới có mục tiêu. Đề cập giao diện mong muốn bằng chữ chưa đủ cho --ui.

Luôn kèm --ui và --spec tương ứng nếu có bằng chứng kết hợp. Chỉ đưa một ý định chính. Không đưa nội dung nhạy cảm vào tham số. Nếu thiếu dữ kiện, kiểm tra tài liệu và hỏi đúng quyết định còn thiếu. Mã thoát 2 báo đầu vào hoặc tài nguyên lỗi. Sửa nguyên nhân rồi chạy lại. Khi host thiếu Python, áp dụng bảng trên thủ công và báo rõ chưa kiểm bằng script.

```sh
python scripts/route.py --goal analysis --spec idea
python scripts/route.py --goal plan --spec brief --ui
python scripts/route.py --goal implementation --source --feature --spec full --ui
python scripts/route.py --goal implementation --unit INV-024 --manifest /project/docs/units.json
```

Đọc workflow và supplements theo đường dẫn tương đối từ gốc skill. branch chọn nhánh trong file. stop_after giới hạn việc thực hiện. Khi bằng chứng thay đổi, chạy lại và giữ các quyết định còn hiệu lực. Route chỉ xác định điểm bắt đầu, không xác nhận quyền, độ sẵn sàng hoặc kết quả nghiệm thu.
