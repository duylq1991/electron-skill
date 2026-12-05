# Electron domain starter

Yêu cầu Node.js 22.12+; package engines và lockfile là nguồn thực thi. Đây là demo ghi chú local thực, không phải toàn bộ sản phẩm có users/roles hay cơ sở dữ liệu giao dịch.

```text
npm install
npm run dev
```

Dev launcher build preload thành một file sandbox-safe, mở Vite ở loopback rồi mở Electron. Đóng cửa sổ để dừng dev server. Nếu port 5173 bận, xử lý tiến trình đúng của dự án hoặc đổi cấu hình đồng bộ; không giết mọi tiến trình Node/Electron.

```text
npm run check
npm test
npm run build
npm run preview
```

`check` kiểm tra cú pháp; `test` kiểm tra persistence/contract bằng dữ liệu tạm; `build` tạo preload và renderer production; `preview` mở Electron dùng renderer đã build. Không có lệnh publish hay updater mặc định. Dữ liệu dev nằm trong thư mục appData theo tên package có hậu tố -dev, tách khỏi app đã cài.

Vai trò thực thi ở roles; mẫu giao unit ở docs/unit-template.md. Nghiệp vụ ghi chú nằm trong electron/domains/notes, contract trong shared, UI/gateway trong src/renderer/features/notes. Khi bổ sung domain khác, thiết kế bridge/port thật thay vì truy cập private repository của domain notes.

Sau cài dependency, giữ package-lock.json trong source repo private. Không commit node_modules, dist, live database hoặc bộ cài. Cần kiểm tra Electron thật: nhập ghi chú, đợi báo lưu, đóng/mở lại, rồi thử production preview. Build xanh không thay cho bằng chứng runtime.
