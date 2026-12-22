# Store and website media

Run `npm run build:promo` to regenerate the original vector artwork and opaque RGB PNGs for the 440 × 280 and 1400 × 560 store placements.

Run `npm run build:demo` to capture the shared interface, render the 1200 × 630 social card and produce responsive WebP files. Set `FFMPEG_PATH` to an FFmpeg executable to record the captioned 1280 × 720 H.264 website demo and its thumbnail. The temporary recording is in ignored `output/promo/`.

The website walkthrough runs the actual userscript against a fixed selection of public credits and rating examples in `tests/sample.js`. It loads poster images from IMDb’s image host. This sample is excluded from the extension. Keep the store screenshots from real IMDb pages separate.

The recorder mixes in `demo-narration.m4a`, an English voice track generated locally with Kokoro 1.0 (`af_heart`). The website also offers verbatim English captions in `demo.en.vtt`. If you change the recorded scenes, check both against the new timing before publishing.

The [narrated YouTube demo](https://youtu.be/KFiVdGlncsI) in the 1.7.0 Chrome Web Store submission shows the role filter, trailer button, poster navigation and return to the grid. The video is unlisted. Rebuilding local media does not update the upload.
