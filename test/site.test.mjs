
import assert from 'node:assert/strict';
import { stat, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { articles, nav, services } from '../src/content.mjs';
import { pages, render } from '../src/templates.mjs';

const routes = ['/', ...nav.map(([, path]) => path), '/contact', ...articles.map(article => '/insights/' + article.id), '/404'];
const dist = new URL('../dist/', import.meta.url);
const builtFile = path => new URL(path === '/' ? 'index.html' : path.slice(1) + '.html', dist);
const htmlByRoute = new Map(await Promise.all(routes.map(async path => [path, await readFile(builtFile(path), 'utf8')])));

test('Contact keeps a current-page indicator and an ivory label on a charcoal button', async () => {
  const html = htmlByRoute.get('/contact');
  assert.match(html, /class="button nav-contact" href="\/contact" aria-current="page"/);
  const cssPath = html.match(/<link rel="stylesheet" href="\/([^"]+)"/)[1];
  const css = await readFile(new URL(cssPath, dist), 'utf8');
  assert.match(css, /\.header nav > \.nav-contact\[aria-current\]\s*\{\s*color:\s*var\(--ivory\)/);
  assert.match(css, /\.button\s*\{[^}]+background:\s*var\(--ink\)/);
  const luminance = name => {
    const hex = css.match(new RegExp('--' + name + ': #([0-9a-f]{6})', 'i'))[1];
    const linear = hex.match(/../g).map(pair => Number.parseInt(pair, 16) / 255)
      .map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  };
  assert.ok((luminance('ivory') + 0.05) / (luminance('ink') + 0.05) >= 4.5);
});

test('each built page has unique metadata, accessible navigation and one main heading', () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const [route, html] of htmlByRoute) {
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<meta name="viewport"/);
    assert.match(html, /<nav id="site-nav" aria-label="Main">/);
    assert.match(html, /<a class="skip" href="#main">/);
    assert.equal((html.match(/<h1>/g) ?? []).length, 1, route);
    const title = html.match(/<title>(.*?)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert.ok(title && description, route);
    titles.add(title);
    descriptions.add(description);
  }
  assert.equal(titles.size, routes.length);
  assert.equal(descriptions.size, routes.length);
});

test('all internal page, fragment and asset links resolve', async () => {
  for (const [route, html] of htmlByRoute) {
    for (const [, target] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (!target.startsWith('/') && !target.startsWith('#')) continue;
      const url = new URL(target.replaceAll('&amp;', '&'), 'https://nexa.example' + route);
      if (url.pathname.startsWith('/assets/')) {
        assert.ok((await stat(new URL(url.pathname.slice(1), dist))).isFile());
      } else {
        const linked = htmlByRoute.get(url.pathname);
        assert.ok(linked, route + ' → ' + target);
        if (url.hash) assert.ok(linked.includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"'));
      }
    }
  }
  const catalogue = htmlByRoute.get('/services');
  for (const [id] of services) assert.ok(catalogue.includes('id="' + id + '"'));
});

test('unconfigured contact page offers email and uses no challenge script', () => {
  const contact = pages(null).find(page => page.path === '/contact');
  assert.match(contact.body, /mailto:contact\.nexa\.techx@gmail\.com/);
  assert.match(contact.body, /<form id="enquiry-form" action="\/api\/contact" method="post">/);
  assert.match(contact.body, /type="submit" disabled aria-describedby="form-status"/);
  assert.doesNotMatch(contact.body, /data-sitekey=/);
});

test('configured contact form exposes only its public key', () => {
  const page = pages({ siteKey: 'public-key', secret: 'private-secret', apiKey: 'private-api-key' }).find(page => page.path === '/contact');
  const html = render(page, { origin: 'https://nexa.example', indexable: true }, { icon: 'icon.png', css: 'site.css', script: 'site.js' });
  assert.match(html, /action="\/api\/contact"/);
  assert.match(html, /data-sitekey="public-key"/);
  assert.match(html, /data-size="compact"/);
  assert.match(html, /role="status" aria-live="polite" aria-atomic="true"/);
  assert.match(html, /type="submit" disabled/);
  assert.match(html, /rel="canonical" href="https:\/\/nexa\.example\/contact"/);
  assert.doesNotMatch(html, /private-secret|private-api-key/);
});
