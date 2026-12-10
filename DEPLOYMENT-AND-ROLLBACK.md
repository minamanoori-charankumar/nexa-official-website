# NEXA deployment and rollback

## Before deployment

Retain the final ZIP and its externally recorded SHA-256. Record the current known-good deployment ID, source and archive reference, canonical hostname, DNS values, Firewall rule, and environment variable names and scopes. Store credentials separately in the approved secret manager. Assign a rollback owner and agree on trigger conditions.

After explicit approval, reconcile the package in a reviewed branch in the official website repository. Keep the older NEXA and Workspace repositories separate. Check Git integration deployment triggers before any push. Follow [PRODUCTION-SETUP.md](PRODUCTION-SETUP.md) for Node 24, build and function configuration.

## Approved staging then production

1. Use an authorised Vercel Preview with the Contact fallback, restricted access where appropriate and indexing disabled. Verify build logs, route and asset statuses, browser and accessibility checks and deployed headers.
2. Once separately authorised, configure test provider settings on the approved Preview hostname. Validate the scoped Firewall rule with delivery disabled. With explicit send approval, confirm a labelled enquiry in the business inbox and record acceptance, delivery and fallback evidence.
3. Obtain production approval, confirm the actual domain and certificate, and stage the canonical production settings. A public launch may continue with direct email while the live Contact gate is open. Enable indexing only at approved public launch. Verify routing, redirects, headers, 404, SEO tags and sitemap before announcement.
4. Record deployment ID, source checksum, settings, test timestamps and reviewer sign-off. Review error, Firewall and delivery events after launch.

## Rollback

If the release breaks routes, access, indexing or Contact, restore the recorded previous deployment using Vercel Instant Rollback where available. Check the environment settings that belonged to the restored build. Verify HTTPS, expected routes, headers, indexability and Contact state. Reconcile DNS, project environment, WAF and provider configuration separately. If deployment is the first launch, use the pre-recorded DNS or service restoration plan. For an isolated live Contact fault, remove one required provider setting in the appropriate environment and approve a new build to disable online submission and retain the visible form and direct email link.

[Vercel deployment environments](https://vercel.com/docs/deployments/environments) · [Vercel rollback](https://vercel.com/docs/instant-rollback) · [Vercel environment variables](https://vercel.com/docs/environment-variables)
