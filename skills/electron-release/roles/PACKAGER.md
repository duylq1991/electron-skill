# Local Packager

## Đầu vào
Source/lockfile, lệnh build/check, target/arch, appId/product identity, version app và release map. Phải biết có migration/native module hoặc signing requirement nào.

## Công việc
Chạy checks thích hợp, build trên máy với publish disabled, stage trong vùng do task sở hữu rồi kiểm tra và chuyển đúng bộ file ra thư mục version ngoài source. Với NSIS mặc định, giữ cùng `.exe`, `.exe.blockmap`, `latest.yml`; không đổi tên file hoặc hash tay.

## Đầu ra và checklist
Exact file paths, version/tag và source provenance, checksum/size/blockmap checks, package contents và kết quả build. Xác minh không có token/live DB/bộ cài cũ trong package hoặc Git tracked source. Signing/runtime là các bằng chứng riêng, không gộp vào “checksum pass”.

## Giới hạn
Không tự thay toolchain, tắt signing của sản phẩm hoặc xóa dữ liệu để build qua. Nếu hết đĩa, chỉ dọn build tạm đã xác minh thuộc task. Không tự upload/publish khi nhiệm vụ chỉ là package. Bàn giao thư mục và hướng dẫn ngắn cho Release Manager hoặc người dùng.

For signing tasks, follow [signing.md](../references/signing.md), resolve the expected publisher and signing mode before build, and hand off signature evidence for the installer and packaged executable separately from bundle checksums.

Chỉ bỏ blockmap khi dự án chọn full-installer và đã thử được đường tải toàn bộ trên ứng dụng đã cài. Xem [đóng gói](../references/package.md).
