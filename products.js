import axios from './vendor/axios.min.js';
import { Products, isValidProduct, parseProductImage, productPayload } from './api/product-model.js';
import './products-config.js';

export { Products };
export const brandNames = { samsung: 'Samsung', iphone: 'iPhone' };
export const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

const endpoint = (import.meta.env?.VITE_PRODUCTS_API_URL?.trim() || globalThis.PRODUCTS_API_URL ||
  (import.meta.env?.DEV ? '/api/products' : ''))
  .replace(/\/+$/, '');

export function productImageUrl(value) {
  const image = parseProductImage(value, document.baseURI);
  if (!image) return null;
  if (!value.startsWith('/images/')) return image.href;
  const base = new URL(import.meta.env?.BASE_URL ?? './public/', document.baseURI);
  return new URL(value.slice(1), base).href;
}
async function request(method, id, data) {
  if (!endpoint) throw new Error('Chưa cấu hình URL MockAPI sản phẩm.');
  const url = id === undefined ? endpoint : endpoint + '/' + encodeURIComponent(id);

  try {
    const response = await axios({
      method,
      url,
      data: data === undefined ? undefined : productPayload(data),
      timeout: 10000,
      headers: { Accept: 'application/json' },
    });
    return response.data;
  } catch (error) {
    const response = error.response;
    const message = typeof response?.data?.message === 'string' ? response.data.message : null;
    throw new Error(message ?? (response
      ? 'API sản phẩm trả về lỗi ' + response.status + '.'
      : 'Không thể kết nối với API sản phẩm.'), { cause: error });
  }
}

export const productApi = {
  async list() {
    const records = await request('GET');
    if (!Array.isArray(records)) throw new Error('API trả về danh sách sản phẩm không hợp lệ.');
    return records
      .map(record => new Products(record ?? {}))
      .filter(product => product.id && isValidProduct(product));
  },
  create: product => request('POST', undefined, product),
  update: (id, product) => request('PUT', id, product),
  remove: id => request('DELETE', id),
};
