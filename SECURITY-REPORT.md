# NEXA security report

Scope is the release source, dependency audit, generated HTML, local HTTP and mocked providers. No live security test, credential setup or production change took place.

| Severity | Finding or release dependency | Disposition |
| --- | --- | --- |
| Critical / high | None identified in the exercised scope. | No open confirmed critical or high defect. Repeat the approved deployed checks before public reliance. |
| Medium | Distributed request limits and provider integration are operational requirements. | Enable the documented Vercel Firewall rule and verify rate-limit responses in the approved review environment. Keep live Contact disabled until approved provider and inbox checks pass. |
| Medium | Production monitoring and provider error visibility remain unconfigured. | Monitor redacted response status, rate limits and delivery events. Keep keys, tokens and enquiry text outside handoff evidence. |
| Low | The browser holds retry state in the current page. A refreshed or expired challenge may require a new submission. | Verify the same-attempt behaviour with approved providers and keep the uncertain-delivery wording. |
| Future AI pilot | The AI Lab page proposes boundaries for a separate system. | Require enforceable permissions, verified approvals, sandboxing, reviewed data retention and cost limits before connecting that system to real resources. |

## Review evidence

- Contact remains POST-only. The handler checks JSON media type, 32 KiB body maximum, field limits, honeypot, exact request origin and a configured hostname allowlist. HTTPS and hostname alignment are deployment requirements. Browser origin matching supplements server-side challenge verification.
- The server checks the Turnstile token, challenge status, expected hostname and action. Mocks cover missing or mismatched values and verification failures. The official dummy widget cannot satisfy this application's full hostname and action checks.
- Resend uses a fixed company recipient and the validated visitor address for Reply-To. The server controls the plain-text content and gives generic provider errors. Retry tests cover matching payloads, transient failures, concurrency and deduplication scoped to the challenge. A new challenge can create a new submission.
- Reviewed the existing CSP, anti-framing controls, nosniff, permissions and referrer policies, and Contact no-store behaviour. The social tags and inert Organization JSON-LD add no executable browser dependency. Deployed header behaviour and actual crawler interpretation remain release checks.
- The release uses no external npm dependencies. The dependency audit reported zero vulnerabilities. The source ZIP contains blank credential placeholders and no populated environment file.

Use [PRODUCTION-SETUP.md](PRODUCTION-SETUP.md) for the scoped contact configuration. [Cloudflare Siteverify](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) · [Resend idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys) · [Vercel Firewall rate limits](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)
