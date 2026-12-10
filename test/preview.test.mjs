import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { createPreviewServer } from '../scripts/serve.mjs';
import { contactHandler } from '../api/contact.js';
import { contactAction } from '../src/contact-config.mjs';

async function preview(t, contact) {
  const server = createPreviewServer(contact).listen(0, 'localhost');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  return 'http://localhost:' + server.address().port;
}

test('loopback preview serves all public routes, generated assets, headers and the custom 404', async t => {
  const origin = await preview(t, contactHandler({}));
  for (const path of [
    '/', '/about', '/services', '/products', '/ai-lab', '/projects', '/insights', '/contact',
    '/insights/designing-for-review', '/insights/planning-the-first-release', '/robots.txt'
  ]) {
    const response = await fetch(origin + path);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('X-Content-Type-Options'), 'nosniff');
    assert.match(response.headers.get('Content-Security-Policy'), /frame-ancestors 'none'/);
    await response.arrayBuffer();
  }
  const home = await fetch(origin).then(response => response.text());
  assert.match(home, /<main id="main" tabindex="-1">/);
  for (const [, path] of home.matchAll(/(?:href|src)="(\/assets\/[^"]+)"/g)) {
    const response = await fetch(origin + path);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get('Cache-Control'), /immutable/);
    await response.arrayBuffer();
  }
  const missing = await fetch(origin + '/missing-page');
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /<h1>Page not found/);
  const missingAsset = await fetch(origin + '/assets/missing.js');
  assert.equal(missingAsset.status, 404);
  assert.doesNotMatch(missingAsset.headers.get('Cache-Control') ?? '', /immutable/);
  await missingAsset.text();

  const method = await fetch(origin + '/api/contact');
  assert.equal(method.status, 405);
  assert.equal(method.headers.get('Allow'), 'POST');
  await method.text();
  const disabled = await fetch(origin + '/api/contact', { method: 'POST' });
  assert.equal(disabled.status, 503);
  assert.equal(disabled.headers.get('Cache-Control'), 'no-store');
  await disabled.text();
});

test('configured loopback endpoint verifies the browser origin and submits through mocked providers', async t => {
  let calls = 0;
  const contact = contactHandler({
    TURNSTILE_SITE_KEY: 'test-public-value', TURNSTILE_SECRET_KEY: 'test-private-value',
    CONTACT_ALLOWED_HOSTNAMES: 'localhost', CONTACT_FROM_EMAIL: 'sender@nexa.example',
    RESEND_API_KEY: 'test-delivery-value'
  }, async (url, options) => {
    calls++;
    if (url.includes('siteverify')) {
      assert.equal(options.body.get('response'), 'mock-challenge-token');
      return Response.json({ success: true, hostname: 'localhost', action: contactAction });
    }
    assert.match(options.headers['Idempotency-Key'], /^nexa-contact\//);
    return Response.json({ id: 'mock-delivery-id' });
  });
  const origin = await preview(t, contact);
  const body = JSON.stringify({
    name: 'Demo Visitor', email: 'visitor@example.com', category: 'General Enquiry', subject: 'Loopback test',
    organization: '', website: '', message: 'Testing the local contact route.',
    'cf-turnstile-response': 'mock-challenge-token'
  });
  for (const [requestOrigin, status] of [['https://other.example', 403], [origin, 200]]) {
    const response = await fetch(origin + '/api/contact', {
      method: 'POST', body, headers: { Origin: requestOrigin, 'Content-Type': 'application/json' }
    });
    assert.equal(response.status, status);
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
    await response.json();
  }
  assert.equal(calls, 2);
});
