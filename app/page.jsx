import {
  Compatibility,
  DemoProvider,
  Journey,
  Notch,
  Preview,
} from "./controls";
export default function Home() {
  return (
    <DemoProvider>
      <main>
        <Journey>
          <div className="rail front">
            <nav>
              <a className="brand" href="#home">
                <img src="/logo.png" width="46" alt="" />
                Mochi
              </a>
              <a className="beta" href="/download">
                {AppleLogo}Download for Mac
              </a>
            </nav>
          </div>
          <Notch />
          <Hero />
          <Features />
          <Night />
        </Journey>
        <Questions />
      </main>
    </DemoProvider>
  );
}
const AppleLogo = (
  <svg
    width="17"
    height="19"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M17.05 12.54c.03 3.27 2.87 4.36 2.9 4.37-.02.08-.45 1.56-1.49 3.09-.9 1.32-1.84 2.63-3.32 2.66-1.45.03-1.92-.86-3.58-.86-1.65 0-2.18.83-3.55.89-1.43.05-2.52-1.43-3.43-2.74C2.72 17.26 1.3 12.36 3.21 9.05c.95-1.65 2.65-2.7 4.49-2.73 1.4-.03 2.72.94 3.58.94.86 0 2.48-1.17 4.18-1 .71.03 2.71.29 3.99 2.17-.1.06-2.38 1.39-2.4 4.11zM14.4 4.47C15.15 3.56 15.66 2.3 15.52 1c-1.08.04-2.39.72-3.17 1.63-.69.8-1.3 2.09-1.14 3.34 1.21.1 2.43-.61 3.19-1.5Z" />
  </svg>
);

function Hero() {
  return (
    <div className="beat hero">
      <header className="caption">
        <canvas className="glow" width="64" height="64" aria-hidden="true" />
        <h1>
          A little world in
          <br />
          your MacBook notch.
        </h1>
        <p>
          Approve Claude Code and Codex requests
          <br className="wide" /> without leaving the window you’re in.
        </p>
        <div className="links">
          <a id="download" href="/download">
            {AppleLogo}Download .dmg
          </a>
          <Preview view="Review" />
          <a href="#features">Explore features ↓</a>
        </div>
        <div className="heroNote">
          macOS 15+ · Apple silicon · Signed &amp; notarized ·{" "}
          <Compatibility>Install notes</Compatibility>
        </div>
      </header>
    </div>
  );
}
// Each chapter matches a step in journey.js, which sets the demo view beside it.
function Features() {
  return (
    <>
      <section className="beat" id="features">
        <div className="caption">
          <canvas className="glow" width="64" height="64" aria-hidden="true" />
          <h2>While your code runs</h2>
          <p>
            Each coding session gets a pixel buddy. Select a buddy to read its
            conversation.
          </p>
          <div className="tries">
            <Preview view="Activity">Read a session ↑</Preview>
          </div>
        </div>
      </section>
      <section className="beat">
        <div className="caption">
          <canvas className="glow" width="64" height="64" aria-hidden="true" />
          <h2>Answer from the notch</h2>
          <p>
            When Claude Code or Codex asks for permission, inspect the command
            and reply without switching windows.
          </p>
          <div className="tries">
            <Preview view="Review">Answer it yourself ↑</Preview>
          </div>
        </div>
      </section>
      <section className="beat">
        <div className="caption">
          <canvas className="glow" width="64" height="64" aria-hidden="true" />
          <h2>Plan a break</h2>
          <p>Check your next meeting, then add a reminder to take a walk.</p>
          <div className="tries">
            <Preview view="Calendar">Open calendar ↑</Preview>
            <Preview view="Tasks">Add a task ↑</Preview>
          </div>
        </div>
      </section>
      <section className="beat">
        <div className="caption">
          <canvas className="glow" width="64" height="64" aria-hidden="true" />
          <h2>Pick a track</h2>
          <p>
            Skip a song or scrub through the track. The demo player stays
            silent.
          </p>
          <div className="tries">
            <Preview view="Music">Try the player ↑</Preview>
          </div>
        </div>
      </section>
      <section className="beat late">
        <div className="caption">
          <canvas className="glow" width="64" height="64" aria-hidden="true" />
          <h2>Keep files handy</h2>
          <p>
            Clear a sample file from the shelf and reset it whenever you like.
          </p>
          <div className="tries">
            <Preview view="Files">Open file shelf ↑</Preview>
          </div>
        </div>
      </section>
    </>
  );
}
function Night() {
  return (
    <section className="beat late night">
      <div className="caption">
        <canvas className="glow" width="64" height="64" aria-hidden="true" />
        <h2>Bring Mochi home</h2>
        <p>Free and open source for notched MacBooks.</p>
        <div className="links">
          <a href="/download">{AppleLogo}Download .dmg</a>
        </div>
        <div className="heroNote">
          macOS 15+ · Apple silicon · Signed &amp; notarized
        </div>
      </div>
    </section>
  );
}
function Questions() {
  return (
    <section id="faq">
      <div className="content">
        <h2>Questions</h2>
        <details>
          <summary>Will Mochi run on my Mac?</summary>
          <p>
            Mochi requires a MacBook with a notch, Apple silicon and macOS 15
            Sequoia or later.{" "}
            <a href="/download">Download the signed and notarized .dmg</a>, open
            it, and drag <code>Mochi.app</code> into your{" "}
            <strong>Applications</strong> folder.
          </p>
        </details>
        <details>
          <summary>Which coding agents work with Mochi?</summary>
          <p>
            Mochi tracks Claude Code, Codex, Antigravity CLI, Gemini CLI and T3
            Code. Claude Code and Codex also support permission requests in the
            notch.
          </p>
        </details>
        <details>
          <summary>What connects to the internet?</summary>
          <p>
            Mochi runs locally with no telemetry or analytics. Usage checks,
            Spotify album art (Apple Music artwork is read locally), lyrics from
            LRCLIB, and update checks via{" "}
            <a href="/api/releases">trymochi.org</a> (with GitHub and{" "}
            <code>gh</code> CLI fallback) use online services. Optional emotion
            analysis uses your own API key and sends prompts to that provider.
            Google Tasks import is temporarily disabled. See our{" "}
            <a href="/privacy">Privacy Policy</a> for details.
          </p>
        </details>
        <details>
          <summary>How is Mochi licensed and distributed?</summary>
          <p>
            Mochi is free, open-source software licensed under{" "}
            <a href="/LICENSE.txt">GPL-3.0-only</a>, with source code on{" "}
            <a href="https://github.com/mochi-notch/mochi">GitHub</a>. Direct
            Mac builds are Developer ID signed, notarized by Apple, and
            distributed outside the Mac App Store.
          </p>
        </details>
        <footer>
          Mochi · <a href="/download">Download</a> ·{" "}
          <a href="/privacy">Privacy</a> · <a href="/licenses">Licenses</a> ·{" "}
          <a href="/LICENSE.txt">GPL-3.0-only</a> ·{" "}
          <a href="https://github.com/mochi-notch/mochi">GitHub</a>{" "}
          <a href="#home">Back to top</a>
        </footer>
      </div>
    </section>
  );
}
