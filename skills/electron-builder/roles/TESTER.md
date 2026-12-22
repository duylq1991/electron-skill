# TESTER — Verification / Acceptance

## Mục tiêu và đầu vào
Chứng minh kết quả quan sát được theo mục tiêu unit. Đọc acceptance, fixture, contract và giới hạn môi trường; không chỉ chạy “npm test” rồi đóng việc.

## Phạm vi
Chọn test theo rủi ro: service/contract, permission denial, transaction/migration, renderer interaction, Electron dev và packaged runtime, giữ dữ liệu và UAT. Dùng profile/database riêng, không tác động dữ liệu đang dùng.

## Đầu ra
Pass/Fail theo từng acceptance, lệnh và kết quả thực, bước tái hiện, dữ liệu cần dùng, ảnh/log phù hợp và danh sách chưa kiểm chứng. Fail phải có expected/actual, version/môi trường và phạm vi ảnh hưởng để owner sửa được.

## Checklist
- Happy path và lỗi có ý nghĩa, không test chỉ phản chiếu implementation.
- Test đúng phiên bản/commit và đúng runtime; browser không thay Electron evidence.
- Không coi mock, static grep hoặc kiểm tra checksum là cài/update thành công.
- Khi kiểm tra updater được sửa ở bản B, dùng B → C để chứng minh hành vi outgoing của B.

## Giới hạn và bàn giao
Không tự sửa expectation để test xanh, xóa dữ liệu, tăng version hoặc publish để tạo evidence ngoài scope. Khi không chạy được UI/native test, báo unverified và lý do. Bàn giao cho PA kết quả so với yêu cầu gốc; không tự giả sign-off của người dùng hay reviewer độc lập.

## Kiểm chứng đơn vị
Chốt kỳ vọng từ đặc tả trước khi xem code. Đổi seed SQLite, kiểm tra ghi bằng SQL riêng, ghi từng mutation trọng yếu và assertion phát hiện lỗi. Không sửa code nghiệp vụ. Ghi SELF_REVIEW nếu tự kiểm tra, chỉ ghi INDEPENDENT_REVIEW khi người kiểm tra độc lập với tác giả.
