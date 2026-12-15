# Mochi website

Run the Next.js site from this directory.

```sh
npm ci
npm run dev
```

Open http://localhost:3000 or the local URL printed by Next.js. After initial setup, only `npm run dev` is needed.

The landing page lives in `app/page.jsx`. The interactive controls in `app/controls.jsx` mount the in-memory notch simulator from `app/demo.js`. The site serves artwork from `public/`. Run `npm run build` to create a production build and `npm start` to serve it locally.

## Interactive demo

The notch starts open. Click either buddy to explore its simulated transcript. Expand a message or command, scroll up for the prompt, or stay at the bottom for timed progress. The Review button opens the sample permission card. Select a buddy or session, answer the sample request, or click the landscape to switch scenes. The pin keeps the panel on screen. Escape collapses it.

All activity, usage, calendar entries and files are samples. The two usage meters open a 30-day chart. Calendar includes a focus timer. Tasks has deadlines, history and an import preview. Press L in the player for synced original lyrics. The gear opens settings scoped to the page. Dropping files creates generic placeholders without reading their contents. Clicking the sample branch copies its name when the browser permits clipboard access. Tasks last for the current page session. Playback is silent. The demo does not execute commands, save permission rules, share files or connect accounts.

## Artwork

The island scenes and openai.png come from the native Mochi asset catalog. rocky.webp is the Rocky (Codex) pet atlas from the local Mochi installation. The demo uses sample text and the alpine illustration for cover art. Preserve the Notchi credits and license. Confirm artwork rights and applicable notices before publishing.
