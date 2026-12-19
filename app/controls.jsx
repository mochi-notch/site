"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { mountDemo } from "./demo";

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
  const review = view === "Review";
  return (
    <button
      id={review ? "try" : undefined}
      data-preview={view}
      onClick={() => demo.current?.visit(view, !review)}
    >
      {review ? (
        <>
          {answered ? "Replay request" : "Review a request"} <span>↑</span>
        </>
      ) : (
        children
      )}
    </button>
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
        <button id="hint">Open notch</button>
        <a id="back" href="#features" hidden>
          Back to features ↓
        </a>
      </div>
      <div className="invite">
        <img src="/logo.png" alt="" width="96" />
        <button id="reopen">Try the notch ↑</button>
      </div>
      <div id="result" role="status"></div>
    </div>
  );
}
