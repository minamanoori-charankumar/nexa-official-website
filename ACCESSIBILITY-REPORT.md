# NEXA accessibility report

## Verified

- Generated routes have accessible navigation with a single main heading and a focusable main landmark. The skip link points to that landmark on every page. The destination now has a visible focus outline.
- The mocked mobile navigation test covers Escape, focus restoration and the transition to desktop navigation.
- Tests cover visible focus rules, the active Contact state, reduced-motion CSS, responsive layout rules, and descriptive photo alt text and image dimensions.
- Contact template and handler review covered visible labels, live status markup, validated public fields, error feedback, the Turnstile widget and the available direct email link. Provider behaviour was checked with mocks.
- No generated public page contains the removed production caption. This audit does not certify WCAG conformance.

## Manual acceptance pending

The prior localhost browser attempt was rejected by a saved origin rule or managed browser policy. No evidence of a permission change was available, and no alternative hosted preview was authorised. Local HTTP worked. It does not exercise layout or assistive technology.

1. Extract the release. Start a local build with `npm ci`, `npm test`, and `npm start` from its root. On Windows use `npm.cmd`. Open the printed localhost URL manually in the reviewer's browser. If the local port is occupied, set `PORT` to a free local port before starting. If access is managed, use the approved administrator path for that origin.
2. Use Responsive mode at 1920, 1440, 1366, 768, 390 and 360 CSS px. Add 320 CSS px for reflow. Review Home, About, Services, Products, Projects, AI Lab, Insights, both articles, Contact and the custom 404. Check navigation, overflow, wrapping, CTA hit areas, cards, images and crops, forms and the footer.
3. Use Tab and Shift+Tab. Check navigation order, skip focus destination, focus visibility, open and close the mobile menu, then use Escape and verify focus returns. Inspect ordinary and high-zoom reflow.
4. Emulate reduced motion. Test with a screen reader for landmarks, heading order, photo descriptions and link labels. Verify Contact errors, status updates and the challenge in an authorised configured Preview. Record exact browser, width, assistive technology and results.
5. Use Lighthouse or equivalent once browser access is available. Record the actual score, run settings and screenshots only after measurement.

[W3C reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) · [W3C status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) · [Chrome responsive review](https://developer.chrome.com/docs/devtools/device-mode)
