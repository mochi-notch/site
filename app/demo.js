const paths = {
  Branch:
    "M6 3v12M6 15c0-6 12-2 12-8M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  Shuffle:
    "M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3",
  RepeatTrack: "M3 12V9q0-3 3-3h14l-3-3m3 3-3 3m4 3v3q0 3-3 3H4l3 3m-3-3 3-3",
  Lyrics: "M14 4h6v6m0-6-7 7M4 14v6h6m-6 0 7-7",
  Player: "M20 10h-6V4m0 6 7-7M10 20v-6H4m6 0-7 7",
  Trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
  Home: "M2 11 11 3.5Q12 2.7 13 3.5L22 11M5 9v11h5v-6h4v6h5V9M17 6V4h2v4",
  Calendar:
    "M3 7Q3 4 6 4H18Q21 4 21 7V18Q21 21 18 21H6Q3 21 3 18ZM3 8H21M8 12h.1m4 0h.1m4 0h.1M8 16h.1m4 0h.1m4 0h.1",
  Tasks: "M12 7H22M12 17H22M8 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M2 6l2 2 4-5",
  Files:
    "M12 2v12m-4-4 4 4 4-4M6 8H5L1.5 15v5h21v-5L19 8H18M2 15h5l2 3h6l2-3h5",
  Pin: "M6 3H18L15 7V11Q20 12 20 16H4Q4 12 9 11V7ZM12 16V22",
  Settings:
    "M10 2h4l.5 3 2 .8 2.5-1.5 2.5 2.8-1.7 2.4.8 1.6 2.4.6-.2 3.2-2.8.6-1 1.7 1 2.4-2.7 2-2-1.9-2 .5-.6 2.7H10l-.6-2.8-2-.7-2.2 1.4-2.5-2.6L4 16l-.8-1.9L1 13.6v-3.4l2.7-.6.8-1.8-1.4-2.1 2.6-2.3L8 5l1.5-.5ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0",
  Play: "M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z",
  Pause: "M5 4H10V20H5ZM14 4H19V20H14Z",
  Next: "M1 5 12 12 1 19ZM12 5 23 12 12 19Z",
  Previous: "M23 5 12 12 23 19ZM12 5 1 12 12 19Z",
  Back: "M15 5l-7 7 7 7",
  Forward: "M9 5l7 7-7 7",
  Down: "M5 9l7 7 7-7",
  Chart: "M2 21H22M5 16V9m5 7V4m5 12V7m5 9v-5",
  AirDrop:
    "M9 13a4 4 0 1 1 6 0M6 16a8 8 0 1 1 12 0M4 19a11 11 0 1 1 16 0M12 15l4 6H8Z",
  Document: "M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6m-6 4h5",
  Close: "M6 6l12 12M6 18 18 6",
};
const svg = (name) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  paths[name] +
  '"/></svg>';
const icon = (name, label = name) =>
  '<button type="button" class="action" data-go="' +
  name +
  '" title="' +
  label +
  '" aria-label="' +
  label +
  '">' +
  svg(name) +
  "</button>";
const tabs = ["Home", "Calendar", "Tasks"];

