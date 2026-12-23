"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { mountDemo } from "./demo";
import { mountJourney } from "./journey";

const DemoContext = createContext(null);

export function DemoProvider({ children }) {
  const demo = useRef(null);
  const dialog = useRef(null);
  const [answered, setAnswered] = useState(false);
  return (
    <DemoContext.Provider value={{ demo, dialog, answered, setAnswered }}>
      {children}
      <dialog ref={dialog} aria-labelledby="compatibility">
        <h2 id="compatibility">Mochi for Mac</h2>
        <p>
          Open the signed and Apple-notarized <code>.dmg</code> and drag{" "}
          <code>Mochi.app</code> into your <strong>Applications</strong> folder.
        </p>
        <p>
          Requires an Apple silicon MacBook with a notch running macOS 15
          Sequoia or later. Licensed under GPL-3.0-only.
        </p>
        <div className="actions">
          <a className="dialogDownload" href="/download">
            Download .dmg
          </a>
          <form method="dialog">
            <button>Close</button>
          </form>
        </div>
      </dialog>
    </DemoContext.Provider>
  );
}

export function Compatibility({ children }) {
  const { dialog } = useContext(DemoContext);
  return (
    <button onClick={() => dialog.current?.showModal()}>
      {children || "Requirements & install"}
    </button>
  );
}

export function Preview({ view, children }) {
  const { demo, answered } = useContext(DemoContext);
  return (
    <button data-preview={view} onClick={() => demo.current?.visit(view)}>
      {children || (
        <>
          {answered ? "Replay request" : "Review a request"} <span>↑</span>
        </>
      )}
    </button>
  );
}

// Images rather than CSS backgrounds: the browser keeps each layer at the artwork's
// own size, so a dense display has the memory to move them all without flickering.
function Art({ name, file }) {
  return (
    <img
      className={"layer " + name}
      data-layer={name}
      src={`/world/${file}.webp`}
      alt=""
    />
  );
}

export function Journey({ children }) {
  const root = useRef(null);
  const { demo } = useContext(DemoContext);
  useEffect(() => {
    const journey = mountJourney(root.current, (step) =>
      demo.current?.guide(step),
    );
    return () => journey.destroy();
  }, [demo]);
  return (
    <div className="journey" id="home" ref={root}>
      <div className="rail" aria-hidden="true">
        <div className="world">
          <div className="layer daySky"></div>
          <div className="layer duskSky" data-layer="duskSky"></div>
          <div className="sun" data-layer="sun"></div>
          <Art name="cloudLeft" file="cloud-left" />
          <Art name="cloudRight" file="cloud-right" />
          <Art name="far" file="far" />
          <Art name="bank" file="bank" />
          <Art name="meadow" file="meadow" />
          <div className="layer duskTint" data-layer="duskTint"></div>
          <div className="layer nightTint" data-layer="nightTint"></div>
          <Art name="stars" file="stars" />
          <Art name="lights" file="lights" />
          <div className="moon" data-layer="moon"></div>
          <div className="walker">
            <span className="pet paused"></span>
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}

export function Notch() {
  const root = useRef(null);
  const { demo, setAnswered, dialog } = useContext(DemoContext);
  useEffect(() => {
    const controller = mountDemo(root.current, dialog.current, setAnswered);
    demo.current = controller;
    return () => {
      controller.destroy();
      demo.current = null;
    };
  }, [demo, dialog, setAnswered]);
  return (
    <div className="demo" ref={root}>
      <div className="shell">
        <div className="surface">
          <button
            id="compact"
            aria-controls="preview"
            aria-expanded="false"
            aria-label="Open Mochi preview"
          >
            <span className="wave" aria-hidden="true">
              <i></i>
              <i></i>
              <i></i>
              <i></i>
              <i></i>
            </span>
            <span className="pet working"></span>
          </button>
          <div className="tray" id="preview" hidden>
            <div className="toolbar">
              <div id="tabs"></div>
              <button id="return" data-go="Return" hidden>
                ‹ Back
              </button>
              <button
                id="shut"
                aria-label="Collapse notch"
                title="Collapse notch"
              >
                <span aria-hidden="true"></span>
              </button>
              <div id="tools"></div>
            </div>
            <div id="screen" tabIndex={-1}></div>
          </div>
        </div>
      </div>
      <div className="guide">
        <span>Interactive demo</span>
        <button id="resume" hidden>
          Resume tour
        </button>
        <button id="hint">Open notch</button>
      </div>
      <div className="invite">
        <img src="/logo.png" alt="" width="96" />
        <button id="reopen">Try the notch ↑</button>
      </div>
      <div id="result" role="status"></div>
    </div>
  );
}
