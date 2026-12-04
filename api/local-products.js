import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { isValidProduct, parseProductImage, productPayload } from './product-model.js';

const seed = JSON.parse(readFileSync(new URL('./seed-products.json', import.meta.url), 'utf8').replace(/^\uFEFF/, ''));
const route = /^\/api\/products(?:\/([^/]+))?\/?$/;

function reply(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

async function readProduct(req) {
  let bytes = 0;
  const chunks = [];
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes <= 32768) chunks.push(chunk);
  }
  if (bytes > 32768) return null;
  try {
    const raw = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const product = productPayload(raw);
    const imageUrl = parseProductImage(product.img, 'http://localhost');
    return isValidProduct(product) && imageUrl ? product : null;
  } catch {
    return null;
  }
}

export default function localProducts() {
  function mount(server) {
    const directory = resolve(server.config.root, '.data');
    const filename = resolve(directory, 'products.json');

    function load() {
      try {
        return JSON.parse(readFileSync(filename, 'utf8'));
      } catch (error) {
        if (error.code === 'ENOENT') return seed.map(product => ({ ...product }));
        throw error;
      }
    }

    function save(products) {
      mkdirSync(directory, { recursive: true });
      const temporary = resolve(directory, 'products-' + randomUUID() + '.tmp');
      writeFileSync(temporary, JSON.stringify(products, null, 2) + '\n');
      renameSync(temporary, filename);
    }

    server.middlewares.use(async (req, res, next) => {
      const match = req.url?.split('?')[0].match(route);
      if (!match) return next();

      const { method } = req;
      const hasId = Boolean(match[1]);
      const allowed = hasId ? ['GET', 'PUT', 'DELETE'] : ['GET', 'POST'];
      if (!allowed.includes(method)) {
        res.setHeader('Allow', allowed.join(', '));
        return reply(res, 405, { message: 'Phương thức không được hỗ trợ.' });
      }

      let id;
      try {
        id = hasId ? decodeURIComponent(match[1]) : undefined;
      } catch {
        return reply(res, 400, { message: 'Mã sản phẩm không hợp lệ.' });
      }

      try {
        const writesProduct = method === 'POST' || method === 'PUT';
        const payload = writesProduct ? await readProduct(req) : null;
        if (writesProduct && !payload) return reply(res, 400, { message: 'Dữ liệu sản phẩm không hợp lệ.' });

        // Keep the read, mutation and replacement synchronous to serialize local writes.
        const products = load();
        const index = hasId ? products.findIndex(product => product.id === id) : -1;
        if (hasId && index < 0) return reply(res, 404, { message: 'Không tìm thấy sản phẩm.' });

        if (method === 'GET') return reply(res, 200, hasId ? products[index] : products);

        if (method === 'POST') {
          const product = { ...payload, id: randomUUID() };
          products.push(product);
          save(products);
          return reply(res, 201, product);
        }

        if (method === 'PUT') {
          products[index] = { ...payload, id };
          save(products);
          return reply(res, 200, products[index]);
        }

        const [removed] = products.splice(index, 1);
        save(products);
        return reply(res, 200, removed);
      } catch (error) {
        server.config.logger.error(error.message);
        return reply(res, 500, { message: 'Máy chủ chưa thể xử lý sản phẩm.' });
      }
    });
  }

  return {
    name: 'local-products',
    configureServer: mount,
    configurePreviewServer: mount,
  };
}
