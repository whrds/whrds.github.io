# whrds.log

A bilingual Korean/English security research blog for GitHub Pages.

## Local preview

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:4173`.

## Add a bilingual post

Create two files with the same `translation_key`:

```text
content/ko/post-slug.md
content/en/post-slug.md
```

Each file uses this front matter:

```yaml
---
title: "Post title"
description: "Short description"
date: "2026-09-16"
translation_key: "post-slug"
tags: ["Tag one", "Tag two"]
---
```

Run `npm run build` before committing. GitHub Pages publishes the generated `docs/` directory from the `main` branch.

## Interactive hardware hero

The homepage has four original procedural Three.js hardware studies: a detailed PCB,
a memory module, an SPI firmware chip and a four-bay NAS. Select a study with the
numbered buttons; each has its own exploded view. Arrow keys move between model buttons.
`frontend/hero3d.js` owns the renderer and board; `frontend/hardware-models.js` builds
the other studies. Models are created on first selection, cached and disposed on exit.
Only the active model is rendered. These are illustrations, not schematics or exact
specifications of real products. No remote model or CDN is needed.
`npm run build` bundles the scene with esbuild and includes the Three.js license.
Only the homepage loads the 3D bundle. Rendering pauses offscreen and in hidden tabs;
auto-rotation defaults off on mobile and with reduced-motion preferences. Data Saver
keeps the static preview until the viewer opts in. WebGL failure keeps the preview and posts usable.
Drag with one finger inside the 3D canvas to orbit on mobile; swipe outside it to scroll.
The auto-rotation button starts a continuous turn (one revolution in 24 seconds),
and changes to a stop button while active. Manual dragging pauses auto-rotation.

To run browser smoke tests with a locally installed Chrome:

```bash
npm run dev
# In a second terminal (use your preview port):
PREVIEW_URL=http://127.0.0.1:4173 node scripts/verify-hero.mjs
```

On PowerShell, set `$env:PREVIEW_URL='http://127.0.0.1:4173'` before running the script.
The optional `--poster` flag regenerates `static/hardware-poster.png` from the actual model.
Rebuild after regenerating the poster. Temporary QA screenshots are saved outside the repository.

## GitHub Pages

Use the repository name `whrds.github.io`. In **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, then select **main** and **/docs**.

## Subscription, image viewer, and view counts

The header and article footer offer RSS subscription in Korean or English.
The dialog copies the selected feed URL and can open Inoreader; no email address
or account is collected by the blog. RSS discovery links are included in each page.

Click an article image to open the keyboard-accessible viewer. Use Zoom in / Fit
to screen for large diagrams, and Escape or the close button to return to the post.
Image links become viewer buttons so a middle click cannot open the original file.
Article text, code, and images restrict ordinary selection, copy/cut, context menus,
and dragging. Page-delivered DevTools, source-view, save, and print shortcuts are
cancelled; print styles show a notice instead of the page. RSS URLs and input fields
still support copying, while browser zoom, Find, dialog Escape, and navigation work.
These are UI deterrents only: browser menus, direct HTTP requests, screenshots,
disabled JavaScript, and developer tools can still access public content. No
debugger loops, window-size detection, or browser-freezing code is used.

View counts remain disabled in `site-features.json`: `enabled: false`,
`endpoint: null`. No counter-service request is made in the deployed site.
Activating `https://busuanzi.9420.ltd/api` requires explicit approval of that
provider receiving visitors' connection IPs and page identifier URLs. The prepared
Korean/English “About view counts” notice describes the data sent and appears only
when counters are enabled. Set `enabled` to `false` and rebuild to disable it.
The prepared client uses JSON over HTTPS, sends no cookies or additional visitor
identifier, omits the browser referrer, and strips query strings and fragments from
the counted page. Busuanzi still receives the connection IP and browser information;
this integration does not hide IPs from the receiving service or control its logs.
Korean and English posts share a key based on `translation_key`. Repeat views in
the same tab are reduced within 30 minutes when sessionStorage is available.
Counts begin at activation and do not reconstruct historical visits. They are
approximate; blockers and network failures may cause undercounting. Previews do
not record visits, and failures display an unavailable state instead of a fake zero.

Run `node --test scripts/site-tools.test.mjs` after `npm run build` to check the
feed, generated markup and counter contract without sending any analytics traffic.
Run `node scripts/verify-site-tools.mjs` for browser checks using local built files
and mocked counter responses; this also sends no real analytics traffic.

## Research Trends / 최신 연구 동향

Research articles use `category: "Research Trends"` and matching Korean/English files named `research-trends-<slug>.md`. Each pair also declares `research_kind` (paper/report/weekly), a stable lowercase `research_id` (canonical DOI, arXiv ID or weekly identifier), `research_source_date`, `research_verified_on`, and a non-empty `research_sources` HTTPS URL list. Both language versions contain the original links. The publication date is distinct from the original source date.

For review, create a fresh `research-trends/*` branch from main, add the two source files, and open a pull request. The branch-only workflow builds the complete static site, checks existing site tests plus bilingual research metadata, URLs, category navigation, feeds and sitemap, then commits generated `docs/` to that same review branch. It never merges or publishes main. Review the source accuracy and publication suitability before merging. Do not merge if the workflow fails or generated docs are missing. Locally, run `npm ci`, `npm run build`, `node scripts/validate-research-trends.mjs` and `node --test scripts/site-tools.test.mjs`.

Editorial rule: cite public primary sources and distinguish preprints from peer-reviewed work, verified facts from commentary, and author-reported results from independently reproduced results. Verify numerical denominators and evaluation limitations; skip inaccessible or ambiguous material, deduplicate by canonical reference, and exclude exploit procedures, undisclosed material, private data, and unlicensed figures. Human approval is required before publishing.
