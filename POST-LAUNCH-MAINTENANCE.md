# NEXA post-launch maintenance

## Launch and monitoring

Assign a named operational owner before launch. Confirm alert recipients and the current deployment ID. Monitor public route uptime, HTTP 404 and 5xx, the Contact 4xx and 429 rate, Turnstile verification failures, Resend delivery events and bounce counts. Use the Vercel Runtime Logs and Firewall views and the Resend dashboard. Keep only redacted evidence and avoid logging request bodies or challenge tokens.

For an incident, record time, environment, route, status, deployment ID and request identifier. Compare Vercel runtime status with edge and provider events. Check the approved hostname and settings scopes, then isolate DNS, challenge validation and delivery failures. Preserve the direct-email fallback. If recovery requires reconfiguration or rollback, follow [DEPLOYMENT-AND-ROLLBACK.md](DEPLOYMENT-AND-ROLLBACK.md).

## Monthly checklist

- [ ] Check canonical URLs, certificates, redirects, sitemap and Search Console reports.
- [ ] Check key public routes, internal links, assets, 404 status and the Contact fallback. Verify external destinations separately.
- [ ] Review failures, rate-limit tuning, provider domain health and mailbox access. Send an acceptance message only when authorised.
- [ ] Review relevant Node 24 security updates, npm advisories and Vercel runtime notices. Update in isolation, run `npm ci`, `npm test` and `npm audit --json`, review the diff and use an approved Preview before release.
- [ ] Check keyboard navigation, mobile reflow and contrast on changed pages. Retain dated real-browser evidence.
- [ ] Snapshot non-secret settings, prior deployment reference, current source archive and checksum. Verify that the archived source can be extracted and built.
- [ ] Review company copy, leadership, screen imagery and project facts against approved material. Document owners and approvals for changes.

[Vercel Runtime Logs](https://vercel.com/docs/logs/runtime) · [Vercel Firewall](https://vercel.com/docs/vercel-firewall/vercel-waf) · [Resend delivery events](https://resend.com/docs/dashboard/emails/introduction)
