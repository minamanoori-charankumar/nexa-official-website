import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contactHandler } from '../api/contact.js';
import { contactAction } from '../src/contact-config.mjs';
import { escape, pages, render } from '../src/templates.mjs';

const categories = [
  'AI Solutions & Automation', 'Website Development', 'Mobile Application Development',
  'SaaS & Software Development', 'Cybersecurity Services', 'UI/UX & 3D Design',
  'Business Collaboration & Partnership', 'General Enquiry', 'Other'
];
const host = 'nexa.example';
const origin = 'https://' + host;
const env = {
  CONTACT_ALLOWED_HOSTNAMES: host, CONTACT_FROM_EMAIL: 'sender@nexa.example',
  TURNSTILE_SITE_KEY: 'fixture-public', TURNSTILE_SECRET_KEY: 'fixture-private', RESEND_API_KEY: 'fixture-mail'
};
const fixture = {
  category: categories[0], name: 'Example Visitor', email: 'visitor@example.com',
  organization: 'Example Studio', subject: 'Planning an intake project',
  message: 'We would like help with a new intake workflow.\nPlease suggest a starting point.',
  website: '', 'cf-turnstile-response': 'fixture-token'
};
function request(overrides = {}) {
  return new Request(origin + '/api/contact', {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...fixture, ...overrides })
  });
}

test('configured Contact Us offers the nine exact choices, labelled fields and direct mail', () => {
  const list = pages({ siteKey: env.TURNSTILE_SITE_KEY });
  const contact = list.find(page => page.path === '/contact');
  assert.match(contact.body, /<h1>Let&#39;s Talk About Your Project<\/h1>/);
  assert.ok(contact.body.includes(escape("Have an idea, need a technology solution, or want to collaborate with NEXA? Tell us what you're looking for.")));
  const select = contact.body.match(/<select[^>]*name="category"[^>]*>[\s\S]*?<\/select>/)[0];
  const values = [...select.matchAll(/<option value="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(values, categories.map(escape));
  assert.match(select, /value="" selected disabled/);
  for (const [name, label] of [
    ['category', 'Enquiry category'], ['name', 'Full Name'], ['email', 'Email Address'],
    ['organization', 'Company / Organization'], ['subject', 'Subject'], ['message', 'Message / Project Requirements']
  ]) {
    assert.ok(contact.body.includes('<label for="enquiry-' + name + '"><span>' + label));
    const field = [...contact.body.matchAll(/<(?:input|select|textarea) [^>]+>/g)]
      .find(([tag]) => tag.includes('id="enquiry-' + name + '"'))[0];
    assert.equal(field.includes(' required'), name !== 'organization', name);
    assert.ok(field.includes('enquiry-' + name + '-error'), name);
  }
  assert.match(contact.body, /mailto:contact\.nexa\.techx@gmail\.com/);
  for (const page of list) {
    const html = render(page, { origin: '', indexable: false }, { icon: 'icon.png', css: 'site.css', script: 'site.js' });
    assert.match(html, /href="\/contact"[^>]*>Contact Us/g);
    assert.match(html, /<nav aria-label="Footer">[^\n]*href="\/contact">Contact Us<\/a>/);
  }
});

test('required values and invalid email, subject and message fail before provider calls', async () => {
  let calls = 0;
  const handle = contactHandler(env, async () => { calls++; throw new Error('provider must not be called'); });
  const cases = [
    ['category', undefined], ['category', 'Unknown category'], ['name', '  '],
    ['email', undefined], ['email', 'someone@-example.com'], ['email', 'a..b@example.com'],
    ['subject', undefined], ['subject', 'two\nlines'], ['subject', 'x'.repeat(121)],
    ['message', undefined], ['message', 'too short'], ['message', 'x'.repeat(3001)],
    ['organization', 'x'.repeat(121)]
  ];
  for (const [field, value] of cases) {
    const reply = await handle(request({ [field]: value }));
    assert.equal(reply.status, 400, field);
    assert.equal(typeof (await reply.json()).errors[field], 'string');
  }
  assert.equal(calls, 0);
});

test('every category reaches the fixed mailbox with the visitor details and categorized subject', async () => {
  const mails = [];
  const handle = contactHandler(env, async (url, options) => {
    if (url.includes('siteverify')) return Response.json({ success: true, hostname: host, action: contactAction });
    mails.push(JSON.parse(options.body));
    return Response.json({ id: 'fixture-mail-id' });
  });
  for (const category of categories) {
    const reply = await handle(request({ category }));
    assert.equal(reply.status, 200, category);
    assert.equal((await reply.json()).accepted, true);
    const mail = mails.at(-1);
    assert.deepEqual(mail.to, ['contact.nexa.techx@gmail.com']);
    assert.equal(mail.reply_to, fixture.email);
    assert.equal(mail.subject, '[' + category + '] ' + fixture.subject);
    for (const value of [category, fixture.name, fixture.email, fixture.organization, fixture.subject, fixture.message]) {
      assert.ok(mail.text.includes(value), value);
    }
    assert.equal('html' in mail, false);
  }
  assert.equal(mails.length, categories.length);
  const reply = await handle(request({ organization: undefined }));
  assert.equal(reply.status, 200);
  assert.match(mails.at(-1).text, /Company \/ Organization: Not provided/);
});

test('an accepted HTTP response without a provider ID never acknowledges delivery', async () => {
  const handle = contactHandler(env, async url => url.includes('siteverify')
    ? Response.json({ success: true, hostname: host, action: contactAction })
    : Response.json({ id: '  ' }));
  const response = await handle(request());
  assert.equal(response.status, 502);
  assert.equal((await response.json()).accepted, undefined);
});
