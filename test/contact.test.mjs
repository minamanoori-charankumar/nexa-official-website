
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contactHandler } from '../api/contact.js';
import { contactAction } from '../src/contact-config.mjs';

const origin = 'https://nexa.example';
const env = {
  CONTACT_ALLOWED_HOSTNAMES: 'nexa.example',
  CONTACT_FROM_EMAIL: 'NEXA <hello@nexa.example>',
  TURNSTILE_SITE_KEY: 'example-site-key',
  TURNSTILE_SECRET_KEY: 'example-secret',
  RESEND_API_KEY: 'example-api'
};
const enquiry = {
  name: 'Example Visitor',
  email: 'visitor@example.com',
  organization: '',
  message: 'I would like to discuss a website project.',
  category: 'Website Development',
  subject: 'New company website',
  website: '',
  'cf-turnstile-response': 'example-token'
};

function request(data = enquiry, options = {}) {
  return new Request(origin + '/api/contact', {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    ...options
  });
}

const noCalls = () => { assert.fail('Unexpected provider call'); };

test('endpoint returns errors for disabled delivery, unsupported methods and foreign origins', async () => {
  assert.equal((await contactHandler({}, noCalls)(request())).status, 503);
  const handler = contactHandler(env, noCalls);
  const methodError = await handler(new Request(origin + '/api/contact'));
  assert.equal(methodError.status, 405);
  assert.equal(methodError.headers.get('Allow'), 'POST');
  assert.equal((await handler(request(enquiry, { headers: { Origin: 'https://other.example' } }))).status, 403);
});

test('invalid or oversized enquiries are rejected before provider calls', async () => {
  const handler = contactHandler(env, noCalls);
  const cases = [
    [request({ ...enquiry, email: 'invalid' }), 400],
    [request({ ...enquiry, category: 'Unknown' }), 400],
    [request({ ...enquiry, website: 'filled' }), 400],
    [request({ ...enquiry, 'cf-turnstile-response': '' }), 400],
    [request({ ...enquiry, message: 'short' }), 400],
    [request({ ...enquiry, message: 'x'.repeat(33000) }), 413],
    [request(enquiry, { body: '{' }), 400],
    [request(enquiry, { headers: { Origin: origin, 'Content-Type': 'text/plain' } }), 415]
  ];
  for (const [input, status] of cases) assert.equal((await handler(input)).status, status);
});

test('contact sends only after matching challenge verification', async () => {
  const calls = [];
  const handler = contactHandler(env, async (url, options) => {
    calls.push(url);
    if (calls.length === 1) {
      assert.equal(options.body.get('response'), enquiry['cf-turnstile-response']);
      return Response.json({ success: true, action: contactAction, hostname: 'nexa.example' });
    }
    const mail = JSON.parse(options.body);
    assert.equal(options.headers.Authorization, 'Bearer ' + env.RESEND_API_KEY);
    assert.deepEqual(mail.to, ['contact.nexa.techx@gmail.com']);
    assert.equal(mail.reply_to, enquiry.email);
    assert.match(mail.text, /discuss a website project/);
    return Response.json({ id: 'example-delivery-id' });
  });
  assert.equal((await handler(request())).status, 200);
  assert.deepEqual(calls, ['https://challenges.cloudflare.com/turnstile/v0/siteverify', 'https://api.resend.com/emails']);
});

test('invalid, expired or mismatched challenge responses prevent email delivery', async () => {
  for (const result of [
    { success: false },
    { success: true, action: 'other', hostname: 'nexa.example' },
    { success: true, action: contactAction, hostname: 'other.example' }
  ]) {
    let calls = 0;
    const handler = contactHandler(env, async () => { calls++; return Response.json(result); });
    assert.equal((await handler(request())).status, 422);
    assert.equal(calls, 1);
  }
});

test('provider outages produce a retryable failure rather than reporting success', async () => {
  const handler = contactHandler(env, async url => url.startsWith('https://challenges.cloudflare.com')
    ? Response.json({ success: true, action: contactAction, hostname: 'nexa.example' })
    : Response.json({}, { status: 503 }));
  const response = await handler(request());
  assert.equal(response.status, 502);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
});
