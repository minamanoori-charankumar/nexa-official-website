import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cp, mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { enquiryCategories } from '../src/contact-config.mjs';
import { escape } from '../src/templates.mjs';

const config = {
  TURNSTILE_SITE_KEY: 'test-public-widget-marker',
  TURNSTILE_SECRET_KEY: 'test-private-turnstile-marker-never-publish',
  RESEND_API_KEY: 'test-private-resend-marker-never-publish',
  CONTACT_FROM_EMAIL: 'test-sender@example.test',
  CONTACT_ALLOWED_HOSTNAMES: 'example.test'
};

async function build(t, variables = {}) {
  const folder = await mkdtemp(join(tmpdir(), 'nexa-contact-build-'));
  t.after(() => rm(folder, { recursive: true, force: true }));
  for (const name of ['scripts', 'src']) await cp(new URL('../' + name, import.meta.url), join(folder, name), { recursive: true });
  const env = { ...process.env };
  const stripped = [...Object.keys(config), 'SITE_URL', 'SITE_INDEXABLE', 'VERCEL_ENV'];
  for (const key of Object.keys(env)) if (stripped.includes(key.toUpperCase())) delete env[key];
  const output = execFileSync(process.execPath, [join(folder, 'scripts', 'build.mjs')], {
    cwd: folder, env: { ...env, ...variables }, encoding: 'utf8'
  });
  const dist = join(folder, 'dist');
  return { dist, output, html: await readFile(join(dist, 'contact.html'), 'utf8') };
}

test('clean build renders the visible complete form with submission disabled and direct email', async t => {
  const { html, output } = await build(t);
  assert.match(output, /Built 11 HTML pages\. Contact form included\. Online submission disabled/);
  assert.match(html, /<form id="enquiry-form" action="\/api\/contact" method="post">/);
  for (const name of ['category', 'name', 'email', 'organization', 'subject', 'message']) {
    assert.match(html, new RegExp('id="enquiry-' + name + '" name="' + name + '"'));
  }
  for (const category of enquiryCategories) assert.ok(html.includes('value="' + escape(category) + '"'));
  assert.match(html, /type="submit" disabled aria-describedby="form-status"/);
  assert.match(html, /role="status" aria-live="polite" aria-atomic="true">Online submission is unavailable/);
  assert.match(html, /mailto:contact\.nexa\.techx@gmail\.com/);
  assert.doesNotMatch(html, /data-sitekey=|https:\/\/challenges\.cloudflare\.com/);
});

test('public site key alone does not activate the widget', async t => {
  const { html } = await build(t, { TURNSTILE_SITE_KEY: config.TURNSTILE_SITE_KEY });
  assert.match(html, /Online submission is unavailable/);
  assert.doesNotMatch(html, /data-sitekey=/);
});

test('configured build publishes only the public widget key and starts with a disabled submit button', async t => {
  const { html, output, dist } = await build(t, config);
  assert.ok(html.includes('data-sitekey="' + config.TURNSTILE_SITE_KEY + '"'));
  assert.match(html, /type="submit" disabled aria-describedby="form-status"/);
  for (const marker of [config.TURNSTILE_SECRET_KEY, config.RESEND_API_KEY, config.CONTACT_FROM_EMAIL, config.CONTACT_ALLOWED_HOSTNAMES]) {
    assert.ok(!output.includes(marker));
    for (const entry of await readdir(dist, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue;
      assert.ok(!(await readFile(join(entry.parentPath, entry.name))).includes(marker), entry.name);
    }
  }
});
