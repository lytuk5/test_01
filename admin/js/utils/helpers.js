// Chống XSS khi render dữ liệu từ API vào HTML
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Bỏ dấu tiếng Việt + chữ thường => tìm kiếm không phân biệt hoa/thường/dấu
function normalizeText(str) {
  return String(str ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

const currency = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });

function formatPrice(value) {
  return currency.format(value);
}
