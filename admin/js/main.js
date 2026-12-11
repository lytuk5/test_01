/* =====================================================
   TRANG QUẢN TRỊ SẢN PHẨM
   Chức năng: hiện danh sách, thêm, xóa, cập nhật,
   validation, tìm kiếm theo tên, sắp xếp theo giá
   ===================================================== */

const service = new ProductService();

// ----- State -----
let products = [];      // dữ liệu gốc lấy từ API
let keyword = "";       // từ khóa tìm kiếm
let sortOrder = "";     // "", "asc", "desc"
let editingId = null;   // null = đang thêm, có giá trị = đang cập nhật
let deletingId = null;
let loadRequest = 0;

// ----- DOM -----
const $ = (id) => document.getElementById(id);
const tbody = $("tblProducts");
const FIELDS = ["name", "price", "type", "screen", "img", "blackCamera", "frontCamera", "desc"];

// =====================================================
// 1. HIỂN THỊ DANH SÁCH
// =====================================================
function setLoading(isLoading) {
  $("loading").classList.toggle("hidden", !isLoading);
  $("btnRetry").disabled = isLoading;
}

async function fetchProducts() {
  const loadError = $("loadError");
  if (!API_URL) {
    loadError.textContent = "Chưa cấu hình URL MockAPI trong products-config.js.";
    loadError.hidden = false;
    $("btnAdd").disabled = true;
    return;
  }

  const request = ++loadRequest;
  setLoading(true);
  try {
    const res = await service.getAll();
    if (request !== loadRequest) return;
    if (!Array.isArray(res.data)) throw new Error("Phản hồi sản phẩm phải là một mảng");
    products = res.data.map((product) => ({
      ...product,
      blackCamera: product.backCamera ?? product.blackCamera,
      img: product.img ?? product.image,
      desc: product.desc ?? product.description,
      type: String(product.type ?? "").trim().toLowerCase(),
    }));
    render();
    loadError.hidden = true;
    $("btnRetry").hidden = true;
  } catch (err) {
    if (request !== loadRequest) return;
    console.error(err);
    loadError.textContent = "Không tải được danh sách mới. Dữ liệu đang hiển thị có thể đã cũ.";
    loadError.hidden = false;
    $("btnRetry").hidden = false;
  } finally {
    if (request === loadRequest) setLoading(false);
  }
}

// Lọc (tìm kiếm) + sắp xếp trên bản sao, không làm hỏng mảng gốc
function getVisibleProducts() {
  let list = [...products];

  if (keyword) {
    const k = normalizeText(keyword);
    list = list.filter((p) => normalizeText(p.name).includes(k));
  }

  if (sortOrder === "asc") {
    list.sort((a, b) => Number(a.price) - Number(b.price));
  } else if (sortOrder === "desc") {
    list.sort((a, b) => Number(b.price) - Number(a.price));
  }
  return list;
}

function render() {
  const list = getVisibleProducts();

  tbody.innerHTML = list
    .map(
      (p) => `
      <tr>
        <td data-label="ID">${escapeHtml(p.id)}</td>
        <td data-label="Hình"><img class="thumb" src="${escapeHtml(p.img)}" alt="${escapeHtml(p.name)}" onerror="this.style.visibility='hidden'" /></td>
        <td data-label="Tên"><strong>${escapeHtml(p.name)}</strong></td>
        <td data-label="Giá" class="price">${formatPrice(p.price)}</td>
        <td data-label="Màn hình">${escapeHtml(p.screen)}</td>
        <td data-label="Camera sau">${escapeHtml(p.blackCamera)}</td>
        <td data-label="Camera trước">${escapeHtml(p.frontCamera)}</td>
        <td data-label="Loại"><span class="badge badge--${escapeHtml(p.type)}">${escapeHtml(p.type)}</span></td>
        <td data-label="Mô tả" class="desc">${escapeHtml(p.desc)}</td>
        <td data-label="Thao tác" class="actions">
          <button class="btn btn--sm btn--warning" data-action="edit" data-id="${escapeHtml(p.id)}">Sửa</button>
          <button class="btn btn--sm btn--danger" data-action="delete" data-id="${escapeHtml(p.id)}">Xóa</button>
        </td>
      </tr>`
    )
    .join("");

  $("emptyState").classList.toggle("hidden", list.length > 0);
  $("resultInfo").textContent = `Hiển thị ${list.length} / ${products.length} sản phẩm`;
}

// Event delegation cho nút Sửa / Xóa
tbody.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = btn.dataset.id;
  if (btn.dataset.action === "edit") openEditModal(id);
  if (btn.dataset.action === "delete") openConfirmDelete(id);
});

// =====================================================
// 2. THÊM / CẬP NHẬT
// =====================================================
function openModal() { $("modal").classList.remove("hidden"); document.body.classList.add("no-scroll"); }
function closeModal() { $("modal").classList.add("hidden"); document.body.classList.remove("no-scroll"); }

