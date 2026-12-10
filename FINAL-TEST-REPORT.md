# NEXA Final Test Report - Contact Us V3

## Clean build evidence

The build without production credentials printed the following.

```text
Built 11 HTML pages. Contact form included. Online submission disabled (contact configuration incomplete). Search indexing disabled.
```

Inspection of the generated `dist/contact.html` confirmed an unhidden enquiry form, all nine categories, all six labelled enquiry controls, a disabled submit button, a status explanation and a direct email link. The unconfigured build emits no widget key and does not initialize Turnstile.

| Check | Result |
| --- | --- |
| Fresh release extraction | File inventory and SHA-256 for each file matched the V3 source. The two rollback archive hashes matched their approved digests. |
| Tools | Node.js 24.18.0 and npm 11.16.0. |
| Install, build and full suite | Passed. 49 tests passed, including six new V3 regression tests. No failures or skipped tests. |
| Unconfigured and configured builds | Actual HTML generated in clean temporary directories. The site-key-only build stayed disabled. The complete mocked configuration emitted the public key and kept submission disabled until browser-side verification. |
| Private configuration | Fixture markers for the Turnstile secret, Resend API key, sender and allowed hostname were absent from generated files and build stdout. Test strings are synthetic and cannot activate live delivery. |
| Client behavior | Simulated Turnstile script loading, widget errors, expiry, verification, retry and double-submit behavior. API integration used mocked providers. |
| Regression and audit | The 11 page results, internal links and all 28 served image variants were checked over loopback. API and Vercel configuration stayed byte-for-byte identical to V2. `npm audit` found zero vulnerabilities. |

## Reproduction

Extract V3 to an empty directory and use Node.js 24.

```powershell
npm.cmd ci
npm.cmd test
npm.cmd audit --json
npm.cmd start
```

The preview URL is `http://localhost:3000/contact`. With no Contact configuration, expect the complete form, disabled Send enquiry and visible direct email.

## Pending acceptance

V3 did not undergo real-browser desktop or mobile, keyboard, screen-reader, reduced-motion or live Turnstile testing. Provider acceptance was simulated. Gmail inbox receipt, the live Vercel Firewall rule and deployed routing still require an approved Preview test.
