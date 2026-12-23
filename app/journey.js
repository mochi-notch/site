// Progress p counts chapters: 0 is the hero, 1 the first feature, 6 the night finale.
// Each chapter rests at a whole number, and fractions are the travel between them.
const steps = [
  { at: 0, view: "Home" },
  { at: 0.7, view: "Activity", hold: true },
  { at: 1.7, view: "Review", hold: true },
  { at: 2.4, view: "Home", hold: true, approved: true },
  { at: 2.75, view: "Calendar", hold: true },
  { at: 3.72, view: "Music", hold: true },
  { at: 4.72, view: "Files", hold: true },
  { at: 5.6, view: null },
];

// [start, end, from, to]: when the buddy walks, and where, in % of screen width.
const walks = [
  [0.35, 1, -14, 26],
  [1.45, 2, 26, 66],
  [2.55, 3, 66, 78],
  [3.5, 4, 78, 54],
  [4.5, 5, 54, 22],
  [5.45, 6, 22, 50],
];
const poses = [
  "paused",
  "working",
  "waiting",
  "happy",
  "cheer",
  "paused",
  "cheer",
];

const clamp = (n) => Math.min(1, Math.max(0, n));
const ramp = (p, from, to) => {
  const t = clamp((p - from) / (to - from));
  return t * t * (3 - 2 * t);
};

function buddyAt(p) {
  let x = walks[0][2],
    pose = poses[0];
  for (const [i, [start, end, from, to]] of walks.entries()) {
    if (p < start) break;
    if (p < end)
      return {
        x: from + ((p - start) / (end - start)) * (to - from),
        pose: to > from ? "right" : "left",
      };
    x = to;
    pose = poses[i + 1];
  }
  if (p >= 2.4 && p < 2.55) pose = "cheer";
  return { x, pose };
}

