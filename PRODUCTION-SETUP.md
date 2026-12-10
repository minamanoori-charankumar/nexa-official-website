# NEXA Production Setup

All actions in this guide are for an authorised release operator **after explicit approval**. The candidate contains source and instructions. No Vercel, Cloudflare, Resend, DNS or GitHub settings have been changed.

## 1. Stage the project

Use the authorised NEXA website project and the reviewed source root. Confirm Git deployment triggers before connecting a branch. The existing configuration uses the **Other** framework preset, Node.js **24.x**, `npm ci`, build command `npm run build`, output directory `dist`, clean URLs and no trailing slash. The root `api/contact.js` is the Contact function. Keep the existing CSP and function settings in `vercel.json`. Start from a restricted Preview deployment with the credential-free Contact fallback. [Vercel Node.js runtime](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) · [Vercel project configuration](https://vercel.com/docs/project-configuration) · [Vercel deployment environments](https://vercel.com/docs/deployments/environments)

## 2. Exact environment variables

Enter deployment variables in **Vercel → Project → Settings → Environment Variables**. Scope Preview values to the designated review environment or branch. Configure build and runtime for the same intended environment. Changes require a new deployment. Store secrets as Sensitive where available. [Vercel environment variables](https://vercel.com/docs/environment-variables) · [Vercel Sensitive variables](https://vercel.com/docs/environment-variables/sensitive-environment-variables)

| Name | Preview | Production | Purpose and visibility |
| --- | --- | --- | --- |
| `SITE_URL` | Leave unset for ordinary review. An authorised preview HTTPS origin may be used if specifically testing canonical markup. | Required for public canonical URLs and sitemap. Use the approved canonical HTTPS origin, without path, query, fragment or embedded credentials. | Public origin. A fictitious example is `https://www.example.com`. |
| `SITE_INDEXABLE` | Set `false`. | Set `false` for private acceptance, then set literal `true` only at approved public launch. | Non-secret. With a valid origin, it controls indexable metadata and sitemap generation. |
| `TURNSTILE_SITE_KEY` | Leave unset for initial review. Use a dedicated Preview widget for approved live testing. | Use a separate production widget key only after live verification and approval. | Public widget key rendered in the page. |
| `TURNSTILE_SECRET_KEY` | Leave unset until the approved live Preview test. Use the corresponding Preview secret. | Use the matching production secret, scoped to Production. | **Secret.** Validates the widget token server-side. |
| `CONTACT_ALLOWED_HOSTNAMES` | Use the exact approved Preview hostname for the live test. | Use the exact canonical form hostname. Add other explicitly approved form hostnames only if needed. | Non-secret, server-side. Comma-separated hostnames, with no scheme, port, path or wildcard. |
| `RESEND_API_KEY` | Leave unset until the approved live Preview test. Use a scoped test sending key. | Use a separate production sending key only after approval. | **Secret.** Sends email through Resend. |
| `CONTACT_FROM_EMAIL` | Sender at the approved, verified Preview sending domain. | Sender at the approved, verified production sending domain. | Non-secret, server-side. Example format `NEXA <contact@notifications.example.com>`. |

`VERCEL_ENV` is Vercel-provided when system variables are exposed. Confirm the build sees the correct environment and keep `SITE_INDEXABLE=false` explicitly scoped to Preview. `PORT` is for the local preview only. The project defaults to port 3000. Use `.env.example` as the local variable-name reference and keep private local values in the ignored `.env`.

**Contact activation gate:** the form is always visible. The build includes the public widget key only when all five contact variables are non-empty. The send button starts disabled and becomes available after Turnstile verification. The function requires the same complete configuration at runtime. Leave `RESEND_API_KEY` unset in Production until the approved Preview end-to-end test passes and production activation is authorised. Direct mail links remain present on the Contact page. The application sends to the fixed mailbox `contact.nexa.techx@gmail.com` and uses the submitter's validated email as Reply-To. A Preview live test will reach that same mailbox.

## 3. Configure Cloudflare Turnstile

1. In the Cloudflare dashboard, open **Turnstile → Add widget**. Create a Managed widget for the authorised stable Preview hostname. Create a separate widget for the canonical production form hostname when approved. Enter hostnames without paths, schemes or ports. Keep the app-side hostname allowlist aligned with the exact form hosts.
2. Store the widget site key and its matching secret under the variables above, scoped by environment. The existing form sets action `nexa_contact`. The server calls Siteverify and requires a successful response with that action and the exact request hostname. The site allows the Turnstile host in CSP. Verify script and frame loading on the authorised Preview.
3. Use the project's mocked provider tests for automated coverage. Cloudflare's dummy success response uses `example.com` and omits the action, so it cannot pass this application's exact production checks. Keep those checks intact. For end-to-end acceptance, use the real approved Preview widget on the matching HTTPS hostname.

[Turnstile setup](https://developers.cloudflare.com/turnstile/get-started/) · [Hostname management](https://developers.cloudflare.com/turnstile/additional-configuration/hostname-management/) · [Server-side validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) · [Dummy testing behaviour](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)

## 4. Verify the Resend sending domain and recipient

1. In **Resend → Domains → Add domain**, select a domain or dedicated sending subdomain owned by NEXA in the appropriate region. Publish the exact DNS record types, names, priorities and values Resend provides. Verify SPF and DKIM and any provider-required return-path records. Keep the organisation's existing inbound mail records intact. Confirm **Verified** in Resend.
2. Set `CONTACT_FROM_EMAIL` to an address on that exact verified domain or subdomain. Keep the Gmail business address as recipient and direct-email fallback. Confirm the owner can receive and reply from that inbox. The Gmail address is separate from the verified sending domain.
3. Create a sending-only API key for the verified domain where supported. Scope separate keys to Preview and Production. Store only the key for the intended environment. Keep values out of source, logs, tickets and screenshots.
4. Once explicitly authorised, send one labelled synthetic enquiry through the real Preview form. Record the accepted status and timestamp, confirm arrival in the fixed business inbox, and verify From, Reply-To and content. Check the spam folder if needed and correlate with the provider event. Provider acceptance and inbox delivery are separate outcomes. Preserve the fallback during and after this test.

[Resend domain verification](https://resend.com/docs/add-a-domain) · [Sending-only API keys](https://resend.com/changelog/new-api-key-permissions) · [Send Email API](https://resend.com/docs/api-reference/emails/send-email)

## 5. Configure Vercel Firewall

In the selected project's **Firewall → Configure → New Rule**, start with the following scoped rule. Verify the current project plan supports the chosen settings.

| Setting | Initial value |
| --- | --- |
| Path | Exact `/api/contact` |
| Method | `POST` |
| Action | Rate Limit using fixed window |
| Source key | Source IP |
| Window and limit | 60 seconds, 10 matching requests per IP |
| Over limit | **Too Many Requests (429)** |

Test on an authorised isolated Preview with delivery disabled. Confirm ordinary endpoint responses below the limit, a 429 above it, and recovery when the window resets. Check Firewall events to confirm the excess requests were stopped at the edge. Verify unrelated public pages still respond. If the edge returns a Retry-After header, record how the client honours it. Tune for legitimate retries and shared IPs and record the prior rule so it can be restored. Verify the rule on the intended site before enabling delivery.

[Vercel rate-limiting configuration](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)

## 6. Domain, indexing, monitoring and rollback

- Add the approved domain in **Vercel → Project → Settings → Domains**, use the DNS records Vercel shows and confirm certificate issuance. Verify HTTPS and the redirect from each alternate host to the canonical host. Keep the form on the same origin as its endpoint. [Vercel custom domains](https://vercel.com/docs/domains/working-with-domains/add-a-domain)
- On the approved public build, check canonical tags, `/robots.txt`, all ten indexable URLs in `/sitemap.xml`, and noindex on the custom 404. Keep restricted or nonindexable previews separate. Submit the production sitemap only once indexing is approved. [Google noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing) · [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview)
- Record baseline status checks, assign a monitoring owner and verify Vercel runtime logging, Firewall events and Resend activity. Monitor error status, rate-limit events and delivery or bounce counts. Store only redacted evidence. [Vercel Runtime Logs](https://vercel.com/docs/logs/runtime)
- Retain the release ZIP and digest, prior deployment ID, non-secret project configuration, DNS records, WAF settings and the location of credential references. For a rollback, restore the recorded known-good deployment using Instant Rollback where available, then verify domain, headers, indexing and contact state. Rollback restores an earlier build and may restore stale environment configuration. Reconcile DNS, WAF and credentials separately. For a first launch with no previous deployment, record how to restore the prior route or remove the new domain assignment and reinstate the former DNS records. [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback)

Use [RELEASE-CHECKLIST.md](RELEASE-CHECKLIST.md) to record sign-off before scheduling production deployment. Follow [SEO-CHECKLIST.md](SEO-CHECKLIST.md) for canonical metadata, the social card, Organization data and Search Console. Keep the domain and indexing gate separate from live Contact activation. [DEPLOYMENT-AND-ROLLBACK.md](DEPLOYMENT-AND-ROLLBACK.md) records the staging order and recovery procedure.
