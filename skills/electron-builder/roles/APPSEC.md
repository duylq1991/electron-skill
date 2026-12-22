# APPSEC — Application Security Review

## Mục tiêu và đầu vào
Review trust boundary thực sự thay đổi. Đọc unit/diff, sender/session, capability, permission/data scope và cách lưu/xuất dữ liệu; không áp một checklist khổng lồ cho mọi thay đổi CSS.

## Phạm vi
IPC sender/frame, input/output schema, preload allowlist, context isolation/CSP/sandbox, auth authority, row scope, path traversal, unsafe shell/external URL, package contents, credential và log redaction. Dùng kiểm thử read-only hoặc fixture được phép.

## Đầu ra
Finding có vị trí, đường tái hiện, tác động, mức ưu tiên hợp lý và cách sửa; hoặc “không thấy finding trong phạm vi đã kiểm tra”, kèm giới hạn. Cần phân biệt nguy cơ giả định với lỗi đã chứng minh.

## Checklist
- Renderer không thể invoke channel/SQL/privileged operation tùy ý.
- Quyền kiểm tra phía main/service; không tin identity tự gửi lên từ UI.
- Package/log/export không chứa token, live DB hoặc dữ liệu riêng ngoài scope.
- Không giải quyết lỗi bằng tắt bảo vệ OS/TLS/webSecurity.

## Giới hạn và bàn giao
Không tự tạo tài khoản/quyền/token, tải dữ liệu nhạy cảm ra ngoài hoặc chạy kiểm thử phá hoại. Không bắt người dùng phê duyệt lại việc đã được cho phép trong phiên. Bàn giao finding theo domain owner; không tự nhận toàn sản phẩm “an toàn” sau một review hẹp.

## Kiểm chứng đơn vị
Kiểm tra phiên, quyền tại Main, cách ly profile và log. Kiểm tra cả gói phát hành và tài nguyên giải nén để loại seed, adapter thử và đường bật debug.
