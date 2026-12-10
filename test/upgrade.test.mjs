import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';
import { photoManifest, preparePhotos } from '../src/photos.mjs';
import { pages } from '../src/templates.mjs';
import { bindMenu } from '../src/assets/site.js';
import { createPreviewServer } from '../scripts/serve.mjs';

const dist = new URL('../dist/', import.meta.url);
const html = name => readFile(new URL(name + '.html', dist), 'utf8');

test('About contains the four approved leadership profiles and initials', async () => {
  const about = await html('about');
  assert.equal((about.match(/class="leader-card"/g) ?? []).length, 4);
  for (const [initials, name, title] of [
    ['CM', 'Charan Kumar M', 'Founder'],
    ['TK', 'Teja K', 'Chief Executive Officer (CEO)'],
    ['VLS', 'V. Lohit Sai', 'Managing Director'],
    ['TG', 'T. Ganapathi', 'Chief Operating Officer (COO)']
  ]) {
    const profile = about.split('class="leader-card"').find(card => card.includes('<h3>' + name + '</h3>'));
    assert.ok(profile, name);
    assert.ok(profile.includes('aria-hidden="true">' + initials));
    assert.ok(profile.includes('<p>' + title + '</p>'));
  }
  assert.doesNotMatch(about, /Team profiles are forthcoming/);
});

test('the proposal is linked from Home and explains the seven roles and oversight', async () => {
  const [home, lab] = await Promise.all([html('index'), html('ai-lab')]);
  assert.match(home, /href="\/ai-lab#multi-agent-intelligence"/);
  assert.match(lab, /id="multi-agent-intelligence"/);
  assert.match(lab, /Proposed research and development initiative/);
  for (const role of ['Orchestrator', 'Research', 'Engineering', 'Security', 'QA', 'Data', 'Reviewer']) {
    assert.ok(lab.includes('<dt>' + role + ' Agent</dt>'), role);
  }
  assert.match(lab, /<ol class="architecture-flow">/);
  assert.match(lab, /Build a secure audit-log export/);
  for (const term of ['Next.js', 'TypeScript', 'PostgreSQL', 'background job queue', 'human approval', 'cost monitoring']) {
    assert.ok(lab.includes(term), term);
  }
  assert.doesNotMatch(lab, /ollama|\/api\/contact/i);
});

test('verified Workspace links remain intact and unavailable captures are labelled', async () => {
  for (const route of ['products', 'projects']) {
    const page = await html(route);
    assert.match(page, /href="https:\/\/nexa-two-gray\.vercel\.app\/"/);
    assert.match(page, /Official screenshot pending/);
    assert.doesNotMatch(page, /product-art|hero-visual|sculpture/);
    assert.doesNotMatch(page, /<picture>/);
  }
});

test('photo rendering keeps urgent Home loading and lazy below-fold responsive fallbacks', async () => {
  const home = await html('index');
  assert.match(home, /<img[^>]+fetchpriority="high"/);
  assert.doesNotMatch(home, /<img[^>]+loading="lazy"/);
  for (const [route, count] of [['about', 1], ['services', 2], ['ai-lab', 1], ['insights', 1], ['contact', 1]]) {
    const page = await html(route);
    assert.equal((page.match(/<img[^>]+loading="lazy"/g) ?? []).length, count, route);
  }
});

test('generated public HTML contains no image-production labels or photo captions', async () => {
  const entries = await readdir(dist, { recursive: true });
  const htmlFiles = entries.filter(entry => entry.endsWith('.html'));
  assert.ok(htmlFiles.length, 'Expected generated public pages');
  const label = /\b(?:photographic\s+illustration|illustrative\s+photograph|(?:ai[-\s]+)?generated\s+for\s+nexa)\b/i;
  for (const file of htmlFiles) {
    const page = await readFile(new URL(file, dist), 'utf8');
    assert.ok(!label.test(page), 'Image-production label found in ' + file);
    for (const [, figure] of page.matchAll(/<figure class="editorial-photo[^"]*"[^>]*>([\s\S]*?)<\/figure>/gi)) {
      assert.ok(!/<figcaption\b/i.test(figure), 'Photo caption found in ' + file);
    }
  }
});

