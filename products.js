import { Products, isValidProduct, parseProductImage, productPayload } from './api/product-model.js';

export { Products };

const endpoint = (import.meta.env?.VITE_PRODUCTS_API_URL?.trim() || '/api/products')
  .replace(/\/+$/, '');

export function productImageUrl(value) {
  const image = parseProductImage(value, document.baseURI);
  if (!image) return null;
  if (!value.startsWith('/images/')) return image.href;
  const base = new URL(import.meta.env?.BASE_URL ?? './', document.baseURI);
  return new URL(value.slice(1), base).href;
}
async function request(method, id, data) {
  const url = id === undefined ? endpoint : endpoint + '/' + encodeURIComponent(id);
  const options = {
    method,
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10000),
  };
  if (data !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(productPayload(data));
  }

  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    throw new Error('Không thể kết nối với API sản phẩm.', { cause: error });
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const message = typeof body?.message === 'string' ? body.message : null;
    throw new Error(message ?? 'API sản phẩm trả về lỗi ' + response.status + '.');
  }

  if (method === 'GET' && response.status !== 204) return response.json();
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
