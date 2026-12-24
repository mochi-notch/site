export const metadata = {
  title: "Privacy Policy — Mochi",
  description:
    "How Mochi handles data locally on your Mac and what connects to external services.",
};

export default function PrivacyPage() {
  return (
    <>
      <nav className="docNav" id="top">
        <a className="brand" href="/">
          <img src="/logo.png" width="46" alt="" />
          Mochi
        </a>
        <a href="/licenses">Licenses</a>
        <a href="/">Home</a>
      </nav>
      <main className="docPage">
        <h1>Privacy Policy</h1>
        <p className="lead">
          Mochi is designed to run locally on your Mac. We do not collect
          analytics, advertising identifiers, or telemetry, and we do not operate
          a user-tracking backend.
        </p>

        <h2>1. Data stored locally on your Mac</h2>
        <ul>
          <li>
            <strong>Preferences &amp; UI state:</strong> notch timing, visual
            themes, mascot choices, and layout settings are stored locally in
            macOS <code>UserDefaults</code>.
          </li>
          <li>
            <strong>Tasks &amp; file shelf:</strong> local tasks, deadlines, and
            dragged file references are saved on your Mac in{" "}
            <code>UserDefaults</code> and <code>~/Library/Application Support/Mochi/</code>.
          </li>
          <li>
            <strong>Coding agent session metadata:</strong> local hook events
            from Claude Code, Codex, Antigravity CLI, Gemini CLI, and T3 Code
            stay on your machine to animate mascots and show active session
            status.
          </li>
          <li>
            <strong>Credentials you configure:</strong> optional Emotion
            Analysis API keys are stored in the macOS Keychain on your Mac.
          </li>
        </ul>

        <h2>2. Network connections Mochi may make</h2>
        <p>
          Certain optional or user-initiated features talk directly from your
          Mac to third-party services:
        </p>
        <ul>
          <li>
            <strong>Provider usage checks:</strong> when enabled, Mochi reads
            local provider credentials or CLI status feeds to fetch quota and
            usage limits from your AI coding providers.
          </li>
          <li>
            <strong>Emotion Analysis (opt-in):</strong> off until you turn it on
            in Settings; it stays on if you had already saved an API key before
            version 1.8.6. While it’s on, Mochi sends up to about 2,000
            characters of each prompt to the provider you selected so it can
            infer mascot expressions. It uses the API key you saved in Mochi. If
            you selected Claude and haven’t saved a key, it uses the key and
            server address in Claude Code’s settings.
          </li>
          <li>
            <strong>Spotify &amp; lyrics:</strong> Mochi uses macOS Automation
            to inspect the local Spotify or Apple Music player and may fetch
            album art or request synced lyrics from{" "}
            <a href="https://lrclib.net">LRCLIB</a> using the track title,
            artist, and album name.
          </li>
          <li>
            <strong>Update checks:</strong> on demand, Mochi queries{" "}
            <code>trymochi.org/api/releases</code> (falling back to GitHub
            Releases or your local <code>gh</code> CLI login if rate-limited).
            Mochi never reads or stores your GitHub password or personal access
            tokens itself.
          </li>
          <li>
            <strong>Google Tasks (currently disabled):</strong> Google Tasks
            sign-in and sync are disabled in Mochi. Mochi does not connect to
            Google Tasks APIs or request Google account tokens while disabled.
          </li>
        </ul>

        <h2>3. macOS system permissions</h2>
        <ul>
          <li>
            <strong>Calendars:</strong> used only to render your events in the
            Calendar tab.
          </li>
          <li>
            <strong>Automation:</strong> used only to read now-playing info and
            send play/pause/skip commands to Spotify or Apple Music.
          </li>
          <li>
            <strong>Accessibility:</strong> requested only if you turn on{" "}
            <em>Replace macOS Volume &amp; Brightness Pop-ups</em> to intercept
            hardware media keys.
          </li>
          <li>
            <strong>Keychain:</strong> used to read existing Claude Code usage
            credentials and store optional Emotion Analysis keys locally.
          </li>
        </ul>

        <h2>4. Managing or deleting your data</h2>
        <p>
          Because Mochi stores your data locally, you can remove it at any time
          by quitting Mochi, revoking permissions in{" "}
          <strong>System Settings → Privacy &amp; Security</strong>, removing
          any Emotion Analysis keys in Mochi Settings, and deleting Mochi’s
          local preferences and Application Support folder.
        </p>

        <h2>5. Open source transparency</h2>
        <p>
          You can inspect every network request and permission call in Mochi’s
          source repository on{" "}
          <a href="https://github.com/mochi-notch/mochi">GitHub</a>.
        </p>

        <footer>
          Mochi · <a href="/">Home</a> · <a href="/licenses">Licenses</a> ·{" "}
          <a href="/LICENSE.txt">GPL-3.0-only</a>{" "}
          <a href="#top">Top</a>
        </footer>
      </main>
    </>
  );
}
