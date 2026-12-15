import { Compatibility, DemoProvider, Notch, Preview } from "./controls";
export default function Home() {
  return (
    <DemoProvider>
      <main>
        <Hero />
        <Features />
        <Questions />
      </main>
    </DemoProvider>
  );
}
function Hero() {
  return (
    <section className="sky" id="home">
      <nav>
        <a className="brand" href="#home">
          <img src="/logo.png" width="46" alt="" />
          Mochi
        </a>
        <Compatibility>
          <svg
            width="18"
            height="20"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M17.05 12.54c.03 3.27 2.87 4.36 2.9 4.37-.02.08-.45 1.56-1.49 3.09-.9 1.32-1.84 2.63-3.32 2.66-1.45.03-1.92-.86-3.58-.86-1.65 0-2.18.83-3.55.89-1.43.05-2.52-1.43-3.43-2.74C2.72 17.26 1.3 12.36 3.21 9.05c.95-1.65 2.65-2.7 4.49-2.73 1.4-.03 2.72.94 3.58.94.86 0 2.48-1.17 4.18-1  .71.03 2.71.29 3.99 2.17-.1.06-2.38 1.39-2.4 4.11zM14.4 4.47C15.15 3.56 15.66 2.3 15.52 1c-1.08.04-2.39.72-3.17 1.63-.69.8-1.3 2.09-1.14 3.34 1.21.1 2.43-.61 3.19-1.5Z" />
          </svg>
        </Compatibility>
      </nav>
      <Notch />
      <header>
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
          <Preview view="Review" />
          <a href="#features">Explore features ↓</a>
        </div>
        <Compatibility mobile />
      </header>
    </section>
  );
}
function Features() {
  return (
    <section id="features" className="content">
      <h2>While your code runs</h2>
      <p>
        Each coding session gets a pixel buddy. Select a buddy to read its
        conversation, inspect a command, or answer a request. While you wait,
        try another tool.
      </p>
      <div className="columns">
        <article>
          <h3>Plan a break</h3>
          <p>Check your next meeting, then add a reminder to take a walk.</p>
          <Preview view="Calendar">Open calendar ↑</Preview>
          <Preview view="Tasks">Add a task ↑</Preview>
        </article>
        <article>
          <h3>Pick a track</h3>
          <p>
            Skip a song or scrub through the track. The demo player stays
            silent.
          </p>
          <Preview view="Music">Try the player ↑</Preview>
        </article>
        <article>
          <h3>Keep files handy</h3>
          <p>
            Clear a sample file from the shelf and reset it whenever you like.
          </p>
          <Preview view="Files">Open file shelf ↑</Preview>
        </article>
      </div>
    </section>
  );
}
function Questions() {
  return (
    <section className="content" id="faq">
      <h2>Questions</h2>
      <details>
        <summary>Will Mochi run on my Mac?</summary>
        <p>
          The beta requires a MacBook with a notch, Apple silicon and macOS 15
          Sequoia or later.
        </p>
      </details>
      <details>
        <summary>Which coding agents work with Mochi?</summary>
        <p>
          Mochi tracks Claude Code, Codex, Gemini CLI and Antigravity CLI.
          Claude Code and Codex also support permission requests in the notch.
        </p>
      </details>
      <details>
        <summary>What connects to the internet?</summary>
        <p>
          Mochi runs locally. Usage checks, Spotify artwork, lyrics and updates
          use online services. Google Tasks imports and prompt emotion analysis
          are optional. Emotion analysis uses your own provider key and sends
          prompts to that provider.
        </p>
      </details>
      <details>
        <summary>Can I download Mochi yet?</summary>
        <p>
          Mochi is in private beta. A public download and pricing haven’t been
          announced.
        </p>
      </details>
      <footer>
        Mochi · Built on <a href="https://github.com/sk-ruban/notchi">Notchi</a>{" "}
        by sk-ruban · <a href="/LICENSE.txt">GPL-3.0-only</a>
        <a href="#home">Back to top</a>
      </footer>
    </section>
  );
}
