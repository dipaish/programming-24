import React, { useCallback, useEffect, useRef, useState } from "react"
import styled from "styled-components"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faTerminal,
  faTimes,
  faPlay,
  faSpinner,
  faEraser,
  faUndo,
} from "@fortawesome/free-solid-svg-icons"
import CodeEditor from "../partials/PracticeTasks/CodeEditor"
import { getRunner } from "../partials/PracticeTasks/pythonRunner"
import { codeActions } from "./CodeTools"
import withSimpleErrorBoundary from "../util/withSimpleErrorBoundary"

// A Python panel that can be opened on any page of the material, so that
// students can try out code while they read. Every Python example in the
// material also gets a "Try it" button that loads the example into the panel.

const STORAGE_KEY = "python-playground"
const STARTER = `# Try out Python here while you read.
name = input("What is your name? ")
print(f"Hello, {name}!")
`
const PANEL_WIDTH = "30rem"

const Toggle = styled.button`
  position: fixed;
  right: clamp(0.75rem, 2vw, 1.5rem);
  bottom: clamp(0.75rem, 2vw, 1.5rem);
  z-index: 1250;
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  min-height: 3rem;
  padding: 0 1.2rem;
  border: 0;
  border-radius: 999px;
  background: var(--color-solid-strong);
  color: var(--color-on-solid);
  font: inherit;
  font-weight: 700;
  box-shadow: 0 6px 18px rgba(17, 24, 39, 0.25);
  cursor: pointer;

  &:hover {
    background: var(--color-solid);
  }
`

const Panel = styled.aside`
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 1300;
  width: min(100vw, ${PANEL_WIDTH});
  display: flex;
  flex-direction: column;
  background: var(--color-surface);
  border-left: 1px solid var(--color-border);
  box-shadow: -8px 0 24px rgba(17, 24, 39, 0.12);
  transform: translateX(${(p) => (p.open ? "0" : "105%")});
  visibility: ${(p) => (p.open ? "visible" : "hidden")};
  transition: transform 0.25s ease,
    visibility 0s linear ${(p) => (p.open ? "0s" : "0.25s")};
`

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  height: var(--header-height);
  padding: 0 1rem 0 1.25rem;
  border-bottom: 1px solid var(--color-border);
  flex-shrink: 0;

  h2 {
    flex: 1;
    margin: 0;
    font-size: 1.05rem;
  }
`

const IconButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 999px;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 1.05rem;
  cursor: pointer;

  &:hover {
    background: var(--color-surface-muted);
  }
`

const Body = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem 1.25rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`

const Label = styled.label`
  display: block;
  margin-top: 0.6rem;
  font-weight: 700;
  font-size: 0.9rem;
`

const Help = styled.p`
  margin: 0;
  font-size: 0.8rem !important;
  color: var(--color-text-muted) !important;
`

const InputBox = styled.textarea`
  width: 100%;
  min-height: 3rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  font-family: var(--font-family-monospace);
  font-size: 0.85rem;
  resize: vertical;
  background: var(--color-surface);
  color: var(--color-text);
`

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0.75rem 0 0.25rem;
`

const Btn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.5rem;
  padding: 0 0.9rem;
  border-radius: 999px;
  border: 1px solid
    ${(p) => (p.primary ? "var(--color-solid)" : "var(--color-border-strong)")};
  background: ${(p) =>
    p.primary ? "var(--color-solid)" : "var(--color-surface)"};
  color: ${(p) => (p.primary ? "var(--color-on-solid)" : "var(--color-text)")};
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${(p) =>
      p.primary ? "var(--color-solid-hover)" : "var(--color-surface-muted)"};
  }

  &:disabled {
    opacity: 0.6;
    cursor: progress;
  }
`

const Output = styled.pre`
  flex: 1;
  margin: 0;
  min-height: 8rem;
  padding: 0.85rem 1rem;
  overflow: auto;
  border-radius: var(--radius);
  background: #111827;
  color: #e5e7eb;
  font-family: var(--font-family-monospace);
  font-size: 0.85rem;
  white-space: pre-wrap;
  word-break: break-word;

  .error {
    color: #fca5a5;
  }
  .muted {
    color: #94a3b8;
  }
`

const load = () => {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY)) || {}
  } catch (e) {
    return {}
  }
}

// Turns an example written as an interactive session (">>> ...") into a program
const exampleToCode = (text) => {
  const lines = text.replace(/\n+$/, "").split("\n")
  if (lines.some((l) => l.startsWith(">>>"))) {
    const code =
      lines
        .filter((l) => l.startsWith(">>>") || l.startsWith("..."))
        .map((l) => l.replace(/^(>>>|\.\.\.) ?/, ""))
        .join("\n") + "\n"
    return { code, echo: true }
  }
  return { code: lines.join("\n") + "\n", echo: false }
}

const Check = styled.label`
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  margin-top: 0.6rem;
  font-size: 0.85rem;
  cursor: pointer;

  input {
    width: 1.1rem;
    height: 1.1rem;
    margin-top: 0.15rem;
    accent-color: var(--color-primary);
  }
