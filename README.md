# Mochi website

Run the Next.js site from this directory.

```sh
npm ci
npm run dev
```

Open http://localhost:3000 or the local URL printed by Next.js. After initial setup, only `npm run dev` is needed.

The landing page lives in `app/page.jsx`. The interactive controls in `app/controls.jsx` mount the in-memory notch simulator from `app/demo.js` and the scroll journey from `app/journey.js`. The site serves artwork from `public/`. Run `npm run build` to create a production build and `npm start` to serve it locally.

## Scroll journey

The notch stays at the top while the world beneath it moves from morning to night. `app/journey.js` turns the scroll position into layer transforms, the buddy's walk and a demo view for each chapter. The `steps` and `walks` lists at the top of the file set the timing. Clicking the demo takes it over, and Resume tour hands it back. Reduced motion keeps the scene still. The layers in `public/world/` are cut from `alpine.webp`.

## Interactive demo

The notch starts open. Click either buddy to explore its simulated transcript. Expand a message or command, scroll up for the prompt, or stay at the bottom for timed progress. The Review button opens the sample permission card. Select a buddy or session, answer the sample request, or click the landscape to switch scenes. The pin keeps the panel open when the pointer leaves. Escape collapses it.

All activity, usage, calendar entries and files are samples. The two usage meters open a 30-day chart. Calendar includes a focus timer. Tasks has deadlines, history and an import preview. Press L in the player for synced original lyrics. The gear opens settings scoped to the page. Dropping files creates generic placeholders without reading their contents. Clicking the sample branch copies its name when the browser permits clipboard access. Tasks last for the current page session. Playback is silent. The demo does not execute commands, save permission rules, share files or connect accounts.

## Artwork

The island scenes, openai.png and the sprite sheets packed into claude.png come from the native Mochi asset catalog. rocky.webp is the Rocky (Codex) pet atlas from the local Mochi installation. The demo uses sample text and the alpine illustration for cover art. Preserve the Notchi credits and license. Confirm artwork rights and applicable notices before publishing.
