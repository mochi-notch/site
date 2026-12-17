export const metadata = {
  title: "Licenses & Third-Party Notices — Mochi",
  description:
    "Open-source license (GPL-3.0-only), upstream credits, and third-party notices for Mochi.",
};

export default function LicensesPage() {
  return (
    <>
      <nav className="docNav" id="top">
        <a className="brand" href="/">
          <img src="/logo.png" width="46" alt="" />
          Mochi
        </a>
        <a href="/privacy">Privacy</a>
        <a href="/">Home</a>
      </nav>
      <main className="docPage">
        <h1>Licenses &amp; Notices</h1>
        <p className="lead">
          Mochi is free, open-source software licensed under the GNU General
          Public License v3.0 (<code>GPL-3.0-only</code>).
        </p>

        <h2>Mochi License (GPL-3.0-only)</h2>
        <p>
          You are free to use, study, share, and modify Mochi under the terms of{" "}
          <a href="/LICENSE.txt">GPL-3.0-only</a>. Full source code is hosted at{" "}
          <a href="https://github.com/mochi-notch/mochi">
            github.com/mochi-notch/mochi
          </a>
          .
        </p>

        <h2>Upstream &amp; Inspiration</h2>
        <ul>
          <li>
            Built on <a href="https://github.com/sk-ruban/notchi">Notchi</a> by{" "}
            <code>sk-ruban</code> (GPL-3.0-only).
          </li>
          <li>
            Notch interaction inspiration from{" "}
            <a href="https://github.com/farouqaldori/claude-island">
              Claude Island
            </a>{" "}
            by <code>farouqaldori</code>.
          </li>
        </ul>

        <h2>Pierre File Icons (Apache-2.0)</h2>
        <p>
          File-type icons in the app are derived from the built-in icon set of{" "}
          <a href="https://www.npmjs.com/package/@pierre/trees">
            @pierre/trees
          </a>
          , licensed under the{" "}
          <a href="/Apache-2.0.txt">Apache License, Version 2.0</a>. Fills were
          normalized for macOS template tinting; no other artwork modifications
          were made.
        </p>

        <h2>Lucide Icons (ISC)</h2>
        <p>
          The Providers settings icon uses the <code>bot</code> icon from{" "}
          <a href="https://lucide.dev">Lucide</a> (<code>lucide-static</code>{" "}
          1.77.0), with stroke color normalized to black for template rendering.
        </p>
        <pre className="licenseBlock">{`ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.`}</pre>

        <h2>Trademarks &amp; Provider Names</h2>
        <p>
          The OpenAI logo is a trademark of OpenAI and is used solely to label
          the ChatGPT/Codex usage meter. Claude Code, Codex, OpenAI, Gemini,
          Antigravity, Spotify, and Apple Music names and marks belong to their
          respective owners. Mochi is not affiliated with or endorsed by any of
          those third parties.
        </p>

        <footer>
          Mochi · <a href="/">Home</a> · <a href="/privacy">Privacy</a> ·{" "}
          <a href="/LICENSE.txt">GPL-3.0-only</a>{" "}
          <a href="#top">Top</a>
        </footer>
      </main>
    </>
  );
}
