const API_URL = (globalThis.PRODUCTS_API_URL ?? "").trim().replace(/\/+$/, "");

class ProductService {
  // Lấy danh sách sản phẩm
  getAll() {
    return axios.get(API_URL, { timeout: 10000 });
  }

  // Lấy 1 sản phẩm theo id
  getById(id) {
    return axios.get(`${API_URL}/${id}`);
  }

  // Thêm sản phẩm
  create(product) {
    return axios.post(API_URL, product, { timeout: 10000 });
  }

  // Cập nhật sản phẩm
  update(id, product) {
    return axios.put(`${API_URL}/${encodeURIComponent(id)}`, product, { timeout: 10000 });
  }

  // Xóa sản phẩm
  remove(id) {
    return axios.delete(`${API_URL}/${encodeURIComponent(id)}`, { timeout: 10000 });
  }
}
