export function bindMenu(document = globalThis.document, window = globalThis.window) {
  const nav = document.querySelector('#site-nav');
  const toggle = document.querySelector('.menu-toggle');
  const narrow = window.matchMedia('(max-width: 48rem)');

  function setMenu(open) {
    toggle.hidden = !narrow.matches;
    nav.hidden = narrow.matches && !open;
    toggle.setAttribute('aria-expanded', String(narrow.matches && open));
    toggle.querySelector('span').textContent = open ? '−' : '+';
  }

  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
  narrow.addEventListener('change', () => {
    const navHadFocus = nav.contains(document.activeElement);
    const toggleHadFocus = document.activeElement === toggle;
    setMenu(false);
    if (narrow.matches && navHadFocus) toggle.focus();
    if (!narrow.matches && toggleHadFocus) nav.querySelector('a').focus();
  });
  setMenu(false);
}

const tokenField = 'cf-turnstile-response';
const enquiryFields = ['category', 'name', 'email', 'organization', 'subject', 'message'];

function setFieldError(form, field, message) {
  if (!field?.id) return;
  const error = form.ownerDocument.getElementById(field.id + '-error');
  if (!error) return;
  error.textContent = message;
  error.hidden = !message;
  if (message) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
}

function snapshot(form, FormData) {
  const fields = Object.fromEntries(new FormData(form));
  return { fields, draft: JSON.stringify(fields) };
}

function retryDelay(response, now) {
  const value = response.headers.get('Retry-After');
  if (!value) return 5_000;
  const delay = /^\d+$/.test(value) ? Number(value) * 1000 : Date.parse(value) - now;
  return Number.isFinite(delay) ? Math.max(0, delay) : 5_000;
}

export function bindContactForm(form, browser = window) {
  const status = form.querySelector('#form-status');
  const submit = form.querySelector('button[type=submit]');
  const label = submit.querySelector('[data-submit-label]');
  const startNew = form.querySelector('[data-new-attempt]');
  const category = form.elements.namedItem('category');
  const query = new URLSearchParams(browser.location.search);
  const requested = query.get('category');
  const oldType = query.get('type');
  const selection = [...category.options].find(option => option.value && (requested !== null
    ? option.value === requested : option.dataset.legacyTypes?.split('|').includes(oldType)));
  if (selection) category.value = selection.value;

  const widget = form.querySelector('[data-sitekey]');
  let widgetId;
  let token;
  let verificationNotice;
  let pending;
  let sending = false;
  let retryAt = 0;

  function showStatus(message, error = false) {
    status.textContent = message;
    status.toggleAttribute('data-error', error);
  }

  form.addEventListener('input', event => {
    if (enquiryFields.includes(event.target.name)) setFieldError(form, event.target, '');
  });
  form.addEventListener('invalid', event => {
    if (!enquiryFields.includes(event.target.name)) return;
    setFieldError(form, event.target, event.target.validationMessage);
    showStatus('Check the highlighted fields and try again.', true);
  }, true);

  function setPending(attempt) {
    pending = attempt;
    label.textContent = attempt ? 'Retry enquiry' : 'Send enquiry';
    startNew.hidden = !attempt;
    updateSubmit();
  }

  function updateSubmit() {
    submit.disabled = !widget || (!token && !pending);
  }

  function verificationFailed(message) {
    token = undefined;
    updateSubmit();
    if (!pending && !sending) {
      verificationNotice = message;
      showStatus(message, true);
    }
  }

  function resetChallenge() {
    token = undefined;
    updateSubmit();
    try {
      if (widgetId !== undefined) browser.turnstile.reset(widgetId);
    } catch {
      // The stale token has been cleared. The direct email link remains available.
    }
  }

  startNew.addEventListener('click', () => {
    if (sending || !pending) return;
    setPending(undefined);
    resetChallenge();
    showStatus('The earlier enquiry may have been sent. Check for a reply before sending a new enquiry.', true);
    category.focus();
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || submit.disabled) return;
    if (Date.now() < retryAt) {
      showStatus('Please wait before trying again.', true);
      return;
    }
    const current = snapshot(form, browser.FormData);
    if (pending && current.draft !== pending.draft) {
      showStatus('The enquiry changed. Restore the previous details to retry, or choose “Start a new submission”.', true);
      return;
    }
    const attempt = pending ?? { ...current, token };
    if (!attempt.token) {
      showStatus('Please complete the verification or use the email link.', true);
      return;
    }

    for (const name of enquiryFields) setFieldError(form, form.elements.namedItem(name), '');
    sending = true;
    submit.setAttribute('aria-disabled', 'true');
    startNew.disabled = true;
    showStatus('Sending your enquiry…');
    try {
      const response = await browser.fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...attempt.fields, [tokenField]: attempt.token }),
        signal: AbortSignal.timeout(16000)
      });
      const result = await response.json().catch(() => null);
      if (response.ok && result?.accepted === true && typeof result.message === 'string') {
        if (snapshot(form, browser.FormData).draft === attempt.draft) form.reset();
        setPending(undefined);
        resetChallenge();
        showStatus(result.message);
      } else if (response.ok || response.status >= 500 || response.status === 429) {
        const now = Date.now();
        retryAt = response.status === 429 ? now + retryDelay(response, now) : 0;
        setPending(attempt);
        showStatus('Delivery is unconfirmed. Wait briefly and retry the same enquiry, or contact us using the direct email link.', true);
      } else {
        const wasRetry = Boolean(pending);
        setPending(undefined);
        resetChallenge();
        const message = response.status === 422 && wasRetry
          ? 'This retry could not be verified. The earlier enquiry may have been sent. Check for a reply before submitting again.'
          : result?.message ?? 'Could not send your enquiry. Try again or use the email link.';
        showStatus(message, true);
        if (response.status === 400 && result?.errors) {
          let firstInvalid;
          for (const name of enquiryFields) {
            if (typeof result.errors[name] !== 'string') continue;
            const field = form.elements.namedItem(name);
            setFieldError(form, field, result.errors[name]);
            firstInvalid ??= field;
          }
          firstInvalid?.focus();
        }
      }
    } catch {
      setPending(attempt);
      showStatus('Delivery is unconfirmed. Retry the same enquiry without changing its details.', true);
    } finally {
      submit.removeAttribute('aria-disabled');
      startNew.disabled = false;
      sending = false;
    }
  });
  updateSubmit();
  if (!widget) return;

  const unavailable = 'Security verification is unavailable. Reload to try again, or use the direct email link.';
  const completeVerification = 'Complete the security verification to send your enquiry, or use the direct email link.';
  verificationNotice = completeVerification;
  showStatus(completeVerification);

  function renderChallenge() {
    try {
      widgetId = browser.turnstile.render(widget, {
        sitekey: widget.dataset.sitekey,
        action: widget.dataset.action,
        size: widget.dataset.size,
        'response-field': false,
        callback(value) {
          token = value;
          updateSubmit();
          if (status.textContent === verificationNotice) showStatus('');
        },
        'error-callback': () => verificationFailed(unavailable),
        'expired-callback': () => verificationFailed(completeVerification),
        'timeout-callback': () => verificationFailed(completeVerification)
      });
    } catch {
      verificationFailed(unavailable);
    }
  }

  const script = form.ownerDocument.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.addEventListener('load', renderChallenge, { once: true });
  script.addEventListener('error', () => verificationFailed(unavailable), { once: true });
  form.ownerDocument.head.append(script);
}

if (typeof document !== 'undefined') {
  bindMenu();
  const form = document.querySelector('#enquiry-form');
  if (form) bindContactForm(form);
}
