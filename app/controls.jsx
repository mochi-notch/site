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

// The scenery is drawn onto canvases by journey.js. A canvas moves as one finished
// picture, while a browser short on graphics memory drops pieces of large images.
function Art({ name, file }) {
  return (
    <canvas
      className={"layer " + name}
      data-layer={name}
      data-art={`/world/${file}.webp`}
      width="1672"
      height="941"
    />
  );
}
function Sky({ name, stops }) {
  return (
    <canvas
      className={"layer sky " + name}
      data-layer={name}
      data-sky={stops}
      width="4"
      height="512"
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
          <Sky name="daySky" stops="#99d1ff 0, #c4e4fb 38, #fff6df 60" />
          <Sky
            name="duskSky"
            stops="#7d86d6 0, #d79bc4 30, #ffb08c 48, #ffe0a3 62"
          />
          <canvas className="sun" data-layer="sun" width="658" height="658" />
          <Art name="cloudLeft" file="cloud-left" />
          <Art name="cloudRight" file="cloud-right" />
          <Art name="far" file="far" />
          <Art name="bank" file="bank" />
          <Art name="meadow" file="meadow" />
          <div className="layer duskTint" data-layer="duskTint"></div>
          <Sky name="nightTint" stops="#26337c 0, #3b4a98 70, #2c3a86 100" />
          <Art name="stars" file="stars" />
          <Art name="lights" file="lights" />
          <canvas className="moon" data-layer="moon" width="464" height="464" />
          <img className="layer poster" src="/alpine.webp" alt="" />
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
