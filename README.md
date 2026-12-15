# Mochi website

Open [dist/index.html](dist/index.html) or the self-contained Mochi-Demo.html in a browser. No server or build step is needed. The notch starts open. Click either buddy to explore its simulated transcript. Expand a message or command, scroll up for the prompt, or stay at the bottom for timed progress. The Review button opens the sample permission card. Select a buddy or session, answer the sample request, or click the landscape to switch scenes. The pin keeps the panel on screen. Escape collapses it.

All activity, usage, calendar entries and files are samples. The two usage meters open a 30-day chart. Calendar includes a focus timer. Tasks has deadlines, history and an import preview. Press L in the player for synced original lyrics. The gear opens settings scoped to the page. Dropping files creates generic placeholders without reading their contents. Clicking the sample branch copies its name when the browser permits clipboard access. Tasks last for the current page session. Playback is silent. The demo does not execute commands, save permission rules, share files or connect accounts.

## Build and test

Run these commands from the mochi-site directory. The exporter uses the Python standard library. The browser checks require Playwright and Google Chrome.

```sh
python3 export.py
node test.cjs
node test.cjs Mochi-Demo.html
mkdir -p screenshots
cd screenshots
node ../browser.cjs
node ../browser.cjs ../Mochi-Demo.html
```

The exporter builds Mochi-Demo.html and Mochi-Web.zip from dist. Browser checks cover five viewport sizes, touch emulation, hover, pinning, keyboard navigation and reduced motion. Screenshots go in the current directory.

## Artwork

The island scenes and openai.png come from the native Mochi asset catalog. rocky.webp is the Rocky (Codex) pet atlas from the local Mochi installation. The demo uses sample text and the alpine illustration for cover art. Preserve the Notchi credits and license. Confirm artwork rights and applicable notices before publishing.
