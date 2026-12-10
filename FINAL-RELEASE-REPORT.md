# NEXA Final Release Report - Contact Us V3

V3 fixes the missing Contact form in clean builds. The nine categories, all enquiry fields and the direct email link now render on `/contact` even when there is no `.env`. When provider configuration is incomplete, visitors can see the form, but the Send enquiry button is disabled and the page explains how to contact NEXA by email.

## Submission and security

- The build passes a public-only configuration object to the Contact template. It includes the Turnstile site key only if all required settings are present. The Turnstile secret, Resend API key, sender and allowed hostnames are not serialized.
- In a configured build, the site loads Turnstile on Contact and keeps Send enquiry disabled until verification. Widget errors, expiry and script-load failures are handled without sending. With JavaScript disabled, the form remains visible, submission is disabled and the email option remains available.
- Existing field validation, draft preservation, duplicate prevention and same-attempt retries are retained. The Contact API and Vercel configuration are byte-for-byte unchanged. Only confirmed backend acceptance shows success. Resend acceptance and inbox receipt are separate checks.
- The 11 pages, Contact Us navigation, all 28 photograph variants and the existing Workspace link are preserved. Production deployment, email activation and indexing were not performed.

## Immutable rollback references

Match the SHA-256 before restoring either existing archive. Each archive is retained as a separate file.

| Version | Existing archive | SHA-256 |
| --- | --- | --- |
| V1 | `NEXA-FINAL-RELEASE.zip` | `88abdbc704137e144567ae0abdd9f9f3ae67426ec3822cc78069b4c7058b2f76` |
| V2 | `NEXA-FINAL-RELEASE-V2.zip` | `b9f7be650c374912891e137468c932dc288b3526494c2cd2dc2ada4725e91b03` |

Use [FINAL-TEST-REPORT.md](FINAL-TEST-REPORT.md) for verification scope and outstanding browser and provider checks. For an authorized deployment, use [PRODUCTION-SETUP.md](PRODUCTION-SETUP.md) and [DEPLOYMENT-AND-ROLLBACK.md](DEPLOYMENT-AND-ROLLBACK.md). The SHA-256 of V3 accompanies the ZIP in the separate `SHA256SUMS.txt`.
