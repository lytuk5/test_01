export class Products {
  constructor(data = {}) {
    this.id = String(data.id ?? '');
    this.name = String(data.name ?? '').trim();
    this.price = Number(data.price);
    this.screen = String(data.screen ?? '').trim();
    this.backCamera = String(data.backCamera ?? data.blackCamera ?? '').trim();
    this.frontCamera = String(data.frontCamera ?? '').trim();
    this.img = String(data.img ?? data.image ?? '').trim();
    this.desc = String(data.desc ?? data.description ?? '').trim();
    this.type = String(data.type ?? '').trim().toLowerCase();
  }
}

export function isValidProduct({ name, price, type }) {
  return Boolean(name) && Number.isSafeInteger(price) && price > 0 &&
    (type === 'iphone' || type === 'samsung');
}

export function productPayload(data) {
  const { id, ...fields } = new Products(data);
  return { ...fields, blackCamera: fields.backCamera };
}

export function parseProductImage(value, base) {
  if (!value || value.startsWith('//') || value.includes('\\')) return null;
  try {
    const url = value.startsWith('/') ? new URL(value, base) : new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}
