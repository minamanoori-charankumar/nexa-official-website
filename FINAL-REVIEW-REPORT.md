# NEXA Official Website — Final Technical Review

## Photo caption cleanup

The shared photo renderer omits public photo captions across the site. Image provenance remains in the inventory and asset metadata. The seven illustrations, all 28 image files, responsive image markup and descriptive alt text were preserved. The AI Lab architecture diagram keeps its explanatory caption.

The new regression test scans every generated HTML file and rejected the previous build. The layout, palette and typography styles, Contact function and deployment configuration were preserved. The notes below describe the earlier audit and release preparation.

## Release candidate update

The release candidate was prepared from the audited handoff `nexa-official-website-upgraded.zip`, SHA-256 `5a54804419e1f5bb8c5a9741e90656de1f7e5128f57671cd657b67049486d539`. The historical audit below refers to the earlier upgraded ZIP. The release ZIP has its own checksum, supplied alongside the download.

Only Markdown documentation changed. The full application, deployment configuration, dependency manifests and test files were compared byte-for-byte with the handoff. Seven illustrations and all 28 variants remain byte-identical. The package excludes generated output, dependency directories, caches and environment files carrying values. The dependency manifest and lockfile declare zero external dependencies. A fresh release ZIP extraction passed `npm ci` and `npm test` on Node.js 24.18.0 and npm 11.16.0, building 11 HTML pages and passing all 30 tests.

**Browser review remains blocked.** An attempted open of `http://localhost:3000` was rejected by the browser tool's saved origin permission or managed policy. The tool did not identify which setting owns the denial. Independently, the candidate's first local start reported port 3000 already in use. Starting the candidate on an automatically assigned loopback port resulted in HTTP 200 for Home, About and Contact, with the direct-email fallback visible in the HTML. The HTTP check establishes local service availability. Rendered desktop, tablet, mobile and assistive-technology acceptance remains pending. [RELEASE-CHECKLIST.md](RELEASE-CHECKLIST.md) contains manual local instructions, including how to select a free local port if necessary.

[PRODUCTION-SETUP.md](PRODUCTION-SETUP.md) documents exact Vercel variables, Turnstile, Resend, Firewall configuration, domain and indexing, plus rollback. No settings were applied and no credentials were obtained. The candidate is ready for release review. Production deployment and live email need explicit approval and completion of the corresponding checks.

## Historical technical audit

## Verdict

**Approved for internal technical review. Production sign-off is pending.** The delivered ZIP passed a fresh Node.js 24 build and all 30 automated tests. Both baseline ZIPs match their recorded checksums. The code and content audit found no regressions in the covered routes, links and Contact behaviour. No critical or high-severity defect was established by this audit. Live browser acceptance and production Contact delivery remain release gates.

This was a read-only audit of the product. I extracted all three ZIPs into a new audit workspace. I did not change source archives or repositories, configure real credentials, send email, push or deploy.

## 1. Source integrity and routes

Windows, Node.js **24.18.0**, npm **11.16.0**. The upgrade contains **54 files**, including all **21** reviewed-baseline paths. Six baseline files changed: the README, builder, preview server, templates, CSS and browser script. The Contact API, Contact configuration, company content data, Vercel configuration, package and lockfile, and all original reviewed tests are byte-identical to the reviewed baseline.

I compared the route inventory, main body text, headings and link targets in generated HTML. All baseline routes and main-content link targets remain. The sole removed baseline body text was the About team placeholder and its heading, replaced by Leadership.

| Output | Content checked |
| --- | --- |
| `/` | Company positioning, services, products, selected work, Contact calls to action and the new AI Lab proposal link |
| `/about` | Vision, mission, company philosophy and the four leadership profiles |
| `/services` | All seven service sections and anchor targets, including defensive cybersecurity |
| `/products` | Workspace live-preview link and official screenshot placeholder. Desktop Assistant and future product statuses. |
| `/ai-lab` | Proposed initiative, diagram, seven roles, controls, proposed stack, audit-export example and research agenda |
| `/projects` | Workspace link and placeholder, a development item and exploratory research. No completed-work claim was added. |
| `/insights` | Two existing article links and the code-based publishing notice |
| `/insights/designing-for-review` | All three existing review-workflow sections |
| `/insights/planning-the-first-release` | All three existing first-release planning sections |
| `/contact` | Direct email, enquiry topics, email fallback and configured form markup using dummy build values |
| `/404` | Custom error page and recovery link. An unknown URL returned HTTP 404 over loopback. |

## 2. Leadership, imagery and accessibility

| Name | Exact rendered title |
| --- | --- |
| Charan Kumar M | Founder |
| Teja K | Chief Executive Officer (CEO) |
| V. Lohit Sai | Managing Director |
| T. Ganapathi | Chief Operating Officer (COO) |

