/**
 * Lớp kiểm tra dữ liệu (validation) cho form sản phẩm.
 * validate(data) trả về object lỗi: { tenTruong: "thông báo lỗi" }.
 * Object rỗng nghĩa là hợp lệ.
 */
class Validator {
  static isEmpty(value) {
    return value === undefined || value === null || String(value).trim() === "";
  }

  static isUrl(value) {
    try {
      const u = new URL(value);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch (e) {
      return false;
    }
  }

  static validate(data) {
    const errors = {};

    // Tên
    if (this.isEmpty(data.name)) {
      errors.name = "Vui lòng nhập tên sản phẩm";
    } else if (data.name.trim().length < 3 || data.name.trim().length > 100) {
      errors.name = "Tên sản phẩm từ 3 đến 100 ký tự";
    }

    // Giá
    if (this.isEmpty(data.price)) {
      errors.price = "Vui lòng nhập giá";
    } else if (!/^\d+(\.\d+)?$/.test(String(data.price).trim())) {
      errors.price = "Giá phải là số hợp lệ (không âm, không chứa chữ)";
    } else if (Number(data.price) <= 0) {
      errors.price = "Giá phải lớn hơn 0";
    } else if (Number(data.price) > 1000000) {
      errors.price = "Giá không được vượt quá 1.000.000";
    }

    // Màn hình
    if (this.isEmpty(data.screen)) {
      errors.screen = "Vui lòng nhập thông tin màn hình";
    }

    // Camera sau
    if (this.isEmpty(data.blackCamera)) {
      errors.blackCamera = "Vui lòng nhập thông tin camera sau";
    }

    // Camera trước
    if (this.isEmpty(data.frontCamera)) {
      errors.frontCamera = "Vui lòng nhập thông tin camera trước";
    }

    // Hình ảnh
    if (this.isEmpty(data.img)) {
      errors.img = "Vui lòng nhập link hình ảnh";
    } else if (!this.isUrl(data.img.trim())) {
      errors.img = "Link hình ảnh không hợp lệ (phải bắt đầu bằng http:// hoặc https://)";
    }

    // Mô tả
    if (this.isEmpty(data.desc)) {
      errors.desc = "Vui lòng nhập mô tả";
    } else if (data.desc.trim().length < 10 || data.desc.trim().length > 500) {
      errors.desc = "Mô tả từ 10 đến 500 ký tự";
    }

    // Loại
    if (this.isEmpty(data.type)) {
      errors.type = "Vui lòng chọn loại sản phẩm";
    } else if (!["samsung", "iphone"].includes(data.type)) {
      errors.type = "Loại sản phẩm chỉ gồm samsung hoặc iphone";
    }

    return errors;
  }
}
