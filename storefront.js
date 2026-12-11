import { productApi, productImageUrl, Products } from './products.js';

const cartKey = 'nova-mobile-cart';
const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
const productList = document.querySelector('#product-list');
const productTemplate = document.querySelector('#product-template');
const catalogStatus = document.querySelector('#catalog-status');
const retryProducts = document.querySelector('#retry-products');
const filter = document.querySelector('#product-filter');
const cartDialog = document.querySelector('#cart-dialog');
const cartItems = document.querySelector('#cart-items');
const checkout = document.querySelector('#checkout');
const checkoutAvailability = document.querySelector('#checkout-availability');
const checkoutStatus = document.querySelector('#checkout-status');
const announcement = document.querySelector('#cart-announcement');

class CartItem {
  constructor(product, quantity = 1) {
    this.product = product;
    this.quantity = quantity;
  }
}

let products = [];
let cart = readCart();
let catalogReady = false;

function readCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(cartKey) ?? '[]');
    if (Array.isArray(savedCart)) {
      return savedCart
        .filter((item) => item?.product?.id != null && Number.isSafeInteger(item.quantity) && item.quantity > 0)
        .map(({ product, quantity }) => new CartItem(new Products(product), quantity));
    }
  } catch {
    announcement.textContent = 'Không thể khôi phục giỏ hàng đã lưu.';
  }
  return [];
}

function updateCart(focus) {
  let message = '';
  try {
    localStorage.setItem(cartKey, JSON.stringify(cart));
  } catch {
    message = 'Không thể lưu giỏ hàng cho lần truy cập sau.';
  }
  renderCart(focus);
  return message;
}

function addToCart(product) {
  const item = cart.find(({ product: current }) => current.id === product.id);
  if (item) {
    item.product = product;
    item.quantity += 1;
  } else {
    cart.push(new CartItem(product));
  }
  const storageMessage = updateCart();
  announcement.textContent = [`Đã thêm ${product.name}. Giỏ hàng có ${cartCount()} sản phẩm.`, storageMessage]
    .filter(Boolean)
    .join(' ');
}

function cartCount() {
  return cart.reduce((count, { quantity }) => count + quantity, 0);
}

function renderProducts() {
  const filtered = products.filter(({ type }) => !filter.value || type === filter.value);
  productList.replaceChildren();
  catalogStatus.textContent = filtered.length ? '' : 'Không có sản phẩm phù hợp.';

  for (const product of filtered) {
    const card = productTemplate.content.cloneNode(true);
    const image = card.querySelector('img');
    const imageWrap = image.parentElement;
    const useFallback = () => {
      image.remove();
      imageWrap.textContent = 'Chưa có ảnh';
    };
    const imageUrl = productImageUrl(product.img);
    if (imageUrl) {
      image.addEventListener('error', useFallback, { once: true });
      image.src = imageUrl;
    } else {
      useFallback();
    }
    card.querySelector('.product-brand').textContent = product.type === 'samsung' ? 'Samsung' : 'iPhone';
    card.querySelector('h3').textContent = product.name;
    const description = card.querySelector('.product-description');
    description.textContent = product.desc;
    description.hidden = !product.desc;

    const specs = card.querySelector('.product-specs');
    for (const [label, value] of [
      ['Màn hình', product.screen],
      ['Camera sau', product.backCamera],
      ['Camera trước', product.frontCamera],
    ]) {
      if (!value) continue;
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = label;
      detail.textContent = value;
      specs.append(term, detail);
    }

    card.querySelector('.product-price').textContent = currency.format(product.price);
    const add = card.querySelector('button');
    add.setAttribute('aria-label', `Thêm ${product.name} vào giỏ`);
    add.addEventListener('click', () => addToCart(product));
    productList.append(card);
  }
}

