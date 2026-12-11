/**
 * Lớp gọi API (MockAPI) bằng Axios.
 * ⚠️ Đổi API_URL thành link MockAPI của nhóm bạn.
 * Ví dụ: https://6571a0b3d61ba6fcc0134f5c.mockapi.io/api/v1/Products
 */
const API_URL = "https://YOUR_MOCKAPI_ID.mockapi.io/api/v1/Products";

class ProductService {
  // Lấy danh sách sản phẩm
  getAll() {
    return axios.get(API_URL);
  }

  // Lấy 1 sản phẩm theo id
  getById(id) {
    return axios.get(`${API_URL}/${id}`);
  }

  // Thêm sản phẩm
  create(product) {
    return axios.post(API_URL, product);
  }

  // Cập nhật sản phẩm
  update(id, product) {
    return axios.put(`${API_URL}/${id}`, product);
  }

  // Xóa sản phẩm
  remove(id) {
    return axios.delete(`${API_URL}/${id}`);
  }
}
