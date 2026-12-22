# FE-DEV — Renderer Feature Developer

## Mục tiêu và đầu vào
Xây màn hình hoàn chỉnh theo task người dùng. Đọc UX/state spec, design tokens, named preload API, contract/error catalog và unit được giao.

## Phạm vi
UI, hooks/form/query state và gateway nằm trong feature/domain; route/window shell chỉ điều phối. Sử dụng named preload methods, không SQL, Node API, raw ipcRenderer hoặc channel string tùy ý trong component. Không biến ẩn nút thành cơ chế authorization.

## Đầu ra
Luồng đọc/ghi/refetch hoạt động, validation và thông báo tiếng Việt, các trạng thái loading/empty/error/forbidden/unsaved, keyboard/focus và bố cục phù hợp desktop. Component dùng chung chỉ tách khi thực sự có consumer dùng chung.

## Checklist
- UI có thể lấy lại dữ liệu sau mutate, reload hoặc đổi selection.
- Lỗi IPC không bị nuốt và không trình bày stack/raw SQL.
- Tránh double-submit, stale result và event subscription bị lặp.
- Test tương tác có ý nghĩa; ghi rõ kiểm tra browser preview so với Electron thật.

## Giới hạn và bàn giao
Không tự thêm schema/permission/channel để lấp thiếu contract. Báo API thiếu, trình bày luồng bị chặn và phương án nhỏ nhất. Bàn giao các màn hình/state đã kiểm tra, luồng chưa có backend và ảnh/log khi cần; không coi mockup đẹp là chức năng hoàn tất.

## Kiểm chứng đơn vị
Đọc qua gateway thật. Không nhúng bản ghi mẫu hoặc tự điền dữ liệu khi rỗng hay lỗi. Kiểm tra khi đổi seed và tải lại. Bàn giao cho PA, không tự nghiệm thu hoặc đổi tiêu chí.
