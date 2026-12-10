import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { pages, render } from '../src/templates.mjs';

const dist = new URL('../dist/', import.meta.url);
const assets = {
  css: 'site.css', script: 'site.js', icon: 'icon.png',
  social: { file: 'home.jpg', alt: 'Three people in a daylit workspace.', width: 1200, height: 800 }
};
const origin = 'https://nexa.example';

test('canonical sharing metadata uses the configured origin and an existing-format image', () => {
  for (const page of pages(null).filter(page => page.path !== '/404')) {
    const output = render(page, { origin, indexable: true }, assets);
    assert.ok(output.includes('rel="canonical" href="' + origin + page.path + '"'), page.path);
    assert.ok(output.includes('property="og:url" content="' + origin + page.path + '"'), page.path);
    assert.match(output, /property="og:image" content="https:\/\/nexa\.example\/assets\/home\.jpg"/);
    assert.match(output, /property="og:image:alt" content="Three people in a daylit workspace\."/);
  }
});

test('the organization record uses approved identity and only appears on the canonical home page', () => {
  for (const page of pages(null)) {
    const output = render(page, { origin, indexable: false }, assets);
    const record = output.match(/<script type="application\/ld\+json">(.*?)<\/script>/);
    if (page.path === '/') {
      assert.deepEqual(JSON.parse(record[1]), {
        '@context': 'https://schema.org', '@type': 'Organization', name: 'NEXA',
        url: origin + '/', slogan: 'Technology Without Limits.', email: 'contact.nexa.techx@gmail.com'
      });
    } else assert.equal(record, null, page.path);
    assert.match(output, /name="robots" content="noindex,follow"/);
  }
});

test('unconfigured sites and the 404 omit absolute social and canonical URLs', () => {
  for (const page of pages(null)) {
    const local = render(page, { origin: '', indexable: false }, assets);
    assert.doesNotMatch(local, /rel="canonical"|property="og:(url|image)"|application\/ld\+json/);
  }
  const output = render(pages(null).find(page => page.path === '/404'), { origin, indexable: true }, assets);
  assert.match(output, /name="robots" content="noindex,follow"/);
  assert.doesNotMatch(output, /rel="canonical"|property="og:(url|image)"/);
});

test('every generated route preserves the skip target and shows focus at the destination', async () => {
  const files = (await readdir(dist, { recursive: true })).filter(file => file.endsWith('.html'));
  assert.equal(files.length, 11);
  for (const file of files) {
    const page = await readFile(new URL(file, dist), 'utf8');
    assert.match(page, /<a class="skip" href="#main">Skip to content<\/a>/, file);
    assert.match(page, /<main id="main" tabindex="-1">/, file);
  }
  const css = (await readdir(new URL('assets/', dist))).find(file => /^site\..+\.css$/.test(file));
  assert.ok(css);
  const style = await readFile(new URL('assets/' + css, dist), 'utf8');
  assert.match(style, /#main:focus\s*\{[^}]*outline:\s*2px solid var\(--accent\)/);
});
