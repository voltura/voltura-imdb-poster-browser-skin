# Voltura IMDb Poster Browser

Browse a person's IMDb acting, writing, producing, and directing filmography as a poster grid or one poster at a time, without leaving their page.

**[Add to Chrome for free](https://chromewebstore.google.com/detail/voltura-imdb-poster-brows/enkeicnpgjfgaacchhbbdfhiblogekgb?utm_source=github&utm_medium=referral&utm_campaign=poster_browser_launch&utm_content=readme)** · [Watch the demo](https://imdb.voltura.se/#demo)

Filter by role, search for titles or characters without typing accents, and compare IMDb and Rotten Tomatoes scores side by side. You can turn off Rotten Tomatoes lookups at any time.

## Standalone Chrome extension

1. Open the [Chrome Web Store listing](https://chromewebstore.google.com/detail/voltura-imdb-poster-brows/enkeicnpgjfgaacchhbbdfhiblogekgb) and click **Add to Chrome**.
2. Confirm with **Add extension**.
3. Open or refresh an IMDb person page and click **Browse posters**.

Chrome updates store installations automatically. If you previously installed the ZIP, remove or disable the unpacked copy at `chrome://extensions` before switching to the store version, then refresh IMDb. Removing the old copy also removes its cached ratings.

If you’ve used the poster browser, [leave an honest review in the Chrome Web Store](https://chromewebstore.google.com/detail/voltura-imdb-poster-brows/enkeicnpgjfgaacchhbbdfhiblogekgb/reviews). If you run into a problem, [report it here](https://github.com/voltura/voltura-imdb-poster-browser-skin/issues).

### Manual installation (alternative)

1. Download [version 1.7.0](https://imdb.voltura.se/downloads/voltura-imdb-poster-browser-1.7.0.zip) and extract the ZIP into a folder you will keep.
2. Open `chrome://extensions`, enable **Developer mode**, select **Load unpacked**, and choose the extracted folder containing `manifest.json`.
3. Open or refresh an IMDb person page and click **Browse posters**.

To update this unpacked installation, extract the latest ZIP into the same folder, reload the extension at `chrome://extensions`, and refresh IMDb.

The extension runs on IMDb person pages, checks IMDb for trailers, retrieves Rotten Tomatoes ratings and uses local storage. See the [privacy policy](https://imdb.voltura.se/privacy.html).

If both methods are installed, the first to start supplies the interface and the other skips it. To choose which one runs, disable the other and refresh IMDb. Rating caches remain separate.

## Tampermonkey userscript — install in Google Chrome

1. Install the **Tampermonkey** extension from the [Chrome Web Store](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo).
2. Open `chrome://extensions` in Chrome's address bar. Find **Tampermonkey**, click **Details**, and turn on **Allow User Scripts**.
3. Open [imdb-poster-browser.user.js](imdb-poster-browser.user.js) in this repository. Click the **Copy raw file** button to copy the entire script.
4. Click Chrome's **Extensions** puzzle icon, select **Tampermonkey**, and choose **Create a new script…**.
5. Delete all the example code in the editor, then paste the script you copied. Press **Ctrl+S** to save it. Make sure the script is enabled in the Tampermonkey dashboard.
6. Open or refresh a person's page on [IMDb](https://www.imdb.com/). Click **Browse posters** in the bottom-right corner.

If the button does not appear, check that Tampermonkey and the script are enabled, **Allow User Scripts** is on, and Tampermonkey has permission to run on IMDb. Then refresh the actor's page. See [Tampermonkey's permission guide](https://www.tampermonkey.net/faq.php#Q209) for help.

## How to use

- The **Poster grid** opens by default. Use **↑** / **↓** to scroll, or scroll normally. Select a poster to open it on its own.
- You can also use **Browse posters** while viewing a person's photos on IMDb. Closing the poster browser returns you to the same photo.
- In the single-poster view, use **←** / **→**, the arrows, or swipe to browse. The full-height areas beside the poster stay clickable. The framed arrows turn gold on hover. Returning to the grid restores the current poster and keyboard focus. **Home** and **End** jump to the first and last title.
- Filter by Acting, Writing, Producing or Directing when multiple departments are available. Shared titles count once. Search by title, original title or character without needing accents. Most rated appears when every rated title has an exact vote count.
- Choose **Movies** or **All credits**, and sort by newest, oldest, title, **IMDb rating ↓**, or **Rotten Tomatoes rating ↓**. Highest IMDb rating is the default. Unrated titles appear last when sorting by rating, including films with a 0% RT score above those without a score.
- Posters that are missing or fail to load show the title and year instead.
- Compact Rotten Tomatoes score links sit beside the year and IMDb score below posters, with a red tomato for **Fresh** (60% or higher) and a green splat for **Rotten** (below 60%). Hover for the full meaning. Links appear only when a critic score is available. Ratings normally load as posters come into view and are cached for 24 hours. Choosing **Rotten Tomatoes rating ↓** loads ratings for all matching titles and updates their order as results arrive; progress appears above the posters. Matches require the same title, release year and compatible type. Use RT on or RT off to change the saved preference. Failed lookups can be retried in place.
- Remaining acting, writing, producing, and directing credits load automatically when you open the poster browser. Progress appears above the posters.
- **Open on IMDb** opens the title page in a new tab. When IMDb lists a trailer, **Play trailer** opens it in a new tab and keeps your place in the poster browser. Press **Esc** or click **×** to close the browser.

Each poster shows the person’s credit categories and available role details in both views. Titles shared by several categories appear once.

The script uses the acting, writing, producing, and directing credits available on the IMDb page. It runs on person pages (`imdb.com/name/nm…`). Tampermonkey also requests access to `www.rottentomatoes.com` to retrieve critic scores, without an API key. IMDb or Rotten Tomatoes page changes may affect it.

## Update the userscript

Copy the latest contents of [imdb-poster-browser.user.js](imdb-poster-browser.user.js), replace the code in your existing Tampermonkey script, save with **Ctrl+S**, and refresh IMDb. Keep only one copy enabled. Allow access to `www.rottentomatoes.com` if Tampermonkey asks.

This project is independent of IMDb, Rotten Tomatoes, and Tampermonkey. Poster images and title information come from IMDb; critic scores come from Rotten Tomatoes.

## Develop and package

Requires Node.js 24 or later. Run `npm ci`, `npm run build`, `npm test`, then `node node_modules/playwright/cli.js install chromium`, `npm run test:browser`, and `npm run test:website`.

The root userscript is the shared feature source and is not rewritten by the build. `extension/adapter.js` wraps its unchanged body with Chrome storage and messaging adapters. `extension/worker.js` performs anonymous, restricted Rotten Tomatoes requests. All executable code ships inside the package.

The build generates `dist/extension/` for unpacked testing, a versioned ZIP and SHA-256 digest in `dist/`, and a downloadable ZIP in `downloads/`. The ZIP is deterministic for the same inputs and dependencies. Keep the userscript, package, and manifest versions in sync. Store publication materials and status are in [store/README.md](store/README.md).

## Website discovery and maintenance

The product website publishes automatically from `main` through GitHub Pages, independently of Chrome Web Store review. Website-only changes do not require uploading or resubmitting the extension.

The page includes a locally hosted demo with narration and captions, responsive WebP previews, software metadata, and a sitemap advertised in `robots.txt`. Run `npm run preview` for the local site and [interactive sample](http://127.0.0.1:4176/name/nm0000108/#grid). `npm run build:demo` captures the actual shared UI with sample credits and generates the social card and preview images. Set `FFMPEG_PATH` to include the narrated MP4. `npm run build:promo` regenerates the store tiles. Store links use `utm_source=imdb.voltura.se`, `utm_medium=referral`, and `utm_campaign=website` for campaign attribution in the store dashboard; no website analytics script is added.

The **Website checks** GitHub workflow runs browser checks for website changes and every Monday at 07:00 UTC. Its weekly and manual runs also check the published page, sitemap, privacy page, and media URLs. Run `npm run check:public-site` for an immediate live check. These checks measure availability and page correctness, not traffic, search rankings, or user growth.

Keep `google73b3a93076426b87.html` in the published root: it is the ownership verification file supplied by Google Search Console for the product website.

Search Console ownership was verified on 4 November 2026. Google accepted `https://imdb.voltura.se/sitemap.xml` with **Success** and two discovered pages. Search performance data was still processing at setup; sitemap acceptance does not confirm indexing or a ranking change.