// Scrolling stays native: sticky positioning holds things still, and this module
// only turns the scroll position into transforms and opacity.
export function mountJourney(root, onStep) {
  const controller = new AbortController();
  const { signal } = controller;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (selector) => root.querySelector(selector);
  const layers = Object.fromEntries(
    [...root.querySelectorAll("[data-layer]")].map((el) => [
      el.dataset.layer,
      el,
    ]),
  );
  const buddy = $(".walker"),
    pet = $(".walker .pet"),
    world = $(".world");
  const captions = [...root.querySelectorAll(".caption")].map((el) => ({
    el,
    beat: el.parentElement,
    parts: [...el.children].map((part) => ({ el: part, top: 0 })),
  }));

  let stops = [],
    line = 0, // Where captions rest, just under the demo.
    height = 0,
    width = 0,
    shown = null,
    step = null,
    frame = 0,
    last = 0;

  function measure() {
    height = innerHeight;
    width = root.clientWidth;
    line = $(".demo").offsetHeight;
    for (const caption of captions)
      for (const part of caption.parts) part.top = part.el.offsetTop;
    stops = captions.map(
      ({ beat }) => beat.getBoundingClientRect().top + scrollY - line,
    );
    request();
  }

  function progress() {
    const y = Math.max(0, scrollY);
    let i = stops.length - 1;
    while (i > 0 && y < stops[i]) i--;
    const length = (stops[i + 1] ?? stops[i] + height) - stops[i];
    return i + clamp((y - stops[i]) / length);
  }

  function fadeCaptions() {
    const tops = captions.map(({ el }) => el.getBoundingClientRect().top);
    const room = height - line;
    captions.forEach(({ el, parts }, i) => {
      const away = tops[i] - line;
      let most = 0;
      parts.forEach((part, n) => {
        const lag = still.matches ? 0 : n * 22;
        const opacity =
          away > 0
            ? 1 - clamp((away + lag - room * 0.08) / (room * 0.45))
            : 1 - clamp((-away - part.top) / 36);
        most = Math.max(most, opacity);
        part.el.style.opacity = opacity;
      });
      el.style.setProperty("--haze", most);
    });
  }

  function paintWorld(p) {
    const fly = ramp(p, 0, 1),
      t = p / 6,
      dusk = ramp(p, 2.5, 3.8),
      night = ramp(p, 4.4, 5.7);
    const near = `scale(${1 + fly * 0.015 + t * 0.055})`;
    layers.cloudLeft.style.transform = `translateX(${-fly * 26}%) scale(${1 + fly * 0.3})`;
    layers.cloudRight.style.transform = `translateX(${fly * 26}%) scale(${1 + fly * 0.3})`;
    layers.far.style.transform = `scale(${1 + t * 0.045})`;
    layers.bank.style.transform = near;
    layers.lights.style.transform = near;
    layers.meadow.style.transform = `translateY(${fly * 42}%) scale(${1 + fly * 0.35})`;
    layers.sun.style.transform = `translateY(${ramp(p, 2.4, 5.2) * 44}vh)`;
    layers.sun.style.opacity = ramp(p, 2.9, 3.8) * (1 - ramp(p, 4.5, 5.2));
    layers.duskSky.style.opacity = dusk;
    layers.duskTint.style.opacity = dusk * (1 - night);
    layers.nightTint.style.opacity = night;
    layers.stars.style.opacity = ramp(p, 5, 5.9);
    layers.lights.style.opacity = ramp(p, 4.7, 5.3);
    layers.moon.style.opacity = ramp(p, 5.2, 5.8);
    layers.moon.style.transform = `translateY(${(1 - ramp(p, 4.9, 6)) * 22}vh)`;
    root.dataset.time = p > 4.88 ? "night" : "day";

    const { x, pose } = buddyAt(p);
    const size = buddy.offsetWidth;
    const walking = pose === "left" || pose === "right";
    const stride = Math.floor(((x / 100) * width) / (size * 0.13));
    buddy.style.transform = `translate(${(x / 100) * width - size / 2}px, ${walking && stride % 2 ? -3 : 0}px)`;
    if (pet.dataset.pose !== pose) {
      pet.dataset.pose = pose;
      pet.className = "pet " + pose;
      pet.style.backgroundPositionX = "";
    }
    if (walking) {
      const cell = (((pose === "left" ? -stride : stride) % 8) + 8) % 8;
      pet.style.backgroundPositionX = (cell * 100) / 7 + "%";
    }
  }

  // With reduced motion the scene stays as the stylesheet draws it.
  function restWorld() {
    for (const layer of Object.values(layers)) layer.removeAttribute("style");
    buddy.removeAttribute("style");
    pet.removeAttribute("style");
    delete pet.dataset.pose;
    pet.className = "pet paused";
    root.dataset.time = "day";
  }

  function draw(now) {
    frame = 0;
    const target = progress();
    if (shown === null || still.matches) shown = target;
    else {
      // Ease toward the scroll position so wheel notches feel smooth.
      const elapsed = last ? Math.min(250, now - last) : 16;
      shown += (target - shown) * (1 - Math.exp(-elapsed / 85));
      if (Math.abs(target - shown) < 0.0006) shown = target;
    }
    last = now;
    fadeCaptions();
    if (!still.matches) paintWorld(shown);
    const next = steps.findLast(({ at }) => shown >= at);
    if (next !== step) {
      step = next;
      onStep(step);
    }
    if (shown !== target) request();
    else last = 0;
  }
  function request() {
    frame ||= requestAnimationFrame(draw);
  }

  const observer = new ResizeObserver(measure);
  observer.observe(root);
  addEventListener("scroll", request, { passive: true, signal });
  addEventListener("resize", measure, { signal });
  still.addEventListener(
    "change",
    () => {
      if (still.matches) restWorld();
      request();
    },
    { signal },
  );
  if (still.matches) restWorld();
  world.dataset.ready = "";
  measure();

  return {
    destroy() {
      controller.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}
