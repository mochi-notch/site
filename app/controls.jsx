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
        <p>Mochi is in private beta. There’s no public download yet.</p>
        <p>
          The current build requires an Apple silicon MacBook with a notch and
          macOS 15 or later. It hasn’t been notarized by Apple.
        </p>
        <form method="dialog">
          <button>Got it</button>
        </form>
      </dialog>
    </DemoContext.Provider>
  );
}

export function Compatibility({ children, mobile = false }) {
  const { dialog } = useContext(DemoContext);
  return (
    <button
      className={mobile ? "mobileBeta beta" : "beta"}
      onClick={() => dialog.current.showModal()}
    >
      {children}Check compatibility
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
      onClick={() => demo.current?.visit(view)}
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
      </div>
      <div className="invite">
        <img src="/logo.png" alt="" width="96" />
        <button id="reopen">Try the notch ↑</button>
      </div>
      <div id="result" role="status"></div>
    </div>
  );
}