The cards use list semantics, headings for names and initials hidden from assistive technology to avoid repeating names. The source sets four columns on wide layouts, two at or below 60rem and one at or below 34rem. The audit confirmed skip-link markup and a focusable main landmark, visible focus styles, Contact navigation contrast in the supplied palette, and a reduced-motion CSS rule. The menu Escape key, focus return and desktop transition passed a mocked-DOM test. A real browser and screen reader are needed to confirm rendered reflow, focus behaviour, and form status announcements. [W3C reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) · [W3C status-message guidance](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)

I visually inspected all seven illustration files from the ZIP. The scenes match the descriptions for Home, About, software services, security services, AI Lab, Insights and Contact. Each is labelled as an AI-generated photographic illustration. FFprobe verified **28 of 28** files as WebP or JPEG at the declared dimensions. An independent loopback check returned **28 of 28** exact built byte sequences with the correct MIME and immutable cache headers. Missing JPEG and WebP URLs returned HTTP 404 without immutable caching. The generated HTML uses local responsive source sets and descriptive alt text. Home uses high fetch priority and the six editorial images use lazy loading. Browser image selection and visual crops remain unverified.

The former 3D hero and product artwork are absent from source and built pages. Workspace and Projects display the official-screenshot placeholder alongside the existing Workspace preview link. Portraits and genuine product screenshots are outstanding content items. The external Workspace destination was checked for URL preservation only.

## 3. AI Lab architecture review

**Credible as a public proposal. It needs a separate engineering design before implementation.** The site identifies the initiative and stack as proposed. There is no multi-agent runtime, hosted model integration or link to the Contact endpoint. The scoped-workflow diagram and the synthetic audit-log export example are technically coherent.

