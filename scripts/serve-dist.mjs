import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('dist');
const port = Number(process.argv[2] || process.env.PORT || 5173);
const types = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

const readAsset = async (requestUrl) => {
  const pathname = decodeURIComponent(new URL(requestUrl, `http://127.0.0.1:${port}`).pathname);
  const candidate = path.join(root, pathname === '/' ? 'index.html' : pathname);
  if (!candidate.startsWith(root)) return null;

  try {
    return { file: candidate, body: await readFile(candidate) };
  } catch {
    const fallback = path.join(root, 'index.html');
    return { file: fallback, body: await readFile(fallback) };
  }
};

createServer(async (request, response) => {
  try {
    const asset = await readAsset(request.url || '/');
    if (!asset) {
      response.writeHead(403);
      response.end('Forbidden');
      return;
    }
    response.writeHead(200, {
      'content-type': types[path.extname(asset.file)] || 'application/octet-stream',
    });
    response.end(asset.body);
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`GIGA static preview: http://127.0.0.1:${port}`);
});

setInterval(() => {}, 1000);