function clearErrors() {
  FIELDS.forEach((f) => {
    $("err-" + f).textContent = "";
    $(f).classList.remove("input--invalid");
  });
}

function showErrors(errors) {
  clearErrors();
  Object.keys(errors).forEach((f) => {
    $("err-" + f).textContent = errors[f];
    $(f).classList.add("input--invalid");
  });
  // focus vào ô lỗi đầu tiên
  const first = FIELDS.find((f) => errors[f]);
  if (first) $(first).focus();
}

function openAddModal() {
  if ($("btnSubmit").disabled || $("btnConfirmDelete").disabled) return;
  editingId = null;
  $("productForm").reset();
  clearErrors();
  $("modalTitle").textContent = "Thêm sản phẩm";
  $("btnSubmit").textContent = "Thêm";
  openModal();
}

function openEditModal(id) {
  if ($("btnSubmit").disabled || $("btnConfirmDelete").disabled) return;
  const p = products.find((item) => String(item.id) === String(id));
  if (!p) return;
  editingId = p.id;
  clearErrors();
  FIELDS.forEach((f) => ($(f).value = p[f] ?? ""));
  $("modalTitle").textContent = "Cập nhật sản phẩm";
  $("btnSubmit").textContent = "Cập nhật";
  openModal();
}

function getFormData() {
  const data = {};
  FIELDS.forEach((f) => (data[f] = $(f).value.trim()));
  return data;
}

async function handleSubmit(e) {
  e.preventDefault();
  const btn = $("btnSubmit");
  if (btn.disabled) return;

  const data = getFormData();
  const errors = Validator.validate(data);
  if (Object.keys(errors).length > 0) {
    showErrors(errors);
    return;
  }
  clearErrors();

  // Tạo đối tượng Product từ dữ liệu form
  const product = new Product(
    data.name,
    Number(data.price),
    data.screen,
    data.blackCamera,
    data.frontCamera,
    data.img,
    data.desc,
    data.type
  );

  btn.disabled = true;
  try {
    if (editingId === null) {
      await service.create(product);
      showToast("Thêm sản phẩm thành công!");
    } else {
      await service.update(editingId, product);
      showToast("Cập nhật sản phẩm thành công!");
    }
    await fetchProducts();
  } catch (err) {
    console.error(err);
    showToast("Có lỗi xảy ra, vui lòng thử lại!", "error");
    return;
  } finally {
    btn.disabled = false;
  }
  closeModal();
}

// =====================================================
// 3. XÓA
// =====================================================
function openConfirmDelete(id) {
  if ($("btnSubmit").disabled || $("btnConfirmDelete").disabled) return;
  const p = products.find((item) => String(item.id) === String(id));
  if (!p) return;
  deletingId = p.id;
  $("confirmText").textContent = `Bạn có chắc muốn xóa sản phẩm "${p.name}" không?`;
  $("confirmModal").classList.remove("hidden");
}

function closeConfirm() {
  $("confirmModal").classList.add("hidden");
  deletingId = null;
}

async function handleDelete() {
  const btn = $("btnConfirmDelete");
  if (deletingId === null || btn.disabled) return;
  btn.disabled = true;
  try {
    await service.remove(deletingId);
    showToast("Đã xóa sản phẩm!");
    await fetchProducts();
  } catch (err) {
    console.error(err);
    showToast("Xóa thất bại, vui lòng thử lại!", "error");
    return;
  } finally {
    btn.disabled = false;
  }
  closeConfirm();
}

// =====================================================
// 4. TOAST
// =====================================================
let toastTimer;
function showToast(message, type = "success") {
  const t = $("toast");
  t.textContent = message;
  t.className = `toast toast--${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add("hidden"), 2800);
}

// =====================================================
// 5. GẮN SỰ KIỆN
// =====================================================
$("btnAdd").addEventListener("click", openAddModal);
$("productForm").addEventListener("submit", handleSubmit);
$("btnConfirmDelete").addEventListener("click", handleDelete);
$("btnRetry").addEventListener("click", fetchProducts);

// Tìm kiếm theo tên (gõ tới đâu lọc tới đó)
$("searchInput").addEventListener("input", (e) => {
  keyword = e.target.value;
  render();
});

// Sắp xếp theo giá
$("sortSelect").addEventListener("change", (e) => {
  sortOrder = e.target.value;
  render();
});

// Đóng modal
document.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", () => {
  if (!$("btnSubmit").disabled) closeModal();
}));
document.querySelectorAll("[data-close-confirm]").forEach((el) => el.addEventListener("click", () => {
  if (!$("btnConfirmDelete").disabled) closeConfirm();
}));
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!$("btnSubmit").disabled) closeModal();
  if (!$("btnConfirmDelete").disabled) closeConfirm();
});

// Xóa thông báo lỗi khi người dùng nhập lại
FIELDS.forEach((f) => {
  $(f).addEventListener("input", () => {
    $("err-" + f).textContent = "";
    $(f).classList.remove("input--invalid");
  });
});

// Khởi chạy
fetchProducts();
