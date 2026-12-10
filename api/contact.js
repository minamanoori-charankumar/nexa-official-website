import { createHash } from 'node:crypto';
import { email } from '../src/content.mjs';
import { contactAction, contactConfig, contactFields, enquiryCategories } from '../src/contact-config.mjs';

const maxBytes = 32 * 1024;
const reply = (status, message, headers = {}, details = {}) => Response.json({ message, ...details }, {
  status,
  headers: { 'Cache-Control': 'no-store', ...headers }
});

function requestKeys(host, token) {
  const digest = createHash('sha256').update(host).update('\0').update(token).digest();
  // Siteverify requires a UUID. Keep it stable for the life of this challenge.
  const uuid = Buffer.from(digest.subarray(0, 16));
  uuid[6] = (uuid[6] & 0x0f) | 0x80;
  uuid[8] = (uuid[8] & 0x3f) | 0x80;
  const hex = uuid.toString('hex');
  return {
    verification: [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-'),
    delivery: 'nexa-contact/' + digest.toString('hex')
  };
}

async function readJson(request) {
  const reader = request.body?.getReader();
  if (!reader) return { error: 400 };
  const parts = [];
  let written = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    written += value.byteLength;
    if (written > maxBytes) {
      await reader.cancel();
      return { error: 413 };
    }
    parts.push(value);
  }
  const bytes = new Uint8Array(written);
  let offset = 0;
  for (const part of parts) {
    bytes.set(part, offset);
    offset += part.byteLength;
  }
  return { data: JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) };
}

function validEmail(email) {
  const [local, domain, extra] = email.split('@');
  return extra === undefined && Boolean(domain?.includes('.')) && local.length <= 64 &&
    /^[A-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Z0-9!#$%&'*+/=?^_`{|}~-]+)*$/i.test(local) &&
    domain.split('.').every(part => /^[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?$/i.test(part));
}

const fieldNames = { name: 'your full name', organization: 'your company or organization', subject: 'a subject', message: 'your message' };

function validateFields(data) {
  const fields = { category: data.category };
  const errors = {};
  if (!enquiryCategories.includes(data.category)) errors.category = 'Select an enquiry category.';
  for (const [key, [minimum, maximum]] of Object.entries(contactFields)) {
    const input = key === 'organization' && data[key] === undefined ? '' : data[key];
    const value = typeof input === 'string' ? input.trim() : '';
    const forbidden = key === 'message' ? /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/ : /[\x00-\x1f\x7f]/;
    if (typeof input !== 'string' || value.length < minimum || value.length > maximum || forbidden.test(value)) {
      errors[key] = key === 'email' ? 'Enter a valid email address.' :
        `Enter ${fieldNames[key]} using ${minimum}–${maximum} characters.`;
    } else if (key === 'email' && !validEmail(value)) {
      errors.email = 'Enter a valid email address.';
    }
    fields[key] = value;
  }
  return { fields, errors };
}

function requestHost(request, config) {
  try {
    const origin = request.headers.get('Origin');
    if (!origin || origin !== new URL(request.url).origin) return null;
    const host = new URL(origin).hostname;
    return config.hosts.includes(host) ? host : null;
  } catch {
    return null;
  }
}

export function contactHandler(env = process.env, transport = fetch) {
  return async request => {
    if (request.method !== 'POST') return reply(405, 'Use POST for enquiries.', { Allow: 'POST' });
    const config = contactConfig(env);
    if (!config) return reply(503, 'The form is unavailable. Please email NEXA directly.');
    const host = requestHost(request, config);
    if (!host) return reply(403, 'Please submit from the official contact page.');
    if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return reply(415, 'Use the enquiry form to submit your message.');
    }
    if (Number(request.headers.get('Content-Length')) > maxBytes) return reply(413, 'The enquiry is too large.');
    let payload;
    try {
      const { data, error } = await readJson(request);
      if (error === 413) return reply(413, 'The enquiry is too large.');
      payload = data;
    } catch {
      return reply(400, 'The enquiry could not be read.');
    }
    if (!payload || typeof payload !== 'object' || Array.isArray(payload) || payload.website !== '') {
      return reply(400, 'Check the information you entered and complete verification again.');
    }
    const { fields: enquiry, errors } = validateFields(payload);
    if (Object.keys(errors).length) return reply(400, 'Check the highlighted fields and try again.', {}, { errors });
    const token = payload['cf-turnstile-response'];
    if (typeof token !== 'string' || !token.trim() || token.length > 2048) {
      return reply(400, 'Complete the verification and try again.');
    }

    const keys = requestKeys(host, token);
    try {
      const challenge = await transport('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body: new URLSearchParams({ secret: config.secret, response: token, idempotency_key: keys.verification }),
        signal: AbortSignal.timeout(5000)
      });
      if (!challenge.ok) return reply(502, 'Verification is temporarily unavailable. Please try again or contact us by email.');
      const verification = await challenge.json();
      if (verification.success !== true || verification.action !== contactAction || verification.hostname !== host) {
        return reply(422, 'Verification did not pass. Please complete it again.');
      }

      const sent = await transport('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + config.apiKey, 'Content-Type': 'application/json', 'Idempotency-Key': keys.delivery },
        body: JSON.stringify({
          from: config.from,
          to: [email],
          reply_to: enquiry.email,
          subject: '[' + enquiry.category + '] ' + enquiry.subject,
          text: ['Category: ' + enquiry.category, 'Full name: ' + enquiry.name, 'Email: ' + enquiry.email,
            'Company / Organization: ' + (enquiry.organization || 'Not provided'),
            'Subject: ' + enquiry.subject, '', 'Message / Project Requirements:', enquiry.message].join('\n')
        }),
        signal: AbortSignal.timeout(5000)
      });
      if (sent.status === 409) {
        const result = await sent.json().catch(() => ({}));
        if (result?.name === 'invalid_idempotent_request') {
          return reply(409, 'This verification was used for a different enquiry. Check your mailbox before sending a new one.');
        }
        return reply(503, 'An enquiry may still be processing. Wait briefly, then retry the same enquiry.');
      }
      if (sent.status === 429) {
        const retryAfter = sent.headers.get('Retry-After');
        return reply(429, 'Please wait before trying again.', retryAfter ? { 'Retry-After': retryAfter } : {});
      }
      if (!sent.ok) return reply(502, 'Email delivery is temporarily unavailable. Please try again or contact us by email.');
      const result = await sent.json();
      if (typeof result?.id !== 'string' || !result.id.trim()) return reply(502, 'The email service did not confirm acceptance.');
      return reply(200, 'Thank you. Your enquiry was submitted for delivery.', {}, { accepted: true });
    } catch {
      return reply(502, 'The service is temporarily unavailable. Please try again or contact us by email.');
    }
  };
}

export const POST = contactHandler();
export const GET = POST;
export const PUT = POST;
export const PATCH = POST;
export const DELETE = POST;
export const OPTIONS = POST;
export const HEAD = POST;
