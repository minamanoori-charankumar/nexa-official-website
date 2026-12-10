# NEXA website upgrade review

## Before and after

| Area | Reviewed baseline | Upgrade |
| --- | --- | --- |
| About | General team placeholder | Four leadership profiles with the approved names and roles, using initials |
| General imagery | Decorative CSS artwork and text-led pages | Seven clearly labelled original photographic-style AI illustrations, delivered locally in WebP and JPEG |
| Products and Projects | Decorative product panels | Status-led layouts, an official Workspace screenshot placeholder and the existing public preview link |
| AI Lab | Overview of research interests | NEXA Multi-Agent Intelligence proposal with an architecture diagram, seven specialist roles, workflow safeguards, proposed stack and illustrative development scenario |
| Contact | Validated form and retry behaviour | Same API and configuration. Illustrative image on the Contact page. |
| Local preview | Base web asset types | Serves image variants with correct media types and returns HTTP 404 for missing files |

## Automated results

Windows, Node.js 24.18.0 and npm 11.16.0. Installation succeeded with `npm ci`. The production build produced 11 HTML pages. All **30 tests passed**, including the original 21 and nine new tests.

| New coverage | Result |
| --- | --- |
| Leadership and proposal | Exact names, roles and initials. Proposal status, navigation link, seven roles, safeguards and proposed stack. |
| Product and project claims | Existing Workspace URL and the labelled screenshot placeholder. No stock or generated product capture. |
| Image output | Seven registered illustrations, descriptive alt text, source dimensions, local fingerprints, two widths, WebP and JPEG, correct HTTP media types. |
| Image loading and failure handling | High-priority Home image, lazy loading elsewhere, local asset 404, a clear error for a declared missing build asset. |
| Accessibility and responsive rules | Mocked keyboard Escape and focus restoration, desktop menu visibility, desktop/tablet/mobile leadership layout rules, focus styling and the reduced-motion CSS preference. |

## Manual checks and limitations

The generated hero and six editorial scenes were visually inspected at preview size to verify subject matter and panel boundaries. Each of the 28 output files was checked with FFprobe for the intended dimensions. Browser access to the local preview is blocked by a saved permission setting. Rendered layout at desktop, tablet and mobile widths, keyboard operation in a real browser and screen-reader output remain unverified.

Official leadership portraits, Workspace captures and further project captures were unavailable. The public Workspace link remains present. Its external availability was outside loopback testing. Production Turnstile, delivery and Vercel settings remain outside this isolated review. No credentials were configured, and no GitHub or Vercel actions were taken.

## Release checklist

1. Check Home, About, AI Lab and Contact at approximately 1440, 768 and 375 CSS pixels. Confirm no horizontal scrolling and that the cards and architecture flow reflow as intended.
2. Use Tab, Shift+Tab and Escape to check the skip link, navigation focus and mobile menu. Enable reduced motion and confirm the site remains usable. Check Contact status announcements with a screen reader in an authorised configured review environment.
3. Review the image captions and optional official replacements. Keep illustrative imagery distinct from NEXA personnel, facilities and client proof.
4. Compare the upgraded source with the working repository before proposing a PR. Confirm which pushes or PRs trigger Vercel previews. Apply the Vercel and Contact review checks in the README only on an approved review deployment.
