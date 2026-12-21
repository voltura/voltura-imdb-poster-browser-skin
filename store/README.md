# Chrome Web Store publication — 1.6.0

## Status

- Extension ID: `enkeicnpgjfgaacchhbbdfhiblogekgb`.
- Google confirmed submission of **1.6.0** on **21 December 2026 at 02:57 CET**. The dashboard showed **Pending review** with automatic publication enabled after approval.
- **1.5.1** remained the published version at submission. The owner confirmed its publication on **2 November 2026**.
- Public listing: https://chromewebstore.google.com/detail/voltura-imdb-poster-brows/enkeicnpgjfgaacchhbbdfhiblogekgb
- The 1.6.0 submission updated the summary, description, both promo tiles, storage justification and test instructions. It retained the two live IMDb screenshots and the global promo video from the 1.5.1 submission on 1 November 2026.
- Product developer: Voltura AB.
- Distribution: **free of charge**, **public**, **all regions**. **Publish automatically after review** was checked when submitting.
- The submitted package `dist/voltura-imdb-poster-browser-1.6.0.zip` matches the [manual download](https://imdb.voltura.se/downloads/voltura-imdb-poster-browser-1.6.0.zip).
- Publisher dashboard: https://chrome.google.com/webstore/devconsole/875eeba0-33ce-400d-b5d0-5b5b68abd0be/enkeicnpgjfgaacchhbbdfhiblogekgb/edit

Update this status only after the dashboard confirms an upload or submission. Do not describe the product as available in the store until the public listing is accessible.

## Submitted listing for 1.6.0

Name: **Voltura IMDb Poster Browser**

Summary: Explore IMDb credits as posters. Filter by role, search titles or characters and compare IMDb and Rotten Tomatoes scores.

Language: English. Category: Entertainment (or the closest available entertainment category in the dashboard).

Description:

Turn an IMDb person’s filmography into a wall of posters, without leaving their page.

- Browse acting, writing, producing, and directing credits in a poster grid or one poster at a time.
- Filter by Acting, Writing, Producing or Directing. Shared films appear once with all their roles.
- Search titles and characters without typing accents. Choose Movies or All credits.
- Sort by IMDb score, Rotten Tomatoes critic score, newest, oldest or title. Sort by number of votes when IMDb supplies complete counts.
- See available credit roles and both ratings beside each poster. Return to the same poster when switching back to the grid.
- Remaining credits load automatically. Missing posters show the title and year.
- Navigate with arrow keys, Home/End, clickable side arrows, and swipes. Open a title on IMDb or a critic score on Rotten Tomatoes.

Open any IMDb person page and click Browse posters in the bottom-right corner. The grid opens with the highest IMDb ratings first. No account, subscription, or API key is required.

Rotten Tomatoes scores load for eligible titles as you browse and are cached locally for 24 hours. Turn RT off to stop new title lookups and hide scores. Sorting by Rotten Tomatoes loads scores for matching titles. Matching requires the same title and release year; unavailable scores remain hidden. Site changes or unavailable third-party responses may affect results.

Free, independent software by Voltura AB. Not affiliated with IMDb or Rotten Tomatoes. Film information and poster artwork come from IMDb; critic scores come from Rotten Tomatoes.

Website: https://imdb.voltura.se/

Support: https://github.com/voltura/voltura-imdb-poster-browser-skin/issues

Privacy policy: https://imdb.voltura.se/privacy.html

## Images

- Store icon: `dist/extension/icons/128.png`.
- Screenshots: `store/screenshots/luc-besson-grid.jpg` and `store/screenshots/luc-besson-single.jpg` — actual standalone extension on live IMDb, at 1280 × 800. No userscript or fixture screenshots are used for the store listing.
- Promotional assets: `store/promo/small-promo.png` (440 × 280), `store/promo/marquee-promo.png` (1400 × 560), and the captioned 720p website demo with a sample filmography. Original vectors and reproducible generation instructions are in `store/promo/README.md`. The new website video is separate from the existing YouTube upload.
- Global promo video: https://www.youtube.com/watch?v=2qSl6gYvuIM — unlisted on the owner's Joakim Skoglund channel, embedding enabled. YouTube confirmed publication and completed copyright checks with no issues found.

## Privacy and permissions

Single purpose: Display and browse an IMDb person’s filmography as posters with credit details and IMDb/Rotten Tomatoes ratings.

- `storage`: Cache Rotten Tomatoes matches and scores locally for 24 hours and remember whether scores are enabled.
- IMDb person-page content scripts: Read displayed filmography data, load remaining supported credits, and add the poster browser on person pages only.
- `https://www.rottentomatoes.com/*`: Retrieve critic-score search results directly from Rotten Tomatoes. The worker constructs a fixed search endpoint from a title, omits credentials, rejects redirects, and accepts messages only from this extension’s top-level IMDb person content script.
- Remote executable code: No. All JavaScript is in the uploaded package; remote HTML is parsed as data and is never executed.

Submitted data disclosure: **Website content**. IMDb credit data and Rotten Tomatoes results are processed locally; film-title queries go directly to Rotten Tomatoes, which receives ordinary network information. **Web history** is unchecked because the extension does not collect a list of visited pages, retain a browsing history, or read the browser history database. No personally identifiable user information, health/payment/authentication data, communications, location data, or activity logging is collected. All three limited-use certifications were checked. The published privacy policy explains this handling; no claim of zero data handling is made merely because Voltura AB has no backend.

## Reviewer instructions

No login or setup required. Open https://www.imdb.com/name/nm0000108/ (Luc Besson) or https://www.imdb.com/name/nm0000541/ (Bette Midler). Refresh existing tabs. Click Browse posters at bottom right. Try role filters, title/character search, Movies/All credits, RT on/off, sorting and automatic loading. Select a poster, test arrows, Home/End, score links and Escape. RT scores need network access and a matching title and year. Missing scores are expected.

## Publication checklist

1. Run build, unit tests, controlled-browser tests, and live checks; record results in `store/validation.md`.
2. Verify the public privacy URL and ZIP download after publishing the repository’s GitHub Pages changes.
3. Sign in to the publisher dashboard; complete registration or account verification if required. Account agreements and payments are completed by the account owner when needed.
4. Upload the versioned ZIP, listing text, icon, and genuine extension screenshots. Fill privacy disclosures and verify every permission justification.
5. Choose free, public distribution and automatic publication after approval; submit for review.
6. Record the confirmed extension ID, version and review status here. Once public, add the real store URL as the primary installation route on the website and in the README, retaining the userscript route.