async function loadProducts() {
  catalogReady = false;
  updateCheckoutAvailability();
  retryProducts.hidden = true;
  filter.disabled = true;
  catalogStatus.textContent = 'Đang tải sản phẩm…';
  try {
    products = await productApi.list();
    catalogReady = true;
    if (cart.length) {
      const productsById = new Map(products.map(product => [product.id, product]));
      const previousCount = cart.length;
      let priceChanged = false;
      cart = cart.filter(item => {
        const product = productsById.get(item.product.id);
        if (!product) return false;
        if (product.price !== item.product.price) priceChanged = true;
        item.product = product;
        return true;
      });
      const storageMessage = updateCart();
      announcement.textContent = [
        cart.length < previousCount && 'Đã bỏ sản phẩm không còn bán khỏi giỏ hàng.',
        priceChanged && 'Đã cập nhật giá sản phẩm trong giỏ hàng.',
        storageMessage,
      ].filter(Boolean).join(' ');
    }
    updateCheckoutAvailability();
    filter.disabled = false;
    renderProducts();
  } catch (error) {
    catalogReady = false;
    updateCheckoutAvailability();
    catalogStatus.textContent = error.message || 'Không tải được danh sách sản phẩm.';
    retryProducts.hidden = false;
  }
}

function cartButton(action, text, productName) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.action = action;
  button.textContent = text;
  button.setAttribute('aria-label', `${action} ${productName}`);
  return button;
}

function updateCheckoutAvailability() {
  checkout.disabled = !catalogReady || cart.length === 0;
  checkoutAvailability.hidden = catalogReady || cart.length === 0;
}

function renderCart(focus) {
  document.querySelector('#cart-count').textContent = cartCount();
  document.querySelector('#cart-empty').hidden = cart.length > 0;
  document.querySelector('#cart-table-wrap').hidden = cart.length === 0;
  updateCheckoutAvailability();
  let total = 0;
  let focusButton;
  cartItems.replaceChildren();

  for (const { product, quantity } of cart) {
    const lineTotal = product.price * quantity;
    total += lineTotal;
    const row = cartItems.insertRow();
    row.dataset.productId = product.id;
    const name = document.createElement('th');
    name.scope = 'row';
    name.textContent = product.name;
    row.append(name);
    const quantityCell = row.insertCell();
    const controls = document.createElement('div');
    controls.className = 'cart-quantity';
    const decrease = cartButton('Giảm số lượng', '−', product.name);
    const increase = cartButton('Tăng số lượng', '+', product.name);
    const remove = cartButton('Xóa', 'Xóa', product.name);
    const amount = document.createElement('span');
    amount.textContent = quantity;
    decrease.disabled = quantity === 1;
    controls.append(decrease, amount, increase);
    quantityCell.append(controls);
    row.insertCell().textContent = currency.format(lineTotal);
    row.insertCell().append(remove);
    if (focus?.id === row.dataset.productId) {
      const next = [decrease, increase, remove].find((button) => button.dataset.action === focus.action);
      focusButton = next?.disabled ? increase : next;
    }
  }

  document.querySelector('#cart-total').textContent = currency.format(total);
  if (focus) (focusButton ?? cartDialog.querySelector('form button')).focus();
}

document.querySelector('#open-cart').addEventListener('click', () => {
  checkoutStatus.textContent = '';
  cartDialog.showModal();
});

cartItems.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const id = button.closest('tr').dataset.productId;
  const index = cart.findIndex(({ product }) => product.id === id);
  if (index < 0) return;
  const item = cart[index];
  const action = button.dataset.action;
  if (action === 'Xóa') cart.splice(index, 1);
  if (action === 'Giảm số lượng' && item.quantity > 1) item.quantity -= 1;
  if (action === 'Tăng số lượng') item.quantity += 1;
  checkoutStatus.textContent = updateCart({ id, action });
});

checkout.addEventListener('click', () => {
  if (checkout.disabled) return;
  cart = [];
  const storageMessage = updateCart();
  checkoutStatus.textContent = ['Đã hoàn tất thanh toán.', storageMessage].filter(Boolean).join(' ');
  cartDialog.querySelector('form button').focus();
});

filter.addEventListener('change', renderProducts);
retryProducts.addEventListener('click', loadProducts);
renderCart();
loadProducts();