| Topic | Assessment and recommended design work |
| --- | --- |
| Roles and review | Orchestrator routes work. Research, Engineering, Security, QA and Data have distinct outputs, and Reviewer checks evidence. Roles alone do not guarantee independence. Separate reviewer permissions and evidence inputs, and define decision ownership and human escalation when checks disagree. |
| Execution and state | A task graph, queue and PostgreSQL are plausible. Define allowed task transitions, duplicate handling, worker leases, cancellation, retry ceilings and how database updates and queue publication stay consistent through failures. Tie artifacts to task, attempt and immutable revision identifiers. [Transactional outbox reference](https://learn.microsoft.com/en-us/power-platform/architecture/reference-architectures/transactional-outbox-pattern) |
| Communication and retrieval | Structured handoffs and versioned evidence are appropriate. Specify versioned schemas, provenance and ACL-filtered retrieval. Treat retrieved content, agent output and tool responses as untrusted input. [OWASP prompt-injection guidance](https://genai.owasp.org/llm2026/llm012026-prompt-injection/) |
| Security and approvals | Role-based permissions and approvals tied to an action and artifact version are sensible. Enforce these in the server and tool layer. Define sandboxing, network and secret boundaries, authenticated approvals, expiry, revocation, and a fresh authorisation check before side effects. [OWASP excessive-agency guidance](https://genai.owasp.org/llm2026/llm032026-excessive-agency/) |
| Audit telemetry and costs | Correlation, redaction and cost attribution are credible goals. Define audit event integrity and retention, access to raw logs, and concurrent budget reservations so multiple workers cannot collectively overrun a ceiling. |

Claims about safe recovery, independence and hard spending ceilings describe design intent. The audit established their presence in the proposal, with no implementation or operational evidence.

## 4. Contact security and production dependencies

| Control | Evidence and limit |
| --- | --- |
| Request validation and origin | Source and tests cover POST-only handling, allowed JSON media type, 32 KiB size rejection, field and token validation, the honeypot, exact Origin-to-request-origin comparison and the hostname allowlist. Origin checking constrains browser requests. Authentication and abuse control require separate controls. |
| Turnstile | Verification is server-side with expected hostname and `nexa_contact` action, a five-second fetch timeout and a stable verification UUID per hostname and token. Mismatched, expired, dummy and malformed responses were tested with mocks. Official dummy keys omit the action and use a synthetic hostname. Keep strict checks enabled and validate live on the intended approved hostname. [Cloudflare Siteverify](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) · [Cloudflare test-key behaviour](https://developers.cloudflare.com/turnstile/troubleshooting/testing/) |
| Resend and retries | Source and mocks cover a fixed recipient, validated Reply-To, plain-text body, stable mail idempotency key, accepted ID, payload conflicts, concurrent retries, throttling and uncertain provider responses. Idempotency is scoped to a challenge, and retries depend on upstream token and provider behaviour. A new challenge can create a new submission. Resend acceptance and inbox delivery are separate checks. [Resend idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys) · [Resend Send Email](https://resend.com/docs/api-reference/emails/send-email) |
| Browser retry and errors | Mocked tests confirmed retention of the original payload and challenge, editing safeguards, HTML 429 handling, Retry-After, and the expired-retry warning. The user must explicitly retry. Reloading clears pending state. Generic upstream errors contain no provider diagnostics, so add redacted operational telemetry before relying on automated delivery. |
| Deployment and secrets | A production-style build with synthetic values emitted the form, public site key and 10 sitemap URLs. Synthetic private values were absent across built files. A preview-style build emitted no sitemap and set noindex. A credential-free build restored the direct email fallback. Vercel routing and header behaviour have only local evidence. |

**Configuration for a live Contact form**

- Set `TURNSTILE_SITE_KEY` as the public browser key and `TURNSTILE_SECRET_KEY` as a private server-side key. Register the exact authorised hostname and validate that the widget submits the expected action.
- Set `CONTACT_ALLOWED_HOSTNAMES` to the approved exact hostnames and `CONTACT_FROM_EMAIL` to an authorised sender on a verified sending domain. Keep `RESEND_API_KEY` server-side and scope it for sending.
- Configure the correct Vercel environment for both builds and the function. Use the production `SITE_URL` and opt in to `SITE_INDEXABLE=true` only when production indexing is intended.
- Enable and verify a distributed Vercel Firewall rate limit for the Contact POST route before relying on automated delivery. The source archive includes no live WAF rule. [Vercel WAF rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)

## 5. QA evidence and unresolved issues

| Verification | Result |
| --- | --- |
| Original archive suite | 9 of 9 passed from fresh extraction |
| Reviewed baseline suite | 21 of 21 passed from fresh extraction |
| Upgraded archive | `npm ci` and `npm test` passed. The build emitted 11 HTML files. 30 of 30 tests passed, with zero failures, skips or cancellations. |
| Independent audit | Generated-content comparison, FFprobe and loopback image checks, baseline hashes, and synthetic production and preview builds passed. |
| Manual asset review | All seven scenes viewed from packaged image bytes. |
| Manual browser and assistive technology | Blocked. The upgraded preview started at localhost:3000. After localhost review was approved, a fresh browser attempt was still rejected by a saved browser permission or managed access rule. No rendered desktop, tablet or mobile checks, keyboard or screen-reader passes, or WCAG conformance claim. |
| Live external systems | Vercel routing, live Turnstile, Resend and the receiving mailbox, and active Firewall rules remain unverified. |

| ID | Severity or priority | Outstanding issue | Recommended fix or evidence |
| --- | --- | --- | --- |
| R1 | Release gate | Cross-device and accessibility acceptance pending | In an authorised preview, review desktop around 1440px, tablet around 768px, mobile around 375px and 320 CSS-pixel reflow. Verify keyboard order, visible focus, skip link, Escape, reduced motion, status announcements and image crops. |
| R2 | Release gate for automated Contact | No live provider or edge verification | On the approved review host, confirm widget load and CSP, origin/hostname binding, provider acceptance and mailbox receipt. Confirm controlled failure and retry behaviour, canonical routes, HTTP 404, cache/security headers and deployed configuration. |
| R3 | Medium for automated Contact | Endpoint-level WAF rate limit and operational visibility are unverified | Configure and verify an edge rule, then add redacted monitoring for verification failures, upstream errors and rate-limit responses. |
| R4 | Low | Same-page retry may expire, and a new challenge can create a distinct submission | Keep the delivery-uncertain copy and test it on the approved host. If durable deduplication becomes a requirement, design a server-side submission record and reconciliation policy. |
| R5 | Low, content | Official screenshots and approved individual portraits are pending | Replace placeholders only with permission-cleared genuine captures. Keep the current provenance labels. |
| R6 | Medium for a future agent pilot | The AI Lab proposal leaves operational and security design open | Resolve the role, state, tool authorisation, approval, trust and audit details above before granting any pilot production access. This is separate from the website release. |

**Release recommendation:** Approve the ZIP for technical handoff. Complete R1 and confirm deployment checks before production. Keep the direct-email fallback available until the live Contact path and edge controls pass R2 and R3.

## 6. Archive checksums

| Archive | SHA-256 |
| --- | --- |
| `nexa-official-website-upgraded.zip` | `9089e61f61cea04d2c2aa4ea17e7cc02621c2ddb4f1fe82b658d2f731129147e` |
| Original `nexa-official-website-source.zip` | `a52c877147f2fbbd1283064b95f4b8c414d085dbe292dc2d9631b9cff23f51f1` |
| Reviewed `nexa-official-website-reviewed.zip` | `f8be0af1e907b437a2dbf50f8e17e836d5f0b4eb1310b2d10cd668d9614820dc` |
