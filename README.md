# Capstone JS · Cửa hàng và quản trị

Chạy `npm ci` rồi `npm run dev`. Mở trang bán hàng tại `/` và trang quản trị tại `/admin.html`.

`products-config.js` trỏ tới cùng tài nguyên MockAPI với `admin/products-config.js` của nhánh `thuan`. Nhập giá theo số nguyên VND và dùng URL ảnh HTTPS để cả hai trang có thể hiển thị ảnh.

`npm run build` tạo thư mục `dist` để triển khai lên host tĩnh. Khi chạy `npm run dev` mà bỏ trống URL MockAPI, ứng dụng dùng API và dữ liệu mẫu cục bộ.
