# NEXA Release Checklist

**Status:** release candidate packaged for review. Production and live email remain subject to explicit approval. Record reviewer, date, archive SHA-256 and approved environment for each acceptance pass.

## Verified in the earlier candidate

See [FINAL-TEST-REPORT.md](FINAL-TEST-REPORT.md) for this release's 35-test result and [FINAL-RELEASE-REPORT.md](FINAL-RELEASE-REPORT.md) for the final audit scope.

- [x] Verified the audited handoff against SHA-256 `5a54804419e1f5bb8c5a9741e90656de1f7e5128f57671cd657b67049486d539`.
- [x] Kept runtime, design, Vercel configuration and all 30 tests byte-identical to the audited handoff.
- [x] Kept seven illustrations and 28 original WebP and JPEG variants.
- [x] Confirmed credential-free Contact uses direct email.
- [x] Ran `npm ci` and `npm test` from a fresh release ZIP extraction with Node.js 24.18.0. All 30 tests passed.

## Manual desktop, tablet and mobile acceptance

The agent browser rejected `http://localhost:3000` under a saved origin permission or managed rule. No browser acceptance is recorded. The first preview process also found port 3000 occupied. A separate loopback-only HTTP check passed on an automatically assigned port. These were independent conditions. If the same managed rule applies to a human tester, have the appropriate administrator review the exact localhost origin permission.

1. Extract the release ZIP on the review computer. In PowerShell, from the extracted root, run `npm.cmd ci`, `npm.cmd test`, and `npm.cmd start`. The test command includes the build. If port 3000 is occupied, set `$env:PORT = '3001'` before starting and use the URL printed by the server. On macOS or Linux, run `npm ci`, `npm test`, and `npm start`.
2. In your desktop Chrome or Edge, manually open the printed localhost URL. Open DevTools and toggle the device toolbar. Use Responsive mode. The server binds to localhost, so use the desktop's responsive tools for mobile sizing. For physical-device checks, use a separately approved preview when one exists.
3. Review the routes below and record browser, viewport, zoom, pass or fail, and any screenshots that omit private data. [Chrome responsive viewport mode](https://developer.chrome.com/docs/devtools/device-mode)

| Viewport width | Pass criteria |
| --- | --- |
| Desktop, 1440 CSS px | Navigation fits, hero and images load, four leadership cards align, AI Lab diagram and text remain readable. |
| Tablet, 768 CSS px | Navigation and two-column cards reflow, images keep their proportions, no clipped controls or overflow. |
| Mobile, 375 and 320 CSS px | Single-column leadership cards, usable navigation menu and visible Contact fallback, with no horizontal page scroll or clipped content. |

- [ ] Open Home, About, Services, Products, Projects, AI Lab, Insights, both articles, and Contact. Follow mobile navigation, article links and Services anchors. Check the logo link, mobile menu, footer and product screenshot placeholder. Confirm photo figures display without production captions.
- [ ] Confirm real-browser image loading and responsive crops. Verify that the Workspace link points to the officially approved preview and that product screenshots remain clearly labelled as pending.
- [ ] Tab from the top of the page. Confirm the skip link becomes visible and sends focus to main content. Test forward and reverse tab order, focus visibility, mobile menu open and close with Escape, and focus return to its trigger.
- [ ] Use a screen reader to check landmark order, leadership names and roles, image descriptions, Contact controls and the live status region in an approved environment where the form renders.
- [ ] Test text zoom and reflow at the narrow width. In DevTools Rendering, emulate `prefers-reduced-motion: reduce` and confirm the page remains usable and animations or transitions follow the preference. [Chrome accessibility tools](https://developer.chrome.com/docs/devtools/accessibility/reference) · [W3C reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)

## Approved Preview and production checks

- [ ] Confirm the selected Vercel project, branch triggers, Node.js 24.x, build output and environment scope against [PRODUCTION-SETUP.md](PRODUCTION-SETUP.md).
- [ ] Verify the canonical domain, HTTPS certificate, and alternate-host redirects. Check clean URLs and canonical tags on public routes.
- [ ] Confirm `noindex` on Preview and during prelaunch. After approval, enable `SITE_INDEXABLE=true` in Production, verify `robots.txt`, ten sitemap URLs and noindex on 404, then submit the sitemap.
- [ ] Verify the deployed security headers from `vercel.json`, including CSP, anti-framing, nosniff, Referrer-Policy and Permissions-Policy. Check that approved Turnstile scripts and frames load, fingerprinted assets are cacheable, and Contact API responses have `no-store`.
- [ ] With mail delivery disabled on the approved Preview, verify the scoped Vercel Firewall rule and edge 429 behaviour. Keep public routes reachable and record the recovery window and Firewall evidence.
- [ ] Keep direct email available. Arrange a separate approved Preview live test with the exact Turnstile hostname and action, verified Resend domain and a scoped key. Confirm one labelled synthetic enquiry is received in the business inbox with the expected From and Reply-To.
- [ ] Confirm invalid or expired verification fails cleanly, short outages give clear status, and same-attempt retry avoids duplicate delivery. Keep Production's form disabled until live Preview evidence and activation approval are recorded.
- [ ] Verify an unknown route and missing asset return 404, with a usable error page and no erroneous immutable caching on missing assets. Check a disabled or unavailable Contact path has the expected fallback and usable messages.
- [ ] Assign an owner for uptime, error-rate, Firewall and delivery monitoring. Verify alert routing and access to redacted logs. Record review intervals and limit alert thresholds to agreed operational needs.

## Backup, rollback and approval

- [ ] Retain this ZIP and its checksum, the previous known-good deployment and source revision, and a snapshot of DNS, Firewall and project settings. Record environment key names and where approved credentials are managed.
- [ ] Record who can perform rollback and what triggers it. For a bad release, restore the known-good deployment, reconcile DNS, WAF and environment settings, and recheck HTTPS, key routes, indexing and Contact fallback. For a first deployment, retain and document the prior DNS or service restoration procedure.
- [ ] Record explicit production approval. Record separate permission before enabling live Contact delivery if approval leaves it disabled.
