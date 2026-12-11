# Capstone JS · Cửa hàng và quản trị

Tải nhánh `main`, giải nén và mở thư mục có `index.html` trong VS Code. Chọn **Open with Live Server** trên `index.html` để chạy trang bán hàng. Trang quản trị ở `admin.html` trong cùng thư mục và có liên kết từ trang bán hàng. Axios 1.22.0 được lưu trong `vendor/`. Hai trang vẫn cần Internet để gọi MockAPI.

`products-config.js` trỏ tới cùng tài nguyên MockAPI với `admin/products-config.js` của nhánh `thuan`. Nhập giá theo số nguyên VND và dùng URL ảnh HTTPS để cả hai trang có thể hiển thị ảnh.

Khi sửa `styles.scss`, dùng `npm run styles` để cập nhật `styles.css` dành cho Live Server. GitHub Pages tự build SCSS từ `main` bằng GitHub Actions. Chế độ Vite vẫn có thể chạy bằng `npm ci` và `npm run dev`. Khi chạy Vite mà bỏ trống URL MockAPI, ứng dụng dùng API và dữ liệu mẫu cục bộ.