`

const PythonPlayground = () => {
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState(STARTER)
  const [stdin, setStdin] = useState("")
  const [echo, setEcho] = useState(false)
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const loaded = useRef(false)
  const editorId = "python-playground-code"

  useEffect(() => {
    const saved = load()
    if (typeof saved.code === "string") setCode(saved.code)
    if (typeof saved.stdin === "string") setStdin(saved.stdin)
    setEcho(!!saved.echo)
    loaded.current = true
  }, [])

  useEffect(() => {
    if (!loaded.current) return undefined
    const t = setTimeout(() => {
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ code, stdin, echo }),
        )
      } catch (e) {
        // storage unavailable
      }
    }, 300)
    return () => clearTimeout(t)
  }, [code, stdin, echo])

  // Keep the material readable next to the panel on wide screens
  useEffect(() => {
    document.body.classList.toggle("playground-open", open)
    return () => document.body.classList.remove("playground-open")
  }, [open])

  const openWith = useCallback((example) => {
    if (example) {
      setCode(example.code)
      setEcho(example.echo)
      setResult(null)
    }
    setOpen(true)
    const runner = getRunner()
    runner && runner.start().catch(() => {})
    requestAnimationFrame(() => {
      const el = document.getElementById(editorId)
      el && el.focus()
    })
  }, [])

  // Add a "Try it" button to every Python example on the page
  useEffect(() => {
    const blocks = document.querySelectorAll(
      '.content-area .gatsby-highlight[data-language="python"]',
    )
    const added = []
    blocks.forEach((block) => {
      if (block.querySelector(".try-in-playground")) return
      const button = document.createElement("button")
      button.type = "button"
      button.className = "try-in-playground"
      button.textContent = "▶ Try it"
      button.setAttribute("aria-label", "Try this example in the Python panel")
      button.addEventListener("click", () => {
        const pre = block.querySelector("pre")
        openWith(exampleToCode(pre ? pre.innerText : ""))
      })
      codeActions(block).prepend(button)
      added.push(button)
    })
    return () => added.forEach((b) => b.remove())
  }, [openWith])

  const run = async () => {
    const runner = getRunner()
    if (!runner || busy) return
    setBusy(true)
    setResult({ pending: true })
    try {
      const inputs = stdin === "" ? [] : stdin.split("\n")
      setResult(await runner.run({ code, inputs, echo }))
    } catch (e) {
      setResult({ loadError: String(e.message || e) })
    } finally {
      setBusy(false)
    }
  }

  const close = () => {
    setOpen(false)
    requestAnimationFrame(() => {
      const t = document.getElementById("python-playground-toggle")
      t && t.focus()
    })
  }

  return (
    <>
      {!open && (
        <Toggle
          id="python-playground-toggle"
          type="button"
          onClick={() => openWith()}
          aria-expanded="false"
          aria-controls="python-playground"
        >
          <FontAwesomeIcon icon={faTerminal} aria-hidden="true" />
          Python
        </Toggle>
      )}
      <Panel
        id="python-playground"
        open={open}
        aria-labelledby="python-playground-title"
      >
        <Header>
          <FontAwesomeIcon icon={faTerminal} aria-hidden="true" />
          <h2 id="python-playground-title">Python playground</h2>
          <IconButton
            type="button"
            onClick={close}
            aria-label="Close the Python playground"
          >
            <FontAwesomeIcon icon={faTimes} />
          </IconButton>
        </Header>
        <Body>
          <Label htmlFor={editorId}>Code</Label>
          <CodeEditor
            id={editorId}
            value={code}
            onChange={setCode}
            onRun={run}
            label="Python playground code"
            describedBy="python-playground-help"
          />
          <Help id="python-playground-help">
            Ctrl/⌘ + Enter runs the code. Esc then Tab leaves the editor.
          </Help>
          <Check>
            <input
              type="checkbox"
              checked={echo}
              onChange={(e) => setEcho(e.target.checked)}
            />
            <span>
              Console mode: show the value of each expression, like the{" "}
              <code className="language-text">&gt;&gt;&gt;</code> Python console
              does
            </span>
          </Check>
          <Label htmlFor="python-playground-stdin">Input</Label>
          <InputBox
            id="python-playground-stdin"
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            spellCheck={false}
            aria-describedby="python-playground-stdin-help"
          />
          <Help id="python-playground-stdin-help">
            One line for each time the program calls{" "}
            <code className="language-text">input()</code>.
          </Help>
          <Toolbar>
            <Btn type="button" primary onClick={run} disabled={busy}>
              <FontAwesomeIcon
                icon={busy ? faSpinner : faPlay}
                spin={busy}
                aria-hidden="true"
              />
              Run
            </Btn>
            <Btn type="button" onClick={() => setResult(null)}>
              <FontAwesomeIcon icon={faEraser} aria-hidden="true" />
              Clear output
            </Btn>
            <Btn
              type="button"
              onClick={() => {
                if (
                  code === STARTER ||
                  window.confirm("Replace your code with the example code?")
                ) {
                  setCode(STARTER)
                  setEcho(false)
                  setResult(null)
                }
              }}
            >
              <FontAwesomeIcon icon={faUndo} aria-hidden="true" />
              Reset
            </Btn>
          </Toolbar>
          <Label as="h3" style={{ margin: "0.5rem 0 0" }}>
            Output
          </Label>
          <Output aria-live="polite">
            {!result && (
              <span className="muted">Press Run to see the output here.</span>
            )}
            {result && result.pending && (
              <span className="muted">
                Running… (the first run loads Python, which can take a few
                seconds)
              </span>
            )}
            {result && result.loadError && (
              <span className="error">
                Python could not be loaded: {result.loadError}. Check your
                internet connection and try again.
              </span>
            )}
            {result && result.timeout && (
              <span className="error">
                The program took too long and was stopped. Is there an infinite
                loop?
              </span>
            )}
            {result && result.transcript}
            {result && result.error && (
              <span className="error">
                {result.transcript ? "\n" : ""}
                {result.error}
              </span>
            )}
            {result &&
              !result.pending &&
              !result.loadError &&
              !result.timeout &&
              !result.transcript &&
              !result.error && (
                <span className="muted">
                  (The program ran but printed nothing.)
                </span>
              )}
          </Output>
        </Body>
      </Panel>
    </>
  )
}

export default withSimpleErrorBoundary(PythonPlayground)
