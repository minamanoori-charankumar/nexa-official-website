# NEXA SEO checklist

- [x] Unique page titles and descriptions checked for all 11 pages. Descriptive routes and internal links were preserved.
- [x] Verified default noindex without a production origin and explicit launch flag. Synthetic Preview omitted the sitemap even with the flag incorrectly set.
- [x] Synthetic Production with a test origin generated 10 canonical sitemap URLs, a robots sitemap reference, and kept the 404 noindex.
- [x] Configured routes emit Open Graph title, description, absolute URL, JPEG sharing image, dimensions and alt text. The homepage emits Organization JSON-LD from the approved company name, tagline, email and configured URL.
- [ ] Confirm the actual canonical HTTPS host and preferred alternate-host redirects. Use that origin as `SITE_URL`. Keep `SITE_INDEXABLE=false` in Preview and on any prelaunch build.
- [ ] On explicit launch approval, set `SITE_INDEXABLE=true` in Production and validate the deployed canonical tags, image URLs, `/robots.txt`, sitemap and custom 404. Check an actual social share preview and validate the Organization record on the approved URL.
- [ ] In Google Search Console, add the approved domain property. Verify ownership with the DNS TXT record provided by Google. Submit the canonical sitemap and use URL Inspection for the homepage and any priority routes. Review indexing reports and resolve live errors. Submission alone does not establish indexing.
- [ ] Keep internal references to production captions out of public metadata and public page copy. Preserve descriptive alt text and accurately labelled screenshot placeholders.

[Google Organization structured data](https://developers.google.com/search/docs/appearance/structured-data/organization) · [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview) · [Google noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing) · [Search Console ownership verification](https://support.google.com/webmasters/answer/9008080)
