import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { POST } from '../api/contact.js';

const types = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', txt: 'text/plain; charset=utf-8', xml: 'application/xml; charset=utf-8' };
const directory = new URL('../dist/', import.meta.url);
const [common, assets] = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8')).headers;

function setHeaders(outgoing, headers) {
  for (const { key, value } of headers) outgoing.setHeader(key, value);
}

export function createPreviewServer(contact = POST) {
  return createServer(async (incoming, outgoing) => {
    const origin = 'http://localhost:' + incoming.socket.localPort;
    setHeaders(outgoing, common.headers);
    try {
      const { pathname } = new URL(incoming.url, origin);
      if (pathname === '/api/contact') {
        const method = incoming.method;
        const request = new Request(new URL('/api/contact', origin), {
          method,
          headers: incoming.headers,
          ...(['GET', 'HEAD'].includes(method) ? {} : { body: Readable.toWeb(incoming), duplex: 'half' })
        });
        const response = await contact(request);
        outgoing.writeHead(response.status, Object.fromEntries(response.headers));
        if (method === 'HEAD') outgoing.end();
        else outgoing.end(Buffer.from(await response.arrayBuffer()));
        return;
      }
      if (!['GET', 'HEAD'].includes(incoming.method)) {
        outgoing.writeHead(405, { Allow: 'GET, HEAD' }).end();
        return;
      }

      const route = pathname.replace(/\/$/, '');
      const file = /^[\/a-z0-9.-]*$/.test(route) && !route.includes('..') && !route.includes('//')
        ? route === '' ? 'index.html' : route.includes('.') ? route.slice(1) : route.slice(1) + '.html'
        : '404.html';
      let status = file === '404.html' ? 404 : 200;
      let extension = file.split('.').at(-1);
      let body;
      try {
        body = await readFile(new URL(file, directory));
      } catch (error) {
        if (error.code !== 'ENOENT' && error.code !== 'EISDIR') throw error;
        status = 404;
        extension = 'html';
        body = await readFile(new URL('404.html', directory));
      }
      if (status === 200 && pathname.startsWith('/assets/')) setHeaders(outgoing, assets.headers);
      outgoing.writeHead(status, { 'Content-Type': types[extension] ?? 'application/octet-stream' });
      outgoing.end(incoming.method === 'HEAD' ? undefined : body);
    } catch (error) {
      console.error('Local preview request failed:', error.code ?? error.name);
      if (!outgoing.headersSent) outgoing.writeHead(500).end('Local preview could not serve the request. Run npm run build first.');
      else outgoing.destroy();
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createPreviewServer();
  server.listen(Number(process.env.PORT ?? 3000), 'localhost', () => {
    console.log('NEXA running at http://localhost:' + server.address().port);
  });
}
