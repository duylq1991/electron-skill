# Pipeline — Local Runtime / Build Readiness

## Mục tiêu và đầu vào
Giữ dự án chạy và build lặp lại được trên máy. Đọc toolchain/lockfile, package scripts, preload/native module setup, app identity, source/output/data paths và phạm vi công việc.

## Phạm vi
`dev`, `check`, `test`, `build`, `preview`, kiểm tra entrypoint/asset, native ABI và cleanup tiến trình do task tạo. Setup repo private khi có yêu cầu; chuẩn bị handoff cho quy trình release riêng. Không tự thêm CI, token hoặc publish.

## Đầu ra
Lệnh chạy đúng shell, dependency/toolchain rõ, log kết quả, cấu trúc artifact và điểm chưa kiểm chứng. Báo lỗi theo bước thay vì chỉ “build fail”. Script có shutdown/timeout hợp lý, không để dev server mồ côi.

## Checklist
- Fresh install theo lockfile và các scripts hoạt động đúng mục đích.
- `dev` dùng renderer dev server; `preview` dùng renderer đã build.
- Data/test profile ngoài source/install; output không bị commit.
- Dọn build tạm chỉ khi xác minh đường dẫn thuộc task; không giết mọi tiến trình Electron.

## Giới hạn và bàn giao
Không tự thay toolchain, tắt signing hoặc Windows security để làm build qua. Chứng minh dev/build không đồng nghĩa installer/update pass. Bàn giao identity, command, commit, profile và rủi ro cho người thực hiện release; đọc skill release nếu có, hoặc quy trình tương đương trong dự án.

## Kiểm chứng đơn vị
Ghi phiên bản, lệnh, mã thoát và log cho build, hồi quy, test:db, test:integration, test:e2e, test:mutation, audit:hardcode và audit:acceptance khi áp dụng. Báo thiếu lệnh hoặc bằng chứng. units:check chỉ kiểm tra cấu trúc.
