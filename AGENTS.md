# Mochi website

## Code

- Keep changes focused. Follow the surrounding JSX and CSS style. Reuse existing components and avoid new dependencies for small tasks.
- Keep static content in `app/page.jsx` and interactive controls in `app/controls.jsx`. Keep the simulator in `app/demo.js` self-contained and clean up timers and listeners on unmount.
- Use sample data only. The demo must never execute commands, read dropped file contents, or contact real providers.

## Design

- Match the alpine artwork, pixel buddies, typography, spacing, and motion already in `app/globals.css`. Reuse assets from `public/`.
- Keep the headline steady as the notch changes size. Support narrow screens, touch, keyboard navigation, visible focus, and reduced motion.
- Keep copy short and specific. Check product claims against the app before changing them.

## Verification

- Leave testing and browser review to the user unless requested. When asked for tests, cover the specific behavior with the smallest useful example. Avoid large fixtures, broad snapshots, and new test frameworks for small changes.
- Run locally with `npm run dev`. Only commit, push, or deploy when asked.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
