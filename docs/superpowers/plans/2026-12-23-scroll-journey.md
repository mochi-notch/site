# Scroll journey plan

**Goal:** A continuous morning-to-night scroll journey with the live demo notch held at the top.
**Spec:** `docs/superpowers/specs/2026-12-23-scroll-journey-design.md`
**Approach:** `position: sticky` does the holding, so scrolling stays native. One small scroll module turns scroll position into a progress number and moves only transforms and opacity.

1. **Artwork** (`public/world/`): cut `alpine.webp` into clouds, far, banks and meadow; add stars, moon and lit windows. Check: layers stacked at rest match the original.
2. **Demo** (`app/demo.js`): `guide(step)` shows a view, an approved request or the closed notch. A click inside the demo takes over; "Resume tour" hands it back. `visit(view)` no longer scrolls to the top.
3. **Scroll module** (`app/journey.js`): `mountJourney(root, onStep)` returns `destroy()`. Measures the chapters, eases progress, moves the layers and buddy, fades captions.
4. **Page** (`app/page.jsx`, `app/controls.jsx`): hero, five feature chapters, night finale with Download, questions.
5. **Styles** (`app/globals.css`): layers, times of day, short-screen and phone sizes, still version for reduced motion.
6. **Browser check:** desktop, short laptop, phone, reduced motion, keyboard, takeover, scrolling backwards, reload mid-page.