test('each photo candidate is local, served as the declared format and has an accessible fallback', async () => {
  assert.equal(Object.keys(photoManifest).length, 7);
  for (const route of ['index', 'about', 'services', 'ai-lab', 'insights', 'contact']) {
    const page = await html(route);
    for (const [, tag] of page.matchAll(/(<img [^>]+>)/g)) {
      assert.match(tag, /alt="[^"]{10,}"/);
      assert.match(tag, /width="[1-9]\d*" height="[1-9]\d*"/);
      assert.match(tag, /sizes="[^"]+"/);
    }
    for (const [, srcset] of page.matchAll(/srcset="([^"]+)"/g)) {
      const variants = srcset.split(', ');
      assert.ok(variants.length >= 2, route);
      for (const variant of variants) {
        const match = variant.match(/^\/(assets\/[a-z0-9-]+\.[a-f0-9]{12}\.(jpg|webp)) [1-9]\d*w$/);
        assert.ok(match, variant);
        const bytes = await readFile(new URL(match[1], dist));
        assert.ok(bytes.length < 330_000, match[1]);
        if (match[2] === 'jpg') assert.equal(bytes.subarray(0, 3).toString('hex'), 'ffd8ff');
        else assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
      }
    }
  }
});

test('unavailable declared photos fail the build clearly and absent optional visuals retain useful content', async () => {
  const sample = { alt: 'A workplace illustration.', credit: 'Fixture', license: 'Test fixture',
    kind: 'illustration', variants: [{ file: 'example.jpg', width: 100, height: 50 }] };
  await assert.rejects(preparePhotos({ home: sample }, async () => { throw new Error('missing file'); }),
    /Cannot prepare photo home: example\.jpg/);
  await assert.rejects(preparePhotos({ workspace: sample }, async () => 'example.jpg'),
    /invalid provenance/);
  const home = pages(null).find(page => page.path === '/');
  assert.doesNotMatch(home.body, /<picture>|hero-visual/);
  assert.match(home.body, /Technology/);
});

test('preview serves WebP and JPEG with correct media types and a real missing-photo status', async t => {
  const server = createPreviewServer().listen(0, 'localhost');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const base = 'http://localhost:' + server.address().port;
  const home = await fetch(base).then(response => response.text());
  for (const [extension, type] of [['webp', 'image/webp'], ['jpg', 'image/jpeg']]) {
    const [, asset] = home.match(new RegExp('(/assets/home-\\d+\\.[a-f0-9]{12}\\.' + extension + ')'));
    const result = await fetch(base + asset);
    assert.equal(result.status, 200);
    assert.equal(result.headers.get('Content-Type'), type);
    assert.match(result.headers.get('Cache-Control'), /immutable/);
    assert.ok((await result.arrayBuffer()).byteLength > 1000);
  }
  const missing = await fetch(base + '/assets/photo-that-is-missing.webp');
  assert.equal(missing.status, 404);
  assert.doesNotMatch(missing.headers.get('Cache-Control') ?? '', /immutable/);
  await missing.text();
});

test('mobile menu closes on Escape, restores focus and remains visible at desktop widths', () => {
  const attributes = new Map();
  const controls = {};
  const symbol = {};
  const doc = { addEventListener(event, handler) { controls[event] = handler; } };
  const firstLink = { focus() { doc.activeElement = firstLink; } };
  const navigation = { contains: node => node === firstLink, querySelector: () => firstLink };
  const toggle = {
    setAttribute: (key, value) => attributes.set(key, value),
    getAttribute: key => attributes.get(key),
    querySelector: () => symbol,
    addEventListener(event, handler) { controls[event] = handler; },
    focus() { doc.activeElement = toggle; }
  };
  doc.querySelector = selector => selector === '#site-nav' ? navigation : toggle;
  const breakpoint = { matches: true, addEventListener(event, handler) { controls[event] = handler; } };
  bindMenu(doc, { matchMedia(query) { assert.equal(query, '(max-width: 48rem)'); return breakpoint; } });
  assert.equal(navigation.hidden, true);
  controls.click();
  assert.equal(attributes.get('aria-expanded'), 'true');
  firstLink.focus();
  controls.keydown({ key: 'Escape' });
  assert.equal(navigation.hidden, true);
  assert.equal(doc.activeElement, toggle);
  breakpoint.matches = false;
  controls.change();
  assert.equal(navigation.hidden, false);
  assert.equal(toggle.hidden, true);
  assert.equal(doc.activeElement, firstLink);
});

test('style rules include leadership and architecture reflow and a reduced-motion alternative', async () => {
  const home = await html('index');
  const cssPath = home.match(/<link rel="stylesheet" href="\/([^"]+)"/)[1];
  const css = await readFile(new URL(cssPath, dist), 'utf8');
  assert.match(css, /\.leadership-grid\s*\{[^}]*repeat\(4,/);
  assert.match(css, /@media \(max-width: 60rem\)[\s\S]*\.leadership-grid\s*\{[^}]*repeat\(2,/);
  assert.match(css, /@media \(max-width: 34rem\)[\s\S]*\.leadership-grid,[^{]+\{ grid-template-columns: 1fr/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*transition: none/);
  assert.match(css, /:focus-visible\s*\{[^}]*outline:/);
});
