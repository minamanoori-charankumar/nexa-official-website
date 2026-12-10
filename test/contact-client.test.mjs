import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bindContactForm } from '../src/assets/site.js';

const accepted = () => Response.json({ accepted: true, message: 'Thank you. Your enquiry was submitted for delivery.' });

function setup(responses, search = '', { widget = true, load = 'load', verify = true } = {}) {
  const requests = [];
  const state = { resets: 0, widgetResets: 0 };
  const fields = { name: 'Example Visitor' };
  let challenge;
  const scriptEvents = new Map();
  const script = { addEventListener: (event, callback) => scriptEvents.set(event, callback) };
  const handlers = new Map();
  const label = {};
  const status = { toggleAttribute() {} };
  const submit = {
    querySelector: () => label,
    setAttribute() {}, removeAttribute() {}, focus() {}
  };
  const startNew = {
    hidden: true,
    addEventListener: (event, handler) => handlers.set(event, handler)
  };
  const controls = {
    '#form-status': status, 'button[type=submit]': submit, '[data-new-attempt]': startNew,
    '[data-sitekey]': widget ? { dataset: { sitekey: 'fixture-public', action: 'nexa_contact', size: 'compact' } } : null
  };
  const category = { focus() {}, options: [
    { value: 'Website Development', dataset: {} },
    { value: 'General Enquiry', dataset: { legacyTypes: 'Project enquiry|General contact' } }
  ] };
  const subjectError = { hidden: true };
  const subject = {
    id: 'enquiry-subject', name: 'subject',
    setAttribute(key, value) { this[key] = value; },
    removeAttribute(key) { delete this[key]; },
    focus() { state.focused = this.id; }
  };
  const form = {
    action: 'https://nexa.example/api/contact',
    querySelector: selector => controls[selector],
    addEventListener: (event, handler) => handlers.set(event, handler),
    elements: { namedItem: name => ({ category, subject })[name] ?? null },
    ownerDocument: {
      getElementById: id => id === 'enquiry-subject-error' ? subjectError : null,
      createElement: () => script,
      head: { append() { scriptEvents.get(load)(); } }
    },
    reset: () => { state.resets++; }
  };
  bindContactForm(form, {
    location: { search },
    FormData: class { constructor() { return Object.entries(fields); } },
    turnstile: {
      render(container, options) { challenge = options; return 'fixture-widget'; },
      reset: () => { state.widgetResets++; }
    },
    fetch: async (url, options) => {
      requests.push(JSON.parse(options.body));
      const response = responses.shift();
      if (response instanceof Error) throw response;
      return response;
    }
  });

  if (verify) challenge?.callback('original-token');
  return { fields, requests, label, status, state, startNew, category, subject, subjectError, submit, challenge, script,
    send: () => handlers.get('submit')({ preventDefault() {} }),
    editSubject: () => handlers.get('input')({ target: subject }),
    restart: () => handlers.get('click')()
  };
}

test('browser preserves the original payload and token on an explicit retry', async () => {
  const { challenge, send, requests, label, status, state } = setup([
    new Error('network interrupted'), accepted()
  ]);
  await send();
  assert.equal(label.textContent, 'Retry enquiry');
  assert.equal(state.widgetResets, 0);
  challenge.callback('widget-refreshed-token');
  await send();
  assert.deepEqual(requests[0], requests[1]);
  assert.equal(state.resets, 1);
  assert.match(status.textContent, /submitted for delivery/);
});

test('editing prevents a pending retry until the visitor deliberately starts a new attempt', async () => {
  const { fields, challenge, send, requests, restart, status, state } = setup([
    new Error('network interrupted'), accepted()
  ]);
  await send();
  fields.name = 'Changed Name';
  await send();
  assert.equal(requests.length, 1);
  assert.match(status.textContent, /enquiry changed/i);
  restart();
  assert.equal(state.widgetResets, 1);
  assert.match(status.textContent, /earlier enquiry may have been sent/);
  challenge.callback('new-token');
  await send();
  assert.equal(requests[1].name, 'Changed Name');
  assert.equal(requests[1]['cf-turnstile-response'], 'new-token');
});

