import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contactHandler } from '../api/contact.js';
import { contactAction } from '../src/contact-config.mjs';

const host = 'nexa.example';
const origin = 'https://' + host;
const env = {
  TURNSTILE_SITE_KEY: 'public-test-placeholder',
  TURNSTILE_SECRET_KEY: 'verification-test-placeholder',
  CONTACT_ALLOWED_HOSTNAMES: host,
  CONTACT_FROM_EMAIL: 'sender@nexa.example',
  RESEND_API_KEY: 'delivery-test-placeholder'
};
const draft = {
  name: 'Example Visitor',
  email: 'visitor@example.com',
  message: 'I would like to discuss a website project.',
  organization: '',
  website: '',
  category: 'Website Development',
  subject: 'New company website',
  'cf-turnstile-response': 'fake-token'
};

function request(changes = {}) {
  return new Request(origin + '/api/contact', {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...draft, ...changes })
  });
}

const valid = () => Response.json({ success: true, hostname: host, action: contactAction });

test('lost delivery response and retry reuse verification and mail keys without a second send', async () => {
  let deliveries = 0;
  let verificationKey;
  const accepted = new Map();
  const handler = contactHandler(env, async (url, options) => {
    if (url.includes('siteverify')) {
      const key = options.body.get('idempotency_key');
      assert.match(key, /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/);
      verificationKey ??= key;
      assert.equal(key, verificationKey);
      return valid();
    }
    const key = options.headers['Idempotency-Key'];
    assert.match(key, /^nexa-contact\/[a-f0-9]{64}$/);
    if (accepted.has(key)) {
      assert.equal(accepted.get(key), options.body);
      return Response.json({ id: 'accepted' });
    }
    accepted.set(key, options.body);
    deliveries++;
    throw new Error('Connection lost after provider acceptance');
  });
  assert.equal((await handler(request())).status, 502);
  assert.equal((await handler(request())).status, 200);
  assert.equal(deliveries, 1);
});

test('concurrent equivalent submissions share a mail key; distinct challenges get distinct keys', async () => {
  const keys = new Set();
  const handler = contactHandler(env, async (url, options) => {
    if (url.includes('siteverify')) return valid();
    const key = options.headers['Idempotency-Key'];
    if (keys.has(key)) return Response.json({ name: 'concurrent_idempotent_requests' }, { status: 409 });
    keys.add(key);
    return Response.json({ id: 'accepted' });
  });
  const replies = await Promise.all([handler(request()), handler(request())]);
  assert.deepEqual(replies.map(reply => reply.status).sort(), [200, 503]);
  assert.equal(keys.size, 1);
  assert.equal((await handler(request({ 'cf-turnstile-response': 'second-fake-token' }))).status, 200);
  assert.equal(keys.size, 2);
});

test('mail payload conflicts fail without switching to a new key', async () => {
  const submissions = new Map();
  const handler = contactHandler(env, async (url, options) => {
    if (url.includes('siteverify')) return valid();
    const key = options.headers['Idempotency-Key'];
    if (submissions.has(key)) {
      assert.notEqual(submissions.get(key), options.body);
      return Response.json({ name: 'invalid_idempotent_request' }, { status: 409 });
    }
    submissions.set(key, options.body);
    return Response.json({ id: 'accepted' });
  });
  assert.equal((await handler(request())).status, 200);
  assert.equal((await handler(request({ message: 'This is different enquiry text.' }))).status, 409);
  assert.equal(submissions.size, 1);
});

test('dummy Turnstile success and malformed verification fail closed before provider delivery', async () => {
  for (const [result, status] of [
    [Response.json({ success: true, hostname: 'example.com' }), 422],
    [new Response('invalid json'), 502]
  ]) {
    let calls = 0;
    const reply = await contactHandler(env, async () => { calls++; return result; })(request());
    assert.equal(reply.status, status);
    assert.equal(calls, 1);
  }
});

test('provider throttling propagates Retry-After and an invalid acceptance is not reported as sent', async () => {
  for (const [result, status] of [
    [Response.json({}, { status: 429, headers: { 'Retry-After': '20' } }), 429],
    [Response.json({}), 502]
  ]) {
    const reply = await contactHandler(env, async url => url.includes('siteverify') ? valid() : result)(request());
    assert.equal(reply.status, status);
    if (status === 429) assert.equal(reply.headers.get('Retry-After'), '20');
  }
});
