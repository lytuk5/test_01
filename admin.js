import { productApi, productImageUrl } from './products.js';

const addButton = document.querySelector('#add-product');
const notice = document.querySelector('#admin-notice');
const listNotice = document.querySelector('#list-notice');
const retryButton = document.querySelector('#retry-products');
const search = document.querySelector('#search-product');
const sort = document.querySelector('#sort-price');
const count = document.querySelector('#product-count');
const table = document.querySelector('#product-table');
const rows = document.querySelector('#product-rows');
const productDialog = document.querySelector('#product-dialog');
const productForm = document.querySelector('#product-form');
const formHeading = document.querySelector('#form-heading');
const formError = document.querySelector('#form-error');
const saveButton = document.querySelector('#save-product');
const deleteDialog = document.querySelector('#delete-dialog');
const deleteForm = document.querySelector('#delete-form');
const deleteDescription = document.querySelector('#delete-description');
const deleteError = document.querySelector('#delete-error');
const deleteButton = document.querySelector('#confirm-delete');
const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
const brandNames = { samsung: 'Samsung', iphone: 'iPhone' };

let products = [];
let editingProduct;
let deletingProduct;

function showMessage(element, message) {
  element.textContent = message;
  element.hidden = !message;
}

function productRow(product) {
  const row = document.createElement('tr');
  row.innerHTML = `
    <th scope="row">
      <div class="admin-product">
        <span class="admin-thumbnail" aria-hidden="true"></span>
        <span class="admin-product-name"></span>
      </div>
    </th>
    <td data-label="Hãng"><span class="admin-brand-tag"></span></td>
    <td data-label="Giá bán" class="admin-price"></td>
    <td>
      <div class="admin-row-actions">
        <button class="admin-button" type="button">Sửa</button>
        <button class="admin-button admin-delete-link" type="button">Xóa</button>
      </div>
    </td>
  `;

  const src = productImageUrl(product.img);
  if (src) {
    const image = new Image();
    image.alt = '';
    image.loading = 'lazy';
    image.addEventListener('error', () => image.remove(), { once: true });
    image.src = src;
    row.querySelector('.admin-thumbnail').append(image);
  }

  row.querySelector('.admin-product-name').textContent = product.name;
  row.querySelector('.admin-brand-tag').textContent = brandNames[product.type] ?? '—';
  row.querySelector('.admin-price').textContent = currency.format(product.price);
  const [edit, remove] = row.querySelectorAll('button');
  edit.setAttribute('aria-label', `Sửa ${product.name}`);
  remove.setAttribute('aria-label', `Xóa ${product.name}`);
  edit.addEventListener('click', () => openEditor(product));
  remove.addEventListener('click', () => openDelete(product));
  return row;
}

function renderProducts() {
  const query = search.value.trim().toLocaleLowerCase('vi');
  const visible = products.filter(({ name }) => name.toLocaleLowerCase('vi').includes(query));
  if (sort.value === 'asc') visible.sort((a, b) => a.price - b.price);
  if (sort.value === 'desc') visible.sort((a, b) => b.price - a.price);
  rows.replaceChildren(...visible.map(productRow));
  table.hidden = !visible.length;
  count.textContent = query ? `${visible.length} / ${products.length} sản phẩm` : `${products.length} sản phẩm`;
  showMessage(listNotice, visible.length ? '' : 'Không tìm thấy sản phẩm.');
}

async function loadProducts() {
  addButton.disabled = true;
  search.disabled = true;
  sort.disabled = true;
  retryButton.hidden = true;
  table.hidden = true;
  showMessage(listNotice, 'Đang tải sản phẩm…');
  try {
    products = await productApi.list();
    renderProducts();
    search.disabled = false;
    sort.disabled = false;
    addButton.disabled = false;
  } catch (error) {
    count.textContent = '';
    showMessage(listNotice, error.message || 'Không tải được danh sách sản phẩm. Vui lòng thử lại.');
    retryButton.hidden = false;
  }
}

function openEditor(product) {
  editingProduct = product;
  productForm.reset();
  showMessage(formError, '');
  formHeading.textContent = product ? 'Sửa sản phẩm' : 'Thêm sản phẩm';
  if (product) {
    for (const field of productForm.querySelectorAll('[name]')) {
      field.value = product[field.name] ?? '';
    }
  }
  productDialog.showModal();
}

function openDelete(product) {
  deletingProduct = product;
  deleteDescription.textContent = `Bạn muốn xóa “${product.name}” khỏi danh sách?`;
  showMessage(deleteError, '');
  deleteDialog.showModal();
}

function setBusy(dialog, busy) {
  dialog.querySelectorAll('button, input, select, textarea').forEach((control) => {
    control.disabled = busy;
  });
}

for (const dialog of [productDialog, deleteDialog]) {
  dialog.querySelectorAll('[data-close]').forEach((button) => {
    button.addEventListener('click', () => dialog.close());
  });
  dialog.addEventListener('cancel', (event) => {
    if (dialog.querySelector('[type="submit"]').disabled) event.preventDefault();
  });
}

productForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries([...new FormData(productForm)].map(([key, value]) => [key, value.trim()]));
  if (Object.values(data).some((value) => !value)) {
    showMessage(formError, 'Vui lòng điền đầy đủ thông tin sản phẩm.');
    return;
  }
  if (!productImageUrl(data.img)) {
    showMessage(formError, 'Nhập URL ảnh HTTP(S) hoặc đường dẫn bắt đầu bằng dấu /.');
    productForm.elements.img.focus();
    return;
  }

  const productBeingEdited = editingProduct;
  setBusy(productDialog, true);
  saveButton.textContent = 'Đang lưu…';
  showMessage(formError, '');
  try {
    if (productBeingEdited) {
      await productApi.update(productBeingEdited.id, data);
    } else {
      await productApi.create(data);
    }
    productDialog.close();
    showMessage(notice, productBeingEdited ? 'Đã cập nhật sản phẩm.' : 'Đã thêm sản phẩm.');
    await loadProducts();
  } catch {
    showMessage(formError, 'Không lưu được sản phẩm. Vui lòng thử lại.');
  } finally {
    setBusy(productDialog, false);
    saveButton.textContent = 'Lưu sản phẩm';
  }
});

deleteForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  setBusy(deleteDialog, true);
  deleteButton.textContent = 'Đang xóa…';
  showMessage(deleteError, '');
  try {
    await productApi.remove(deletingProduct.id);
    deleteDialog.close();
    showMessage(notice, 'Đã xóa sản phẩm.');
    await loadProducts();
  } catch {
    showMessage(deleteError, 'Không xóa được sản phẩm. Vui lòng thử lại.');
  } finally {
    setBusy(deleteDialog, false);
    deleteButton.textContent = 'Xóa sản phẩm';
  }
});

addButton.addEventListener('click', () => openEditor());
retryButton.addEventListener('click', loadProducts);
search.addEventListener('input', renderProducts);
sort.addEventListener('change', renderProducts);
loadProducts();