test('HTML throttling responses respect Retry-After without losing the attempted draft', async () => {
  const { send, requests, label, status } = setup([
    new Response('<html>Rate limit</html>', { status: 429, headers: { 'Retry-After': '30' } })
  ]);
  await send();
  assert.equal(label.textContent, 'Retry enquiry');
  await send();
  assert.equal(requests.length, 1);
  assert.match(status.textContent, /wait/);
});

test('an expired uncertain retry is reported without automatically sending a new enquiry', async () => {
  const { send, requests, status, state, startNew } = setup([
    new Error('network interrupted'), Response.json({ message: 'Verification failed' }, { status: 422 })
  ]);
  await send();
  await send();
  assert.equal(requests.length, 2);
  assert.equal(state.resets, 0);
  assert.equal(state.widgetResets, 1);
  assert.equal(startNew.hidden, true);
  assert.match(status.textContent, /earlier enquiry may have been sent/);
});

test('category preselection supports current links and old saved links', () => {
  assert.equal(setup([], '?category=Website%20Development').category.value, 'Website Development');
  assert.equal(setup([], '?type=Project%20enquiry').category.value, 'General Enquiry');
  assert.equal(setup([], '?category=Unknown').category.value, undefined);
});

test('a second submit during delivery does not send another request', async () => {
  let resolveResponse;
  const outstanding = new Promise(resolve => { resolveResponse = resolve; });
  const { send, requests, status, state } = setup([outstanding]);
  const first = send();
  await send();
  assert.equal(requests.length, 1);
  assert.equal(state.resets, 0);
  assert.match(status.textContent, /Sending/);
  resolveResponse(accepted());
  await first;
  assert.equal(state.resets, 1);
});

test('a generic 200 never clears the form or reports a successful enquiry', async () => {
  const { send, status, state, label } = setup([Response.json({ message: 'OK' })]);
  await send();
  assert.equal(state.resets, 0);
  assert.match(status.textContent, /unconfirmed/);
  assert.equal(label.textContent, 'Retry enquiry');
});

test('server field errors preserve input, focus the field and clear when edited', async () => {
  const { send, subject, subjectError, editSubject, state } = setup([
    Response.json({ message: 'Check the highlighted fields.', errors: { subject: 'Enter a subject.' } }, { status: 400 })
  ]);
  await send();
  assert.equal(subject['aria-invalid'], 'true');
  assert.equal(subjectError.textContent, 'Enter a subject.');
  assert.equal(subjectError.hidden, false);
  assert.equal(state.focused, 'enquiry-subject');
  assert.equal(state.resets, 0);
  editSubject();
  assert.equal(subject['aria-invalid'], undefined);
  assert.equal(subjectError.hidden, true);
});

test('unconfigured contact form stays visible and cannot send or load Turnstile', async () => {
  const { submit, script, send, requests } = setup([accepted()], '', { widget: false });
  assert.equal(submit.disabled, true);
  assert.equal(script.src, undefined);
  await send();
  assert.equal(requests.length, 0);
});

test('configured form enables submission only after successful verification', async () => {
  const { submit, challenge, script, send, requests, status } = setup([accepted()], '', { verify: false });
  assert.equal(script.src, 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit');
  assert.equal(challenge.sitekey, 'fixture-public');
  assert.equal(challenge.action, 'nexa_contact');
  assert.equal(submit.disabled, true);
  await send();
  assert.equal(requests.length, 0);
  challenge.callback('verified-token');
  assert.equal(submit.disabled, false);
  challenge['expired-callback']();
  assert.equal(submit.disabled, true);
  assert.match(status.textContent, /complete the security verification/i);
  challenge.callback('fresh-token');
  await send();
  assert.equal(requests[0]['cf-turnstile-response'], 'fresh-token');
});

test('failed Turnstile script or widget leaves submission disabled with a direct-email explanation', async () => {
  for (const load of ['error', 'load']) {
    const { submit, challenge, status, send, requests } = setup([accepted()], '', { load });
    challenge?.['error-callback']();
    assert.equal(submit.disabled, true);
    assert.match(status.textContent, /verification is unavailable.*direct email/i);
    await send();
    assert.equal(requests.length, 0);
  }
});
