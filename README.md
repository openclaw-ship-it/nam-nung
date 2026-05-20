# nam-nung

Web app responsive (HTML/CSS/JS thuần), mobile-first.

## Chạy local

Mở trực tiếp `index.html` trong trình duyệt, hoặc dùng web server đơn giản:

```bash
python3 -m http.server 8000
```

Sau đó truy cập `http://localhost:8000` từ máy tính hoặc điện thoại (cùng mạng LAN, dùng IP máy tính).

## Cấu trúc

- `index.html` — markup chính
- `styles.css` — responsive styles (mobile-first, hỗ trợ dark mode, safe-area cho notch)
- `app.js` — menu toggle, kiểm tra kết nối, thông tin thiết bị
