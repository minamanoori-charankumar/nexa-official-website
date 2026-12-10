import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';
import { fileURLToPath } from 'node:url';
import { publicContactConfig } from '../src/contact-config.mjs';
import { escape, pages, render } from '../src/templates.mjs';
import { photoManifest, preparePhotos } from '../src/photos.mjs';

const localEnv = await readFile(new URL('../.env', import.meta.url), 'utf8').catch(error => {
  if (error.code !== 'ENOENT') throw error;
  return '';
});
const env = { ...parseEnv(localEnv), ...process.env };

function siteOrigin(value) {
  if (!value) return '';
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('SITE_URL must be a public HTTPS origin with no credentials, path, query or fragment.');
  }
  return url.origin;
}

const origin = siteOrigin(env.SITE_URL?.trim());
const indexable = Boolean(origin && env.SITE_INDEXABLE === 'true' && (!env.VERCEL_ENV || env.VERCEL_ENV === 'production'));
const site = { origin, indexable };
const config = publicContactConfig(env);
const output = new URL('../dist/', import.meta.url);

await rm(fileURLToPath(output), { recursive: true, force: true });
await mkdir(new URL('assets/', output), { recursive: true });

async function asset(source, filename, encoding) {
  const content = encoding
    ? Buffer.from(await readFile(new URL('../src/assets/' + source, import.meta.url), 'utf8'), encoding)
    : await readFile(new URL('../src/assets/' + source, import.meta.url));
  const hash = createHash('sha256').update(content).digest('hex').slice(0, 12);
  const [name, extension] = filename.split('.');
  const outputName = `${name}.${hash}.${extension}`;
  await writeFile(new URL('assets/' + outputName, output), content);
  return outputName;
}

const assets = {
  css: await asset('site.css', 'site.css'),
  script: await asset('site.js', 'site.js'),
  icon: await asset('favicon.base64', 'nexa.png', 'base64')
};

const photos = await preparePhotos(photoManifest, filename => asset('photos/' + filename, filename));
assets.social = { ...photos.home.fallback.at(-1), alt: photos.home.alt };
const entries = pages(config, photos);

for (const page of entries) {
  const target = page.path === '/' ? 'index.html' : page.path.slice(1) + '.html';
  const url = new URL(target, output);
  await mkdir(new URL('./', url), { recursive: true });
  await writeFile(url, render(page, site, assets));
}

const sitemap = indexable ? `Sitemap: ${origin}/sitemap.xml\n` : '';
await writeFile(new URL('robots.txt', output), 'User-agent: *\nAllow: /\n' + sitemap);
if (indexable) {
  const urls = entries.filter(page => page.path !== '/404').map(page => `<url><loc>${escape(origin + page.path)}</loc></url>`).join('\n');
  await writeFile(new URL('sitemap.xml', output), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
}
console.log(`Built ${entries.length} HTML pages. Contact form included. Online submission ${config ? 'requires Turnstile verification' : 'disabled (contact configuration incomplete)'}.${indexable ? ' Sitemap generated.' : ' Search indexing disabled.'}`);
