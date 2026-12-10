# NEXA image inventory

The seven general-site images are original AI-generated photographic illustrations commissioned for this upgrade after the review decision allowed illustrative imagery. This inventory records image provenance. The public photo figures use descriptive alt text. The scenes depict illustrative people and spaces. None is presented as a NEXA portrait, office, facility, client engagement, or product capture.

## Source and rights record

| Slot | Used on | Subject | Source and licence record |
| --- | --- | --- | --- |
| `home` | Home hero | People reviewing a laptop in a daylit workplace | Original OpenAI image generation for this project. No third-party stock licence or credit. |
| `about` | About | Empty daylight meeting room | Original OpenAI image generation for this project. No third-party stock licence or credit. |
| `software` | Services, software development | Coding workstation | Original OpenAI image generation for this project. No third-party stock licence or credit. |
| `security` | Services, cybersecurity | Server-room aisle | Original OpenAI image generation for this project. No third-party stock licence or credit. |
| `lab` | AI Lab | Two people reviewing papers at a workbench | Original OpenAI image generation for this project. No third-party stock licence or credit. |
| `insights` | Insights | Notebook, pen and laptop on a desk | Original OpenAI image generation for this project. No third-party stock licence or credit. |
| `contact` | Contact | Daylit office corridor | Original OpenAI image generation for this project. No third-party stock licence or credit. |

Assets are stored in `src/assets/photos/`. Each scene has WebP and JPEG at two widths. Home uses 600 × 400 and 1200 × 800 pixels. The six editorial scenes use 376 × 164 and 752 × 328 pixels. The build fingerprints filenames, preserves same-origin asset delivery and emits responsive sources with dimensions, descriptions and loading hints. A local JPEG fallback is included for each scene.

## Assets awaiting approval

| Placement | Current display | Required before replacing it |
| --- | --- | --- |
| Leadership | Initials and the four approved names and roles | Individually approved portraits and permission for public use |
| NEXA Workspace on Home, Products and Projects | Official screenshot pending and the existing public preview link | An approved screenshot captured from the genuine NEXA Workspace, cleared of private account data |
| Additional Projects | Existing project and research descriptions and status labels | Approved captures from the actual work and verification of project status |

No Pexels assets were bundled. The stock-image source was evaluated, but a workspace download was blocked. The final imagery uses the approved generated-illustration option.

To add an approved photograph or Workspace screenshot later, save its resized image files in `src/assets/photos/`, add the slot to `src/photos.mjs`, and record the source, photographer or owner, permission or licence terms, and placement here. Use descriptive alt text, a local JPEG or PNG fallback, and additional WebP or AVIF variants when available. For Workspace use the `product` provenance kind. Run the build, local route checks and browser review before release.