// Each mount owns its simulated sessions, preferences and browser subscriptions.
export function mountDemo(root, dialog, setAnswered) {
  const controller = new AbortController();
  const { signal } = controller;
  const listen = (type, handler) =>
    document.addEventListener(type, handler, { signal });
  const timers = new Set();
  function schedule(callback, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      callback();
    }, ms);
    timers.add(id);
    return id;
  }
  function cancel(id) {
    clearTimeout(id);
    timers.delete(id);
  }
  // Scenario data stays in memory and never reaches a provider or the host Mac.
  const prefs = {
    hover: true,
    open: 220,
    close: 350,
    glass: 79,
    branch: true,
    island: true,
    auto: false,
    music: true,
    lyrics: true,
    monday: false,
    allDay: true,
    approval: false,
    wave: true,
    countdown: true,
    left: "Music",
    right: "Agent",
    budget: 15,
    volume: 66,
    brightness: 78,
    weekly: false,
    shortcuts: true,
    quiet: true,
    theme: "Appearance",
    provider: "Codex",
    emotion: false,
    calendar: true,
  };
  const initialPrefs = { ...prefs };
  const button = (go, text, extra = "") =>
    `<button type="button" data-go="${go}" ${extra}>${text}</button>`;
  let provider = "Codex",
    usageDay = 29,
    usageReturn = "Home",
    activityStep = 0,
    nextEvent = 0;
  const feeds = {
    Activity: {
      id: "mocch #1",
      branch: "main",
      mode: "Auto",
      prompt:
        "Can you make the calendar easier to use on a phone and check the layout on desktop too?",
      entries: [
        [
          "message",
          "I’ll check how the month grid fits on a narrow screen, then adjust the spacing and test both layouts.",
        ],
        ["Read", "src/Calendar.tsx"],
        ["Read", "src/calendar.css"],
        [
          "Bash",
          "npm run check:layout -- --width 320",
          "Failed",
          "The last week of the month covers the event title.",
        ],
        ["Edit", "src/calendar.css · 8 additions, 4 deletions"],
        [
          "message",
          "The last week now fits. I moved the event time beside the title and kept the day buttons large enough to tap.",
        ],
        ["Bash", "npm run check:layout -- --width 320"],
        ["Bash", "npm run check:layout -- --width 1440"],
        ["Bash", "npm run build -- --mode preview"],
        [
          "message",
          "The calendar fits at both sizes. I’ll check the keyboard controls and make sure switching months keeps the selected day in view.",
        ],
      ],
    },
    Tests: {
      id: "mocch #2",
      branch: "fix/notch",
      mode: "Ask",
      prompt:
        "Run the tests for the new notch controls. Check that Escape takes me back to the compact notch.",
      entries: [
        [
          "message",
          "I’ll look up the test script and check which parts of the notch it covers.",
        ],
        ["Read", "package.json"],
        ["Bash", "ls tests/notch"],
        ["Read", "tests/notch/keyboard.spec.js"],
        [
          "message",
          "The suite covers pinning, keyboard navigation and the approval buttons. Can I run it now?",
        ],
      ],
    },
  };
  const continuation = [
    ["Bash", "npm run test:keyboard", "Running"],
    ["Bash", "npm run test:keyboard", "Completed", "12 checks passed."],
    [
      "message",
      "Keyboard checks passed. The calendar keeps focus on the selected day when you change months. I also checked the six-row layout at both widths.",
    ],
  ];
  function entry([kind, text, status = "Completed", note = ""]) {
    const message = kind === "message";
    return `<details class="entry ${message ? "message" : status}"><summary>
 ${message ? "<span>" + text + "</span>" : "<b>" + kind + "</b><em>" + status + "</em><i>" + text + "</i>"}
 </summary>${message ? "" : "<code>" + text + "</code>" + (note ? "<small>" + note + "</small>" : "")}</details>`;
  }
  function feed() {
    const work = view === "Activity",
      data = feeds[view];
    const completed = decision && decision !== "Request denied";
    const log = [...data.entries];
    if (prefs.emotion)
      log.splice(1, 0, [
        "message",
        "I’m happy to help. Let’s get this ready for the next build!",
      ]);
    if (work) {
      if (activityStep) log.push(continuation[Math.min(activityStep, 2) - 1]);
      if (activityStep === 3) log.push(continuation[2]);
    } else if (decision) {
      if (completed)
        log.push([
          "Bash",
          "npm run test",
          "Completed",
          "18 tests passed in 2.1 seconds.",
        ]);
      log.push([
        "message",
        completed
          ? "All 18 tests passed, including Escape and pinning. The notch returns to compact mode without moving the headline."
          : "You declined this request. I left the tests untouched.",
      ]);
    }
    return `<div class="feedHead"><b>${data.id}</b>${prefs.branch ? button("Branch", svg("Branch") + data.branch, 'title="Copy sample branch"') : ""}<strong>${data.mode}</strong></div>
 <div class="log" role="region" aria-label="Simulated conversation" tabindex="0"><div class="prompt">${data.prompt}</div>
 ${log.map(entry).join("")}
 ${!work && !decision ? '<div class="ask"><b>Allow Claude Code to run this command?</b><code>npm run test</code>' + answers() + "</div>" : ""}</div>
 <div class="feedStatus">${work ? (activityStep === 3 ? button("ReplayFeed", "↻ Replay session") : '<span>✻ Checking layout for <time id="duration">' + clock(seconds) + "</time>…</span>") : decision ? button("Repeat", "↻ Replay request") : "Waiting for approval"}</div>
 ${meters()}`;
  }
  function answers() {
    return (
      '<div class="answers">' +
      button("Deny", "Deny") +
      button("Always", "Always allow") +
      button("Allow", "Allow once", 'class="allow"') +
      "</div>"
    );
  }
  function reviewCard() {
    return `<div class="row"><h3>Claude Code needs approval</h3>${button("Details", "Details ›")}</div>
 <strong>TERMINAL</strong><pre>npm run test</pre><p>Run the project tests? This demo won’t execute commands.</p>
 ${answers()}`;
  }
  function meter(name, time, used) {
    return button(
      name + "Usage",
      `<span class="mark" aria-hidden="true"></span>${time}${svg("Chart")}<b>${used}%</b><i style="--level:${used}%"></i>`,
      `class="meter ${name.toLowerCase()}" aria-label="${name} usage ${used}%"`,
    );
  }
  function meters() {
    return (
      '<div class="usage">' +
      (prefs.weekly
        ? meter("Claude", "3d 8h", 54) + meter("Codex", "2d 4h", 32)
        : meter("Claude", "2h 14m", 38) + meter("Codex", "2h 59m", 8)) +
      "</div>"
    );
  }
  const spend = Array.from({ length: 30 }, (_, i) => [
    Math.round(90 + (1 + Math.sin(i * 22.3)) * 260 + (i % 4) * 86),
    Math.round(42 + (1 + Math.cos(i * 5.5)) * 139 + (i % 5) * 89),
  ]);
  const dollars = (cents) => "$" + (cents / 100).toFixed(2);
  function usage() {
    const a = provider !== "Codex",
      b = provider !== "Claude";
    const amounts = spend.map(([x, y]) => a * x + b * y);
    const total = amounts.reduce((n, m) => n + m, 0);
    const max = Math.max(...amounts);
    const day = new Date();
    day.setDate(day.getDate() - 29 + usageDay);
    const stats = [
      ["Today", dollars(amounts[29])],
      ["Today’s toks", amounts[29] + "K"],
      ["30d", dollars(total)],
      ["30d toks", (total / 1000).toFixed(1) + "M"],
      ["Top model", a ? "Opus" : "GPT-5"],
    ];
    const bar = (label, hours, level) =>
      `<div class="quota">${label}<small>resets in ${hours}</small><i style="--level:${level}%"></i>${level}%</div>`;
    return `<div class="segments">${["Claude", "Codex", "All"].map((name) => button("filter" + name, name, 'aria-pressed="' + (provider === name) + '"')).join("")}</div>
 <div class="stats">${stats.map(([key, value]) => "<span><small>" + key + "</small>" + value + "</span>").join("")}</div>
 <div class="chart">${amounts.map((value, i) => button("cost" + i, '<i style="height:' + (value / max) * 100 + "%;--split:" + ((a * spend[i][0]) / value) * 100 + '%"></i>', `aria-pressed="${i === usageDay}" aria-label="Day ${i + 1}, ${dollars(value)}"`)).join("")}</div>
 <div class="row cost"><span>${day.toLocaleDateString("en-US", { month: "short", day: "numeric" })} · ${dollars(amounts[usageDay])}</span><span>Daily budget $${prefs.budget}</span></div>
 ${
   a && b
     ? ["Claude", "Codex"]
         .map(
           (p, i) =>
             '<div class="quota">' +
             p +
             "<small>30 days</small>" +
             dollars(spend.reduce((sum, v) => sum + v[i], 0)) +
             "</div>",
         )
         .join("")
     : bar("Session", a ? "2h 14m" : "2h 59m", a ? 38 : 8) +
       bar("Weekly", a ? "3d 8h" : "2d 4h", a ? 54 : 32)
 }`;
  }

  let timer = 0,
    timerRunning = false,
    timerEnd = 0,
    joined = "",
    timerFrom = "Calendar";
  function timerPanel() {
    return `<h3>Focus timer</h3><div class="countdown" data-time>${clock(timer)}</div>
 <div class="answers">${timer ? button("PauseTimer", timerRunning ? "Pause Timer" : "Resume Timer") + button("StopTimer", "Stop Timer") : ""}</div>
 <div class="presets">${[5, 10, 15, 25, 45, 60].map((n) => button("minutes" + n, n + " min")).join("")}</div>
 <div class="row">${button("Clock", "Open Clock")}${button("TimerBack", "Done")}</div>`;
  }
  function calendar() {
    const y = date.getFullYear(),
      m = date.getMonth(),
      offset = prefs.monday ? 1 : 0;
    const format = (options) => date.toLocaleDateString("en-US", options);
    const event =
      prefs.calendar &&
      [
        "",
        "Design review",
        "Team check-in",
        "Build review",
        "Design review",
        "Team check-in",
        "Weekend planning",
      ][date.getDay()];
    let cells = Array.from(
      offset ? "MTWTFSS" : "SMTWTFS",
      (day) => "<span>" + day + "</span>",
    ).join("");
    cells += "<span></span>".repeat(
      (new Date(y, m, 1).getDay() + 7 - offset) % 7,
    );
    for (let i = 1; i <= new Date(y, m + 1, 0).getDate(); i++) {
      const day = new Date(y, m, i);
      cells += `<button data-go="day${i}" aria-label="${day.toLocaleDateString("en-US", { dateStyle: "full" })}" aria-pressed="${date.getDate() === i}" class="${prefs.calendar && day.getDay() ? "event" : ""}">${i}</button>`;
    }
    return `<div class="calendar"><div>
 <div class="row">${icon("Back", "Previous month")}<b>${format({ month: "long", year: "numeric" })}</b>${icon("Forward", "Next month")}</div>
 <div class="days">${cells}</div><button data-go="Today">Today</button></div>
 <div><div class="row"><b>${format({ weekday: "short", month: "short", day: "numeric" })}</b>${button("Timer", timer ? "<span data-time>" + clock(timer) + "</span>" : "+ Timer")}</div>
 ${event ? '<div class="eventInfo"><span>' + event + "<small>10:00 – 10:30 AM</small></span>" + button("Join", joined === date.toDateString() ? "Leave" : "Join") + "</div>" : "<small>Nothing scheduled</small>"}
 ${prefs.allDay && prefs.calendar && date.getDay() === 1 ? "<small>All day · Sprint planning</small>" : ""}</div></div>`;
  }

  const localDate = (ms) => {
    const d = new Date(ms);
    return new Date(ms - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  };
  const tasks = [
    ["Test the new build", false, localDate(Date.now() + 2700000)],
    ["Write release notes", false, localDate(Date.now() + 9000000)],
    ["Review pull request", true, ""],
  ];
  let composing = false,
    editing = -1,
    due = "";
  function taskEditor() {
    return `<div class="dateField"><label><input id="dueEnabled" type="checkbox" ${due ? "checked" : ""}>Due</label>
 <input id="due" aria-label="Deadline" type="datetime-local" value="${due}" ${due ? "" : "disabled"}></div>`;
  }
  function taskPanel(history = false) {
    return `<div class="row"><h3>${history ? "Prior Tasks" : "Tasks"}</h3><div class="tools">
 ${history ? button("Tasks", "‹ Back") : button("History", "↺ Prior Tasks") + (composing ? "" : button("New", "＋ New Task"))}</div></div>
 ${composing && !history ? `<form id="add"><div class="row"><input id="taskName" aria-label="New task" placeholder="Task name" value="${escapeText(draft)}" maxlength="60" required><button>Add</button>${button("Discard", "×", 'aria-label="Discard draft"')}</div>${taskEditor()}</form>` : ""}
 ${
   tasks
     .map(([name, done, deadline], i) => {
       if (done !== history) return "";
       const remaining = (new Date(deadline) - Date.now()) / 3600000;
       const label = deadline
         ? new Date(deadline).toLocaleString("en-US", {
             month: "short",
             day: "numeric",
             hour: "numeric",
             minute: "2-digit",
           })
         : "Set deadline";
       const color =
         remaining < 1 ? "#ff847b" : remaining < 3 ? "#ffcb68" : "#c3c9d4";
       return `<div class="taskRow"><input type="checkbox" aria-label="${history ? "Reopen" : "Complete"} task" data-task="${i}" ${done ? "checked" : ""}>
    <span>${escapeText(name)}
    ${history ? "" : button("edit" + i, (remaining < 0 ? "Overdue · " : "") + label, 'style="color:' + color + '"')}</span>
    ${button("delete" + i, svg("Trash"), 'aria-label="Delete task"')}</div>`;
     })
     .join("") ||
   "<p>" +
     (history ? "No completed tasks yet" : "No tasks left for today") +
     "</p>"
 }`;
  }

  // Original sample lyrics, timed in eighteen-second intervals.
  const words = [
    [
      "Morning gathers on the ridge",
      "A little gold along the bridge",
      "Pack the map and take it slow",
      "Past the pines and melting snow",
      "Hear the little river sing",
      "Underneath the old rope swing",
      "Daylight spilling down the hill",
      "Every window standing still",
      "Walk until we see the blue",
      "I’ll save the mountain view for you",
    ],
    [
      "Copper leaves around my feet",
      "Windows bright along the street",
      "Past the last familiar sign",
      "Evening folds the hills in wine",
      "Lanterns drifting down the lane",
      "Footsteps keeping time with rain",
      "Underneath a violet sky",
      "Watch the early stars go by",
      "One more mile before we sleep",
      "One more memory to keep",
    ],
    [
      "Lake light skipping on a stone",
      "One small boat is coming home",
      "Silver ripples on the shore",
      "Meet me by the old blue door",
      "Bend the reeds and turn the tide",
      "Keep a lantern by your side",
      "Every little wave we send",
      "Finds the sand around the bend",
      "Leave the oars beside the pine",
      "Let the moon draw one last line",
    ],
  ];
  let shuffle = false,
    repeat = 0,
    lastLine = -1;
  function player() {
    const lines = words[song]
      .map((line, i) => button("lyric" + i, line))
      .join("");
    const lyrics = `<div class="lyrics">${icon(view === "Lyrics" ? "Player" : "Lyrics", view === "Lyrics" ? "Back to the player" : "Show only lyrics")}<div class="verses">${lines}</div></div>`;
    if (view === "Lyrics") return lyrics;
    return `<div class="deck"><div class="player"><div class="now">${cover()}<div><h3>${tracks[song]}</h3><small>Mochi Radio</small></div>${icon("Down", "Back to the small player")}</div>
 <input aria-label="Track position" type="range" id="seek" min="0" max="180" value="${elapsed}">
 <div class="row"><span id="elapsed">${clock(elapsed)}</span><span>3:00</span></div>
 <div class="controls">${button("Shuffle", svg("Shuffle"), 'aria-label="Shuffle" aria-pressed="' + shuffle + '"')}${icon("Previous", "Previous track")}${playback()}
 ${button("RepeatTrack", svg("RepeatTrack") + (repeat === 2 ? "1" : ""), 'aria-label="Repeat ' + ["off", "all", "one"][repeat] + '" aria-pressed="' + !!repeat + '"')}</div></div>
 ${prefs.lyrics ? lyrics : ""}</div><small class="silent">Silent preview · ${repeat === 2 ? "Repeat one" : repeat ? "Repeat all" : shuffle ? "Shuffle on" : "3 tracks"}</small>`;
  }
  function syncLyrics() {
    const lines = $(".verses"),
      index = Math.min(9, Math.floor(elapsed / 18));
    if (!lines || lastLine === index) return;
    lastLine = index;
    const line = lines.children[index];
    for (const child of lines.children)
      child.classList.toggle("current", child === line);
    lines.scrollTop =
      line.offsetTop - (lines.clientHeight - line.offsetHeight) / 2;
  }
  function changeTrack(step, automatic = false) {
    if (automatic && repeat === 2) {
      elapsed = 0;
      return;
    }
    if (automatic && !repeat && !shuffle && song === tracks.length - 1) {
      playing = false;
      elapsed = 180;
      return;
    }
    if (shuffle && step === 1) step = Math.random() < 0.5 ? 1 : 2;
    song = (song + step + tracks.length) % tracks.length;
    elapsed = 0;
  }

  let chosen = 0,
    shareAll = false,
    dropItem = null;
  function shelf() {
    return `<div class="zones">${button("Reset", svg("Files") + "<span>Keep on shelf<small>Add samples</small></span>")}${button("AirDrop", svg("AirDrop") + "<span>AirDrop<small>Drop to send nearby</small></span>")}</div>
 <div class="row"><b>SHELF · ${files.length}</b><div class="tools">${button("SendAll", "AirDrop all", files.length ? "" : "disabled")}${button("Clear", "Clear", files.length ? "" : "disabled")}</div></div>
 <div class="tiles">${files
   .map(
     (
       f,
       i,
     ) => `<div>${button("file" + i, svg("Document") + "<span>" + escapeText(f) + "</span>", `draggable="true" aria-label="Preview ${escapeText(f)}"`)}
 ${button("remove" + i, svg("Close"), 'aria-label="Remove ' + escapeText(f) + '"')}</div>`,
   )
   .join("")}</div>
 <small>Preview a sample or drag it to AirDrop. No files leave this page.</small>`;
  }
  function fileDetail() {
    const name = files[chosen];
    return `<div class="row"><h3>${escapeText(name)}</h3>${button("Shelf", "Done")}</div>
 <div class="filePreview">${name === samples[2] ? '<div class="photo"></div>' : name === samples[1] ? "<b>Release notes</b><p>Improved keyboard controls and fixed the six-week calendar layout.</p>" : name === samples[0] ? '<div class="sketch"><i></i><i></i><i></i></div>' : "File name only · Preview unavailable"}</div>
 <div class="answers">${button("Finder", "Show in Finder")}${button("SendOne", "AirDrop")}${button("remove" + chosen, "Remove")}</div>`;
  }

  const sections = [
    "Appearance",
    "General",
    "Closed Notch",
    "Sounds",
    "Live Activities",
    "Music",
    "Calendar",
    "Volume & Brightness",
    "Providers",
    "Usage & Budget",
    "Shortcuts",
    "Emotion Analysis",
    "Provider Health",
    "Updates",
    "About",
  ];
  const select = (key, title, options) =>
    `<label>${title}<select data-pref="${key}">${options.map((o) => "<option " + (prefs[key] === o ? "selected" : "") + ">" + o + "</option>").join("")}</select></label>`;
  const toggle = (key, title) =>
    `<label>${title}<input data-pref="${key}" type="checkbox" ${prefs[key] ? "checked" : ""}></label>`;
  const slider = (key, title, max = 100) =>
    `<label>${title}<input type="range" data-pref="${key}" max="${max}" value="${prefs[key]}"><output>${prefs[key]}</output></label>`;
  const help = (text) => "<p>" + text + "</p>";
  function preferenceBody() {
    switch (prefs.theme) {
      case "Appearance":
        return (
          slider("glass", "Glass strength") +
          toggle("island", "Show island") +
          toggle("auto", "Cycle scenes") +
          '<div class="scenes">' +
          scenes
            .map((s, i) =>
              button(
                "scene" + i,
                '<i data-scene="' +
                  s +
                  '"></i>' +
                  s.replace("Grotto", " Grotto"),
                'class="pill" aria-pressed="' + (i === scene) + '"',
              ),
            )
            .join("") +
          "</div>" +
          toggle("branch", "Show Git branch")
        );
      case "General":
        return (
          toggle("hover", "Expand on hover") +
          '<div class="segments">' +
          ["Instant", "Quick", "Normal", "Relaxed"]
            .map((v, i) => button("preset" + i, v))
            .join("") +
          "</div>" +
          slider("open", "Open delay (ms)", 600) +
          slider("close", "Close delay (ms)", 1000) +
          button("Defaults", "Reset demo preferences", 'class="pill"')
        );
      case "Closed Notch":
        return (
          select("left", "Left", ["Music", "Agent", "Usage", "Empty"]) +
          select("right", "Right", ["Music", "Agent", "Usage", "Empty"]) +
          button("Preview", "Preview closed notch", 'class="pill"')
        );
      case "Sounds":
        return (
          toggle("quiet", "Mute sounds") +
          select("tone", "Notification sound", ["Pop", "Glass", "Bell"]) +
          help("Audio settings are simulated. The website stays silent.")
        );
      case "Live Activities":
        return (
          toggle("approval", "Needs approval") +
          toggle("wave", "Music waveform") +
          toggle("countdown", "Timer") +
          button("Battery", "Preview battery & charging", 'class="pill"')
        );
      case "Music":
        return (
          toggle("music", "Show Spotify strip") +
          toggle("lyrics", "Synced lyrics") +
          button("Music", "Open sample player", 'class="pill"')
        );
      case "Calendar":
        return (
          toggle("monday", "Week starts on Monday") +
          toggle("allDay", "All-day events") +
          toggle("calendar", "Work calendar") +
          button("Calendar", "View calendar", 'class="pill"')
        );
      case "Volume & Brightness":
        return (
          slider("volume", "Volume") +
          slider("brightness", "Brightness") +
          button("Volume", "Preview volume", 'class="pill"') +
          button("Brightness", "Preview brightness", 'class="pill"') +
          help("Preview only. System levels stay unchanged.")
        );
      case "Providers":
        return (
          help(
            "Each coding agent gets its own buddy. This demo shows Claude’s.",
          ) + button("Home", "See buddies", 'class="pill"')
        );
      case "Usage & Budget":
        return (
          toggle("weekly", "Show weekly usage") +
          slider("budget", "Daily budget ($)", 100) +
          button("CodexUsage", "View usage", 'class="pill"')
        );
      case "Shortcuts":
        return (
          toggle("shortcuts", "Enable demo shortcuts") +
          help(
            "↑ ↓ select a session. Enter opens it. L switches lyrics. Space previews a shelf item. Escape goes back or closes the notch.",
          )
        );
      case "Emotion Analysis":
        return (
          toggle("emotion", "React to sample messages") +
          select("provider", "Sample model", ["Codex", "Claude", "Gemini"]) +
          help(
            prefs.emotion
              ? prefs.provider +
                  " · Positive mood. The buddy waves when a check passes."
              : "Uses scripted reactions only. No API keys or real messages are used.",
          )
        );
      case "Provider Health":
        return (
          ["Claude Code", "Codex", "Gemini CLI", "Antigravity CLI"]
            .map(
              (name, i) =>
                '<div class="line">' +
                name +
                "<span>" +
                (i < 2 ? "Connected" : "Not configured") +
                "</span></div>",
            )
            .join("") + help("Sample connections")
        );
      case "Updates":
        return (
          help("Mochi 1.8.0") +
          button("Check", "Check for updates", 'class="pill"') +
          help("Demo only. No network request will be made.")
        );
      case "About":
        return (
          help("Mochi for Mac · Free and open source (GPL-3.0-only).") +
          help(
            "OpenAI owns the OpenAI logo. This demo is independent and does not imply endorsement.",
          ) +
          button("Guide", "Setup guide", 'class="pill"')
        );
    }
  }
  function settings() {
    return (
      '<div class="prefs">' +
      select("theme", "Demo settings", sections) +
      preferenceBody() +
      "</div>"
    );
  }
  function panel() {
    switch (view) {
      case "Activity":
      case "Tests":
        return feed();
      case "Usage":
        return usage();
      case "Review":
        return reviewCard();
      case "Always":
        return (
          '<h3>Always allow this command?</h3><pre>npm run test</pre><p>Applies only to this sample project. No rule is saved on your Mac.</p><div class="answers">' +
          button("Review", "Cancel") +
          button("Confirm", "Confirm", 'class="allow"') +
          "</div>"
        );
      case "Calendar":
        return calendar();
      case "Timer":
        return timerPanel();
      case "Clock":
        return (
          '<h3>Clock · Demo</h3><div class="countdown">' +
          new Date().toLocaleTimeString() +
          "</div>" +
          button("Timer", "Back to timer", 'class="pill"')
        );
      case "Tasks":
        return taskPanel();
      case "History":
        return taskPanel(true);
      case "Deadline":
        return (
          "<h3>Edit deadline</h3>" +
          taskEditor() +
          help("Yellow within three hours. Red within one hour.") +
          '<div class="answers">' +
          button("Tasks", "Cancel") +
          button("Save", "Save") +
          "</div>"
        );
      case "Files":
        return shelf();
      case "File":
        return fileDetail();
      case "Finder":
        return (
          '<h3>Finder · Demo</h3><div class="line">Downloads / ' +
          escapeText(files[chosen]) +
          "</div>" +
          button("Shelf", "Back to shelf", 'class="pill"')
        );
      case "AirDrop":
        return (
          "<h3>AirDrop · Demo</h3>" +
          help(
            shareAll
              ? files.length + " sample files"
              : escapeText(files[chosen] || "Sample file"),
          ) +
          help("Choose a fictional device. Nothing will be sent.") +
          '<div class="answers">' +
          button("Send", "Studio Mac") +
          button("Send", "Demo iPhone") +
          button("Shelf", "Cancel") +
          "</div>"
        );
      case "Music":
      case "Lyrics":
        return player();
      case "Settings":
        return settings();
      case "Guide":
        return (
          "<h3>Setup guide</h3>" +
          help(
            "Choose an island, pick a buddy under Providers, then click a session to see its progress.",
          ) +
          button("Settings", "Settings", 'class="pill"')
        );
    }
  }
  const $ = (selector) => root.querySelector(selector);
  const shell = $(".shell"),
    tray = $("#preview"),
    screenEl = $("#screen");
  const hint = $("#hint"),
    resume = $("#resume"),
    compact = $("#compact");

  $("#tabs").innerHTML = tabs.map((name) => icon(name)).join("");
  $("#tools").innerHTML =
    icon("Files") + icon("Pin", "Pin panel") + icon("Settings");

  let view = "Home",
    pinned = false,
    opened = false,
    guided = false, // The tour is holding the panel open.
    taken = false, // The visitor clicked the demo, so the tour leaves it alone.
    tourStep = {},
    scene = 0,
    decision = "",
    date = new Date();
  let playing = false,
    song = 0,
    elapsed = 116,
    seconds = 19,
    draft = "";
  let hoverTimer,
    leaveTimer,
    tabTimer,
    lastResize = 0;
  const tracks = ["Alpine Morning", "Twilight Walk", "Lake Light"];
  const scenes = [
    "Winter",
    "Forest",
    "Village",
    "MushroomGrotto",
    "Desert",
    "Grassland",
    "Water",
    "Ground",
    "Void",
  ];
  const samples = ["Design.sketch", "Release notes.md", "Mountain.png"];
  const files = [...samples];
  const escapeText = (text) =>
    text
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
  const clock = (s) =>
    Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  const buddy = () =>
    !decision ? "waiting" : decision === "Request denied" ? "paused" : "happy";
  const cover = () =>
    '<span class="album" aria-hidden="true" style="filter:hue-rotate(' +
    song * 64 +
    'deg)"></span>';
  const playback = () =>
    icon(playing ? "Pause" : "Play") + icon("Next", "Next track");

  function home() {
    return `<div class="scene" data-scene="${scenes[scene]}">
   <button data-go="Cycle" aria-label="Change island scene" title="Change island scene"></button>
   <button class="mascot" data-go="RequestBuddy" aria-label="Show testing session"><span class="pet ${buddy()}"></span></button>
   <button class="mascot worker" data-go="WorkBuddy" aria-label="Show working session"><span class="pet ${activityStep === 3 ? (prefs.emotion ? "happy" : "paused") : "working"}"></span></button>
 </div>
 <div class="overview">
  <button class="session work" data-go="Activity"><i></i><span><b>Polish the website</b><small>Claude Code · ${activityStep === 3 ? "Keyboard checks passed" : "Checking the layout"}</small></span><em id="duration">${activityStep === 3 ? "idle" : clock(seconds)}</em>${svg("Down")}</button>
  <div class="requestLine"><button class="session request" data-go="Tests"><i></i><span><b>Run the project tests</b><small>Claude Code · ${decision || "Needs approval · npm run test"}</small></span></button>
   <button class="reviewLink" data-go="${decision ? "Repeat" : "Review"}">${decision ? "Replay" : "Review"}${svg("Down")}</button></div>
  ${meters()}
  <div class="strip">
   <button data-go="Music" title="Show the full player">${cover()}<span class="track"><b>${tracks[song]}</b><span>Mochi Radio</span><i class="position"></i></span>
    <span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button>
   ${playback()}
  </div>
 </div>`;
  }

  function resize() {
    if (!opened) return;
    const next = tray.offsetHeight + "px";
    if (shell.style.getPropertyValue("--height") !== next) {
      lastResize = performance.now();
      shell.style.setProperty("--height", next);
    }
  }
  const observer = new ResizeObserver(resize);
  observer.observe(tray);

  function updatePlayback() {
    syncLyrics();
    shell.classList.toggle("playing", playing);
    shell.style.setProperty("--position", (elapsed / 180) * 100 + "%");
    if ($("#seek")) {
      $("#seek").value = elapsed;
      $("#elapsed").textContent = clock(elapsed);
    }
  }

  function render() {
    const old = document.activeElement,
      restore = screenEl.contains(old);
    const scroll = screenEl.scrollTop;
    const logScroll = screenEl.querySelector(".log")?.scrollTop;
    const priorView = shell.dataset.view;
    const changed = shell.dataset.view !== view;
    shell.dataset.view = view;
    shell.style.setProperty("--glass", prefs.glass / 100);
    shell.classList.toggle("noIsland", !prefs.island);
    shell.classList.toggle("noStrip", !prefs.music);
    const back = ["Activity", "Tests", "Usage"].includes(view);
    $("#tabs").hidden = back;
    $("#return").hidden = !back;
    if (view === "Activity" && changed && !nextEvent)
      nextEvent = Date.now() + 6000;
    lastLine = -1;
    shell.dataset.scene = scenes[scene];
    screenEl.innerHTML =
      view === "Home" ? home() : '<div class="pane">' + panel() + "</div>";
    if (changed && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      screenEl.animate(
        [
          { opacity: 0.35, transform: "translateY(-4px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 180, easing: "ease-out" },
      );
    }
    screenEl.scrollTop = changed ? 0 : scroll;
    const log = screenEl.querySelector(".log");
    if (log)
      log.scrollTop =
        changed || logScroll == null ? log.scrollHeight : logScroll;
    if (changed && old === $("#return") && !back)
      $("#tabs button").focus({ preventScroll: true });
    if (changed && priorView === "Usage" && feeds[view] && log)
      log.scrollTop = log.scrollHeight;
    if (restore) {
      const key = old.dataset.go;
      const replacement =
        key && screenEl.querySelector('[data-go="' + key + '"]');
      const toggle =
        ["Play", "Pause"].includes(key) &&
        screenEl.querySelector('[data-go="Play"],[data-go="Pause"]');
      const focusTarget = replacement || toggle || screenEl;
      focusTarget.focus({ preventScroll: true });
    }
    setAnswered(Boolean(decision));
    const selected = tabs.indexOf(view);
    $("#tabs").style.setProperty("--tab", Math.max(selected, 0));
    $("#tabs").classList.toggle("inactive", selected < 0);
    for (const b of root.querySelectorAll(".toolbar [data-go]")) {
      b.setAttribute(
        "aria-pressed",
        b.dataset.go === "Pin" ? pinned : b.dataset.go === view,
      );
    }
    hint.textContent = view === "Home" ? "Collapse notch" : "Back to home";
    updatePlayback();
    resize();
  }

  function openPanel(instant) {
    cancel(leaveTimer);
    cancel(hoverTimer);
    if (opened) return;
    const focus =
      compact === document.activeElement ||
      document.activeElement === $("#reopen");
    opened = true;
    compact.setAttribute("aria-expanded", "true");
    compact.hidden = true;
    tray.hidden = false;
    if (instant === true) {
      // The first open on page load skips the grow animation so the notch is never empty.
      shell.classList.add("instant", "open");
      // Keep sizes snapping until the layout settles or the visitor interacts.
      const settle = () => shell.classList.remove("instant");
      schedule(settle, 1200);
      root.addEventListener("pointerdown", settle, { once: true, signal });
      root.addEventListener("keydown", settle, { once: true, signal });
    } else {
      shell.classList.add("open", "opening");
      schedule(() => shell.classList.remove("opening"), 400);
    }
    render();
    if (focus)
      ($("#tabs").hidden ? $("#return") : $("#tabs button")).focus({
        preventScroll: true,
      });
  }

  function collapse() {
    cancel(leaveTimer);
    cancel(hoverTimer);
    cancel(tabTimer);
    opened = false;
    view = "Home";
    pinned = false;
    const pin = $("[data-go=Pin]");
    pin.title = "Pin panel";
    pin.setAttribute("aria-label", pin.title);
    compact.setAttribute("aria-expanded", "false");
    tray.hidden = true;
    compact.hidden = false;
    renderCompact();
    shell.classList.remove("open");
    hint.textContent = "Open notch";
  }

  function closeAndFocus() {
    collapse();
    compact.focus({ preventScroll: true });
  }

  $("#reopen").onclick = openPanel;
  compact.onclick = () => {
    if (!decision && prefs.approval) view = "Review";
    else if (timer && prefs.countdown) view = "Timer";
    openPanel();
  };
  compact.oncontextmenu = (e) => {
    e.preventDefault();
    view = "Timer";
    timerFrom = "Calendar";
    openPanel();
  };
  $("#shut").onclick = closeAndFocus;
  hint.onclick = () => {
    if (!opened) openPanel();
    else if (view === "Home") closeAndFocus();
    else {
      view = "Home";
      render();
    }
  };

  // Match MochiPreferences' default hover delays and PanelTabSwitcher's dwell.
  // Panels also move under a resting cursor as the page scrolls. Ignore those.
  const moved = (e) => e.movementX !== 0 || e.movementY !== 0;
  shell.onpointerenter = (e) => {
    cancel(leaveTimer);
    if (!moved(e)) return;
    if (e.pointerType === "mouse" && !opened && prefs.hover)
      hoverTimer = schedule(openPanel, prefs.open);
  };
  root.onpointerleave = (e) => {
    cancel(hoverTimer);
    if (e.pointerType !== "mouse" || pinned || guided || !opened) return;
    leaveTimer = schedule(
      () => {
        if (
          !pinned &&
          !document.activeElement.matches(
            ".shell input, .shell select, .shell :focus-visible",
          )
        )
          collapse();
      },
      performance.now() - lastResize < 400
        ? Math.max(950, prefs.close)
        : prefs.close,
    );
  };
  root.onpointerenter = () => cancel(leaveTimer);
  listen("pointerdown", (e) => {
    if (opened && !pinned && !guided && !e.target.closest(".demo")) collapse();
  });
  listen("keydown", (e) => {
    if (!opened || dialog.open) return;
    if (e.key === "Escape") {
      if (view === "Lyrics") {
        view = "Music";
        render();
      } else if (view === "File" || view === "Finder") {
        view = "Files";
        render();
      } else if (view === "Tasks" && composing) {
        composing = false;
        render();
      } else closeAndFocus();
      return;
    }
    if (
      !prefs.shortcuts ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      e.target.matches("input,select,textarea")
    )
      return;
    if (
      e.key.toLowerCase() === "l" &&
      prefs.lyrics &&
      ["Music", "Lyrics"].includes(view)
    ) {
      view = view === "Music" ? "Lyrics" : "Music";
      render();
      return;
    }
    if (
      view === "Files" &&
      e.key === " " &&
      e.target.dataset.go?.startsWith("file")
    ) {
      e.preventDefault();
      e.target.click();
      return;
    }
    if (
      !["Home", "Files"].includes(view) ||
      !e.key.startsWith("Arrow") ||
      !shell.contains(document.activeElement)
    )
      return;
    const options = [
      ...screenEl.querySelectorAll(
        view === "Home" ? ".session" : "[draggable=true]",
      ),
    ];
    if (!options.length) return;
    const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[
      e.key
    ];
    if (!step) return;
    e.preventDefault();
    options[
      Math.min(
        options.length - 1,
        Math.max(0, options.indexOf(document.activeElement) + step),
      )
    ].focus();
  });
  for (const b of root.querySelectorAll("#tabs button")) {
    b.onpointerenter = (e) => {
      if (
        e.pointerType !== "mouse" ||
        !moved(e) ||
        document.activeElement.matches("#add input")
      )
        return;
      tabTimer = schedule(() => {
        if (opened && view !== b.dataset.go) {
          view = b.dataset.go;
          render();
        }
      }, 90);
    };
    b.onpointerleave = () => cancel(tabTimer);
  }

  tray.onclick = (e) => {
    const target = e.target.closest("[data-go]");
    if (!target) return;
    const k = target.dataset.go;
    $("#result").classList.remove("notice");
    cancel(tabTimer);
    cancel(leaveTimer);
    if (k === "Pin") {
      pinned = !pinned;
      target.setAttribute("aria-pressed", pinned);
      target.title = pinned ? "Unpin panel" : "Pin panel";
      target.setAttribute("aria-label", target.title);
      return;
    }
    if (k === "Cycle") scene = (scene + 1) % scenes.length;
    else if (k.startsWith("scene")) {
      scene = +k.slice(5);
      view = "Home";
    } else if (k.startsWith("day")) date.setDate(+k.slice(3));
    else if (k === "Today") date = new Date();
    else if (k === "Forward" || k === "Back")
      date = new Date(
        date.getFullYear(),
        date.getMonth() + (k === "Forward" ? 1 : -1),
        1,
      );
    else if (k === "Play" || k === "Pause") {
      if (elapsed === 180) elapsed = 0;
      playing = !playing;
    } else if (k === "Next" || k === "Previous")
      changeTrack(k === "Next" ? 1 : -1);
    else if (k === "WorkBuddy") view = "Activity";
    else if (k === "Repeat" || k === "Review") review();
    else if (k === "Details" || k === "RequestBuddy") view = "Tests";
    else if (["Deny", "Allow", "Confirm"].includes(k)) {
      decision = {
        Deny: "Request denied",
        Allow: "Approved once",
        Confirm: "Rule approved in demo",
      }[k];
      view = "Home";
      $("#result").textContent = decision;
    } else if (k === "Return") view = view === "Usage" ? usageReturn : "Home";
    else if (k === view && ["Settings", "Files"].includes(k)) view = "Home";
    else if (k === "Branch") {
      const name = feeds[view].branch;
      if (!navigator.clipboard) {
        announce("Branch · " + name);
        return;
      }
      navigator.clipboard
        .writeText(name)
        .then(() => {
          if (signal.aborted) return;
          target.textContent = "Copied!";
          schedule(() => (target.innerHTML = svg("Branch") + name), 1200);
        })
        .catch(() => announce("Branch · " + name));
      return;
    } else if (k === "ReplayFeed") {
      activityStep = 0;
      seconds = 0;
      nextEvent = Date.now() + 5500;
    } else if (k.endsWith("Usage")) {
      usageReturn = feeds[view] ? view : "Home";
      provider = k.slice(0, -5);
      view = "Usage";
    } else if (k.startsWith("filter")) provider = k.slice(6);
    else if (k.startsWith("cost")) usageDay = +k.slice(4);
    else if (k === "Shuffle") shuffle = !shuffle;
    else if (k === "RepeatTrack") repeat = (repeat + 1) % 3;
    else if (k.startsWith("lyric")) {
      elapsed = +k.slice(5) * 18;
      updatePlayback();
      return;
    } else if (k === "Player") view = "Music";
    else if (k === "Down") view = "Home";
    else if (k === "Timer") {
      if (view !== "Clock") timerFrom = view;
      view = "Timer";
    } else if (k.startsWith("minutes")) {
      timer = +k.slice(7) * 60;
      timerEnd = Date.now() + timer * 1000;
      timerRunning = true;
    } else if (k === "StopTimer") {
      timer = 0;
      timerRunning = false;
    } else if (k === "PauseTimer") {
      timerRunning = !timerRunning;
      timerEnd = Date.now() + timer * 1000;
    } else if (k === "TimerBack") view = timerFrom;
    else if (k === "Join") {
      joined = joined === date.toDateString() ? "" : date.toDateString();
      announce(joined ? "Joined sample meeting" : "Left sample meeting");
    } else if (k === "New") {
      composing = true;
      due = localDate(Date.now() + 3600000);
    } else if (k === "Discard") {
      draft = "";
      composing = false;
    } else if (k.startsWith("delete")) tasks.splice(+k.slice(6), 1);
    else if (k.startsWith("edit")) {
      editing = +k.slice(4);
      due = tasks[editing][2];
      composing = false;
      view = "Deadline";
    } else if (k === "Save") {
      tasks[editing][2] = due;
      view = "Tasks";
    } else if (k.startsWith("file")) {
      chosen = +k.slice(4);
      view = "File";
    } else if (k.startsWith("remove")) {
      files.splice(+k.slice(6), 1);
      view = "Files";
    } else if (k === "Reset") {
      files.splice(0, files.length, ...samples);
      announce("Sample files restored");
    } else if (k === "Clear") files.length = 0;
    else if (["SendOne", "SendAll", "AirDrop"].includes(k)) {
      shareAll = k === "SendAll" || (k === "AirDrop" && files.length > 1);
      if (k === "AirDrop") chosen = 0;
      view = "AirDrop";
    } else if (k === "Send") {
      announce("Demo complete · Nothing was sent");
      view = "Files";
    } else if (k === "Shelf") view = "Files";
    else if (k.startsWith("preset"))
      [prefs.open, prefs.close] = [
        [0, 150],
        [120, 250],
        [220, 350],
        [400, 600],
      ][+k.slice(6)];
    else if (k === "Defaults") Object.assign(prefs, initialPrefs);
    else if (k === "Check") {
      announce("Demo · You’re up to date");
      return;
    } else if (["Preview", "Volume", "Brightness", "Battery"].includes(k)) {
      closeAndFocus();
      if (k !== "Preview") {
        const level = k === "Battery" ? 84 : prefs[k.toLowerCase()];
        compact.innerHTML =
          "<span>" +
          k +
          '</span><progress max="100" value="' +
          level +
          '"></progress>' +
          level +
          "%";
        schedule(() => {
          if (!opened) renderCompact();
        }, 2200);
      }
      return;
    } else view = k;
    render();
    if (k === "New") $("#taskName").focus({ preventScroll: true });
  };

  function review() {
    decision = "";
    view = "Review";
    $("#result").textContent = "";
  }
  // Follow the page as it scrolls, until the visitor clicks the demo.
  function guide(step) {
    tourStep = step;
    if (taken || dialog.open) return;
    cancel(leaveTimer);
    cancel(tabTimer);
    guided = Boolean(step.hold);
    shell.classList.toggle("touring", guided);
    playing = step.view === "Music";
    if (!step.view) {
      if (!opened) return;
      if (tray.contains(document.activeElement)) closeAndFocus();
      else collapse();
      return;
    }
    decision = step.approved ? "Approved once" : "";
    view = step.view;
    if (opened) render();
    else openPanel();
  }
  function setTaken(next) {
    taken = next;
    if (taken) guided = false;
    shell.classList.remove("touring");
    resume.hidden = !taken;
  }
  root.addEventListener(
    "click",
    (e) => {
      if (!resume.contains(e.target)) setTaken(true);
    },
    { capture: true, signal },
  );
  resume.onclick = () => {
    setTaken(false);
    guide(tourStep);
    hint.focus({ preventScroll: true });
  };
  function visit(next) {
    setTaken(false);
    guided = true;
    cancel(leaveTimer);
    if (next === "Tasks") {
      composing = true;
      due = localDate(Date.now() + 3600000);
    }
    if (next === "Review") review();
    else view = next;
    if (opened) render();
    else openPanel();
    const first = screenEl.querySelector("input") || screenEl;
    first.focus({ preventScroll: true });
  }

  let noticeTimer;
  function announce(text) {
    if (signal.aborted) return;
    const notice = $("#result");
    notice.textContent = text;
    notice.classList.add("notice");
    cancel(noticeTimer);
    noticeTimer = schedule(() => notice.classList.remove("notice"), 2100);
  }
  const waveform = compact.querySelector(".wave")?.outerHTML || "";
  function renderCompact() {
    const slots = {
      Agent: '<span class="pet working"></span>',
      Music: prefs.wave ? waveform : "",
      Usage: '<b class="blue">8%</b>',
      Empty: "<span></span>",
    };
    compact.innerHTML =
      !decision && prefs.approval
        ? "<span>● Claude</span><b>Review</b>"
        : timer && prefs.countdown
          ? "<span>◷</span><b data-time>" + clock(timer) + "</b>"
          : slots[prefs.left] + slots[prefs.right];
  }
  tray.oninput = (e) => {
    const input = e.target,
      key = input.dataset.pref;
    if (key) {
      if (input.type === "range") {
        prefs[key] = +input.value;
        input.nextElementSibling.textContent = input.value;
        shell.style.setProperty("--glass", prefs.glass / 100);
      } else {
        prefs[key] = input.type === "checkbox" ? input.checked : input.value;
        render();
        screenEl
          .querySelector('[data-pref="' + key + '"]')
          ?.focus({ preventScroll: true });
        if (key === "theme") screenEl.scrollTop = 0;
      }
    } else if (input.id === "seek") {
      elapsed = +input.value;
      updatePlayback();
    } else if (input.dataset.task !== undefined) {
      tasks[+input.dataset.task][1] = input.checked;
      announce(input.checked ? "Completed · See Prior Tasks" : "Task reopened");
      render();
    } else if (input.id === "dueEnabled") {
      due = input.checked ? localDate(Date.now() + 3600000) : "";
      render();
    } else if (input.id === "due") due = input.value;
    else if (input.id === "taskName") draft = input.value;
  };
  tray.onsubmit = (e) => {
    e.preventDefault();
    const t = e.target.querySelector("input").value.trim();
    if (!t) return;
    tasks.unshift([t, false, due]);
    draft = "";
    due = "";
    composing = false;
    render();
  };

  tray.ondragstart = (e) => {
    const tile = e.target.closest("[draggable]");
    if (tile) dropItem = +tile.dataset.go.slice(4);
  };
  tray.ondragend = () => (dropItem = null);
  shell.ondragover = (e) => {
    e.preventDefault();
    cancel(leaveTimer);
    if (!opened || view !== "Files") {
      view = "Files";
      if (opened) render();
      else openPanel();
    }
  };
  shell.ondrop = (e) => {
    e.preventDefault();
    const nearby = e.target.closest('[data-go="AirDrop"]');
    if (dropItem != null) {
      chosen = dropItem;
      dropItem = null;
    } else {
      // Use generic stand-ins. Never read file names, paths, bytes or URLs.
      const count = Math.min(4, e.dataTransfer.files.length);
      if (!count) return;
      for (let i = 0; i < count; i++)
        files.unshift("Sample " + (files.length + 1) + ".txt");
      chosen = 0;
    }
    if (nearby) {
      shareAll = false;
      view = "AirDrop";
    }
    render();
  };
  let ticks = 0;
  const interval = setInterval(() => {
    ticks++;
    if (activityStep < 3) seconds++;
    if ($("#duration"))
      $("#duration").textContent = activityStep === 3 ? "idle" : clock(seconds);
    if (view === "Activity" && activityStep < 3 && Date.now() >= nextEvent) {
      const log = $(".log");
      if (
        log &&
        log.scrollHeight - log.clientHeight - log.scrollTop < 8 &&
        !log.querySelector("details[open]")
      ) {
        activityStep++;
        nextEvent = Date.now() + 3500;
        render();
        $(".log").scrollTop = $(".log").scrollHeight;
      }
    }
    if (timerRunning) {
      timer = Math.max(0, Math.ceil((timerEnd - Date.now()) / 1000));
      root
        .querySelectorAll("[data-time]")
        .forEach((t) => (t.textContent = clock(timer)));
      if (!timer) {
        timerRunning = false;
        announce("Timer finished");
        if (!opened) renderCompact();
        else if (["Timer", "Calendar"].includes(view)) render();
      }
    }
    if (ticks % 12 === 0 && prefs.auto && view === "Home" && opened) {
      scene = (scene + 1) % scenes.length;
      shell.dataset.scene = $(".scene").dataset.scene = scenes[scene];
    }
    if (!playing) return;
    if (++elapsed >= 180) {
      changeTrack(1, true);
      if (opened && ["Home", "Music", "Lyrics"].includes(view)) render();
    }
    updatePlayback();
  }, 1000);
  openPanel(true);

  // Lay out each tour panel once, unseen, so its first switch doesn't drop a frame.
  ["Activity", "Review", "Calendar", "Music", "Files"].forEach((name, i) =>
    schedule(
      () => {
        const current = view,
          draft = document.createElement("div");
        view = name;
        draft.className = "pane";
        draft.inert = true;
        draft.style.cssText = "position:absolute;width:100%;visibility:hidden";
        draft.innerHTML = panel();
        view = current;
        tray.append(draft);
        draft.getBoundingClientRect();
        draft.remove();
      },
      120 + i * 40,
    ),
  );

  return {
    visit,
    guide,
    destroy() {
      controller.abort();
      observer.disconnect();
      clearInterval(interval);
      timers.forEach((id) => clearTimeout(id));
    },
  };
}
