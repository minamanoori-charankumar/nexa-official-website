# NEXA website review report

Review date: 7 December 2026  
Verification runtime: Windows, Node.js 24.18.0, npm 11.16.0

## Change summary

- The active Contact link keeps its ivory text and gains an underline. Narrow layouts use shrinkable grid tracks, smaller headings at the narrowest breakpoint and a compact Turnstile widget.
- The skip link can focus the main landmark. The Contact status region remains available to assistive technology while empty. The mobile menu keeps its Escape and focus handling.
- The contact client keeps the payload and original challenge for an explicit retry after uncertain delivery. It guides users who edit the draft, handles HTTP 429 and waits according to a valid Retry-After header.
- The API derives stable provider keys from the same hostname and challenge. It still enforces Siteverify hostname and action matching before mailing. Conflicting payloads are rejected. Resend throttling and in-progress responses have distinct handling.
- The README documents Turnstile dummy-response behaviour, a proposed Vercel Firewall rule and the approval sequence for repository integration and Vercel.

## Automated results

| Check | Result |
| --- | --- |
| Offline npm install | Passed |
| Build and Node.js tests | 11 HTML files generated, 21 of 21 tests passed |
| Client retry checks | Preserved payload and token, edited draft protection, HTML 429 with backoff, expired retry warning |
| API and security checks | Matched origin, content type and body limits, strict challenge metadata, malformed and dummy provider responses, fixed recipient, simulated concurrency and uncertain acceptance |
| Integration and routing | Real loopback HTTP with simulated providers, all ten public HTML routes and robots.txt, asset cache headers, 404, contact method handling and disabled-delivery fallback |
| Accessibility regression checks | Contact active state and source-palette contrast, focusable main landmark, atomic Contact status and compact widget markup |
| Production-style build fixture | Generated the sitemap and contact markup. Private placeholder values were absent from public build files. |
| Preview-style build fixture | Marked pages noindex and omitted the sitemap |

Contact delivery tests replace provider calls with controlled responses. No real credentials or outgoing enquiry were used. The baseline ZIP hash was checked before extraction and again during packaging.

## Manual results

The preview started locally. Browser access was blocked by a saved permission, so no rendered desktop or mobile, keyboard-only or screen-reader result is recorded. Source checks and loopback HTTP results are listed under automated results.

Focus manual review on the Contact fallback and navigation at desktop and narrow phone widths, the skip link and mobile menu keyboard flow, and Contact recovery and status announcements in a credentialed review environment after approval.

## Security and accessibility findings

The original current-page Contact button used burnt-orange text on charcoal. The revised stylesheet keeps the ivory label and provides a separate current-page indicator. Automated contrast coverage checks the specified palette. It does not certify the rendered site or screen-reader behaviour.

The API rejects dummy Turnstile success without the expected action and hostname. The official dummy test configuration therefore cannot verify the complete live delivery path. Review the configured widget and strict checks on an authorised non-production hostname before enabling delivery.

Use Vercel Firewall as the distributed request rate control, separate from the app's verification and idempotency. The README gives a threshold to start review and instructions to confirm the rule before enabling delivery. The rule was assessed, not configured or tested on Vercel.

## Remaining limitations and release checks

- Live Turnstile and Resend acceptance, SMTP receipt, Vercel header and routing parity, and managed Firewall behaviour require an authorised review environment.
- The retry state lives in the current page. Reloading discards it. A new challenge can create a new submission, and an expired challenge may leave an earlier outcome uncertain.
- The Workspace link was preserved. Its external availability was outside the local verification.
- GitHub was unavailable to the development workspace. Repository reconciliation and all deployment actions are pending approval.

Use the README for exact local preview, integration and deployment commands and settings.
