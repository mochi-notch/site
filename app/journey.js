// Progress p counts chapters: 0 is the hero, 1 the first feature, 6 the night finale.
// Each chapter rests at a whole number, and fractions are the travel between them.
const steps = [
  { at: 0, view: "Home" },
  { at: 0.7, view: "Activity", hold: true },
  { at: 1.7, view: "Review", hold: true },
  { at: 2.22, view: "Home", hold: true, approved: true },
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
  "hello",
  "happy",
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
  if (p >= 2.22 && p < 2.55) pose = "cheer";
  return { x, pose };
}

const load = async (src) => {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
};

// Paint each piece of scenery once. Scrolling then only moves the finished canvases,
// so glows are drawn here too instead of being CSS filters the browser redoes.
async function drawScenery(world) {
  for (const canvas of world.querySelectorAll("[data-sky]")) {
    const pen = canvas.getContext("2d");
    const fill = pen.createLinearGradient(0, 0, 0, canvas.height);
    for (const stop of canvas.dataset.sky.split(", ")) {
      const [color, at] = stop.split(" ");
      fill.addColorStop(at / 100, color);
    }
    pen.fillStyle = fill;
    pen.fillRect(0, 0, canvas.width, canvas.height);
  }

  const sun = world.querySelector(".sun").getContext("2d");
  const disc = (radius, color, blur = 0) => {
    // Draw off the canvas, so only the blurred shadow lands on it.
    const away = blur ? 2000 : 0;
    sun.shadowBlur = blur;
    sun.shadowColor = color;
    sun.shadowOffsetX = away;
    sun.fillStyle = blur ? "#000" : color;
    sun.beginPath();
    sun.arc(329 - away, 329, radius, 0, Math.PI * 2);
    sun.fill();
  };
  disc(149, "#ffc37a80", 180);
  disc(79, "#ffe39ccc", 60);
  disc(59, "#fff3c4");

  const pieces = [...world.querySelectorAll("[data-art]")];
  await Promise.all([
    ...pieces.map(async (canvas) => {
      const pen = canvas.getContext("2d");
      const art = await load(canvas.dataset.art);
      if (canvas.dataset.layer === "lights") {
        pen.shadowBlur = 9;
        pen.shadowColor = "#ffb84d";
      }
      pen.drawImage(art, 0, 0);
    }),
    load("/world/moon.png").then((art) => {
      const pen = world.querySelector(".moon").getContext("2d");
      pen.imageSmoothingEnabled = false;
      pen.shadowBlur = 52;
      pen.shadowColor = "#cfdcffa0";
      pen.drawImage(art, 120, 120, 224, 224);
    }),
  ]);
}

// The glow behind each caption is one soft blur, so a tiny canvas stretches well.
function drawGlow(canvas) {
  const color = getComputedStyle(canvas).getPropertyValue("--glow").trim();
  const pen = canvas.getContext("2d");
  const fill = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
  fill.addColorStop(0.12, color || "#effaff");
  fill.addColorStop(0.48, (color || "#effaff") + "c7");
  fill.addColorStop(1, (color || "#effaff") + "00");
  pen.clearRect(0, 0, 64, 64);
  pen.fillStyle = fill;
  pen.fillRect(0, 0, 64, 64);
  canvas.style.background = "none";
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
    invite = $(".invite"),
    world = $(".world");
  const captions = [...root.querySelectorAll(".caption")].map((el) => ({
    el,
    beat: el.parentElement,
    parts: [...el.querySelectorAll(":scope > :not(.glow)")].map((part) => ({
      el: part,
      top: 0,
    })),
  }));

  let stops = [],
    line = 0, // Where captions rest, just under the demo.
    height = 0,
    width = 0,
    size = 1,
    shown = null,
    step = null,
    frame = 0,
    last = 0;

  function measure() {
    height = innerHeight;
    width = root.clientWidth;
    size = buddy.offsetWidth;
    line = $(".demo").offsetHeight;
    for (const caption of captions)
      for (const part of caption.parts) part.top = part.el.offsetTop;
    captions.forEach((caption, i) => {
      const gap = parseFloat(getComputedStyle(caption.beat).paddingBottom);
      // How far the page scrolls while this caption rests under the demo.
      const rest = caption.beat.offsetHeight - gap - caption.el.offsetHeight;
      caption.hold = i === captions.length - 1 ? Math.min(rest, 200) : rest;
      caption.rest = rest;
    });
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

  // Turn eased progress back into a scroll position, so text eases with the world.
  function scrollAt(p) {
    const i = Math.min(Math.floor(p), stops.length - 1);
    const next = stops[i + 1] ?? stops[i] + height;
    return stops[i] + (next - stops[i]) * (p - i);
  }

  function fadeCaptions(y) {
    const room = height - line;
    captions.forEach(({ el, parts, hold, rest }, i) => {
      const past = y - stops[i];
      const enter = 1 - ramp(-past, room * 0.08, room * 0.6);
      // Captions with time to rest leave as one piece before sticky lets go.
      const leave = hold > 200 ? ramp(past, hold - 190, hold - 20) : 0;
      const opacity = Math.min(enter, 1 - leave);
      el.style.opacity = opacity;
      el.style.pointerEvents = opacity < 0.1 ? "none" : "";
      // Only captions on their way in or out get graphics memory of their own.
      el.style.willChange = opacity ? "transform, opacity" : "";
      if (!still.matches)
        el.style.transform = `translateY(${-leave * 34}px) scale(${1 - leave * 0.03})`;
      // Taller ones, like the hero on a phone, soften as they reach the demo.
      for (const part of parts)
        part.el.style.opacity =
          hold > 200
            ? 1
            : 1 - clamp((past - Math.max(rest, 0) - part.top) / 56);
    });
    const end = root.offsetHeight - height;
    const closing = 1 - ramp(y, end + 10, end + 170);
    invite.style.opacity = closing;
    invite.style.visibility = closing ? "" : "hidden";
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
    const walking = pose === "left" || pose === "right";
    const stride = Math.floor(((x / 100) * width) / (size * 0.09));
    buddy.style.transform = `translateX(${(x / 100) * width - size / 2}px)`;
    if (pet.dataset.pose !== pose) {
      pet.dataset.pose = pose;
      pet.className = "pet " + pose;
      pet.style.backgroundPositionX = "";
    }
    if (walking) {
      const cell = (((pose === "left" ? -stride : stride) % 6) + 6) % 6;
      pet.style.backgroundPositionX = (cell * 100) / 24 + "%";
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
      shown += (target - shown) * (1 - Math.exp(-elapsed / 70));
      if (Math.abs(target - shown) < 0.0006) shown = target;
    }
    last = now;
    fadeCaptions(scrollAt(shown));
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
      root.querySelectorAll(".glow").forEach(drawGlow);
      request();
    },
    { signal },
  );
  if (still.matches) restWorld();
  root.querySelectorAll(".glow").forEach(drawGlow);
  drawScenery(world).then(
    () => (world.dataset.ready = ""),
    () => {}, // The still picture stays up if a piece fails to load.
  );
  measure();

  return {
    destroy() {
      controller.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}
