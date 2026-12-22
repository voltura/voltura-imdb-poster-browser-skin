# 1.7.0 release validation

- The 22,430-byte ZIP has SHA-256 `8fca34e452759f9310eb4e352d0cc936b992bd36dd0b00bae4d085e8455289cd`. The build and manual download match. The manifest permissions are unchanged.
- All 13 unit tests, 12 browser scenarios and 13 regression scenarios passed locally. The packaged extension tests cover credits loaded from the photo viewer, keyboard navigation, arrow styling, trailer selection, missing trailers, cancellation and narrow layouts. Website tests passed at 320, 390, 720 and 1280 pixels.
- In regular Chrome the installed version showed no credits on Henry Cavill’s [photo page](https://www.imdb.com/name/nm0147147/mediaviewer/rm2862250241/). A temporary isolated run of the shared script with RT off and a distinct host ID loaded 40 titles including 32 movies, opened the Stardust trailer in IMDb’s player, and returned to photo 523 of 535. This initial check used the development script before the keyboard focus fix.
- YouTube confirmed publication of the [captioned demo](https://youtu.be/s0SXxxa7KWM) as unlisted and reported no issues.
- After IMDb’s human verification, the packaged 1.7.0 extension ran in Chrome for Testing against live IMDb with no network mocks. Luc Besson’s wall showed 106 movies among 135 titles. The Fifth Element showed a 71% critic score and linked to vi854720793. Captured both Store screenshots at 1280 × 800.
- The same packaged build loaded 32 movies among 40 titles from Henry Cavill’s photo viewer. Stardust linked to vi4018471193. After ArrowRight and Escape the poster browser was closed and the original photo URL was unchanged.
- The [GitHub release](https://github.com/voltura/voltura-imdb-poster-browser-skin/releases/tag/v1.7.0) includes the ZIP and its checksum. Extension checks, website checks and Pages deployment succeeded for commit 840e7fa. The published ZIP matched the SHA-256 above. The live homepage, privacy policy, userscript, social image and demo matched the release files.
- Chrome Web Store confirmed submission at 14:41 CET on 22 December 2026. Package information showed 1.7.0 pending review and 1.6.0 published. Automatic publication was selected.
- At 15:08 CET the same day, Google confirmed resubmission of the unchanged 1.7.0 package after the global promo video was replaced with the [narrated demo](https://youtu.be/KFiVdGlncsI). Automatic publication was selected. Reloading the dashboard confirmed the new video URL, 1.7.0 pending review and 1.6.0 published.

# 1.6.0 release validation

21 December 2026, Windows, Node 26.15.1 and Playwright 1.65.0.

- Rebuilding twice produced the same 21,071-byte ZIP. Both the dist and manual download archives have SHA-256 `20625a24f8b339c7e007ab99d793b9dbb8bc038954245a00df5204d8872961d3`. Manifest scope and permissions are unchanged.
- All 13 unit tests, 12 existing browser scenarios and 11 additional regression scenarios passed with the packaged code and controlled transport. Tests include same-title poster handling, localized labels, asynchronous pagination, multi-role credits, search aliases, 500 titles, stable selection and focus, short windows, SVG alignment, small hover highlights, RT outage recovery and preference changes across tabs.
- In the same local six-input probe with 500 synthetic titles and unchanged matches, input plus forced layout took 2–5 ms (previously 65–154 ms). Adding unrelated page content changed no grid children for 135 and 500 titles.
- A separate 1.6.0 packaged Chromium integration check used an intercepted IMDb person document with The Fifth Element. Real image requests returned 300 and 700 pixel posters. The real extension worker returned the correct 71% critic score. The sample preview uses a fixed set of credits and scores, separate from this integration check.
- Regular Chrome was used to inspect live IMDb page structure and the previously installed experience. Clean automated IMDb browsing was blocked by HTTP 403 or a human verification challenge. No full 1.6.0 live IMDb pass, real Tampermonkey installation, or assistive technology session is claimed.
- Website checks passed at widths of 1280, 720, 390 and 320 CSS pixels. Verified the preview and install action, anchored sections, ZIP path, copied userscript, privacy page and social image background. Visually inspected the 1200 × 630 JPEG and the captioned demo. FFmpeg decoded the complete video.
- Two independent review passes covered the changes. Fixes include late controls, invalidation of stale rows, merging repeated roles, valid empty Rotten Tomatoes pages, background preference updates, separating promo generation tasks and identifying the store and manual versions.

- GitHub Pages deployed commit `2d9f6f3`. Extension and website checks passed. The public homepage, privacy page, userscript, social image, MP4 and ZIP matched the release files.
- The Chrome Web Store confirmed submission of 1.6.0 on 21 December 2026. The dashboard showed **Pending review** and listed 1.5.1 as published.

## Historical validation

# Validation — extension 1.5.1

Date: 1 November 2026.

- `npm run build`: passed. ZIP includes a root manifest, content script, module service worker and 16/32/48/128px PNG icons. No dependencies or remote executable code are shipped.
- Package SHA-256: `4019fa562a81081f1ab6e176a6767183d535743e3670e7ebcee6b1f312c36e61`.
- `npm test`: 13 tests passed for sender and destination restrictions, anonymous requests, HTTP/permission failures, timeout/abort, worker initialization, storage hydration/failure/expiry, and exact shared userscript body in the ZIP.
- `npm run test:browser`: 12 scenarios passed in a clean Chromium profile with the actual unpacked extension, without Tampermonkey. Covered every sort, search, Movies/All credits, added credits and merged roles, current opaque category IDs and label-based accordions, RT 0% and 60% thresholds, missing/ambiguous/year-mismatched RT results, two-request concurrency, missing posters, navigation/swipe, closing/focus/scroll restoration, cache reload/expiry, worker stop/restart, URL restrictions, and duplicate prevention in either installation order. Rotten Tomatoes transport was mocked for deterministic results; these tests do not establish live third-party availability.
- Userscript-only behavior: passed with Tampermonkey API stand-ins, including graceful RT request failure. Version 1.5.1 adds a shared compatibility fix after live verification found that IMDb now uses opaque department IDs and label-based accordions; both installation methods receive the same fix.
- `npm run test:website`: passed at 1280, 720 and 390px, including both installation methods, no horizontal overflow, installation anchors, copying the original userscript, ZIP download and privacy navigation. Mobile screenshot and icon visually inspected.
- `npm audit`: installation reported zero vulnerabilities; production-dependency audit also passed.
- `git diff --check`: passed.

## Live checks and publication

- Separate headless Chromium live check: IMDb returned HTTP 403 for Luc Besson. This is not a functional live-data pass. No fixture screenshots are used as store screenshots.
- Regular Chrome: the user installed the standalone extension and disabled the userscript. Real IMDb posters and Rotten Tomatoes scores loaded. After reloading version 1.5.1, Luc Besson's credits loaded automatically from 40 to 135 unique titles, including 106 movie titles. Single-poster view displayed The Fifth Element, IMDb 7.6 and RT 71%; closing restored the page. Genuine 1280 × 800 JPEG screenshots of the grid and single-poster view are in `store/screenshots/`.
- Bette Midler's live actress page also loaded from 33 to 79 unique titles automatically, including 45 movie titles. Real RT results included Divine Madness at 100% and Hocus Pocus at 42%.
- GitHub Pages: commit `b8092cf` built successfully. Product page, privacy page and versioned ZIP returned HTTP 200. Downloaded ZIP SHA-256 matches the tested package.
- Real Rotten Tomatoes request through `createRatingHandler` with native Node fetch: passed, returning 111,384 characters of search HTML with media rows for The Fifth Element. This verifies the remote endpoint and worker request code, but not Chrome host-permission enforcement or live IMDb parsing.
- Version 1.5.1's public ZIP returned HTTP 200 and matched the package SHA-256 above after GitHub Pages built commit `9c1515f`.
- Chrome Web Store accepted **version 1.5.1** for review on **1 November 2026**. Item ID: `enkeicnpgjfgaacchhbbdfhiblogekgb`; confirmed status: **Pending review**; confirmation: “Your extension was submitted for review.”
- Store materials saved: Voltura AB description with no userscript-manager references, Entertainment category, English, homepage/support links, icon, two genuine extension screenshots, permission justifications, website-content disclosure, all three limited-use certifications, public privacy URL, and reviewer instructions. Remote executable code is declared **No**.
- Distribution verified: **Free of charge**, **Public**, **All regions**. Automatic publication after approval was checked in the final submission dialog. Public store availability remains subject to Google's review; the website retains the ZIP and userscript routes meanwhile.
- Promo follow-up: generated original 440 × 280 and 1400 × 560 RGB PNG tiles without alpha, plus a roughly 30-second 1920 × 1080 H.264 video using real extension screenshots and readable English captions. Image metadata, script syntax, full MP4 decoding and representative visual scenes passed. Reproduction: `npm run build:promo` with `FFMPEG_PATH` set to encode the MP4.
- YouTube confirmed publication of https://www.youtube.com/watch?v=2qSl6gYvuIM as an **unlisted** video on the owner's Joakim Skoglund channel; embedding was checked and copyright checks completed with no issues found. A custom thumbnail was prepared locally but not uploaded because YouTube requires channel phone verification.
- Both promo tiles and the global video URL were saved in the store listing. At the owner's explicit request, the earlier review was canceled and the complete version 1.5.1 listing was **resubmitted on 1 November 2026 at approximately 21:51 CET**. Google confirmed “Your extension was submitted for review”; status returned to **Pending review**. Automatic publication remained checked. No extension-code or permission changes were made for this promo follow-up.
