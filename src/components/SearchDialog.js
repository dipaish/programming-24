import React, { useEffect, useMemo, useRef, useState } from "react"
import styled from "styled-components"
import { navigate } from "gatsby"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faMagnifyingGlass,
  faHashtag,
  faFileLines,
  faBookOpen,
} from "@fortawesome/free-solid-svg-icons"
import useCourse from "../hooks/useCourse"

// Search over the titles and headings of every page. Opens with the search
// button, Ctrl+K / Cmd+K or "/". Arrow keys move, Enter opens, Esc closes.

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: min(12vh, 6rem) 1rem 1rem;
  background: var(--color-backdrop);
`

const Box = styled.div`
  width: min(100%, 38rem);
  max-height: min(70vh, 34rem);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--color-surface-raised);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
`

const InputRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1rem;
  border-bottom: 1px solid var(--color-border);

  svg {
    color: var(--color-text-muted);
  }
`

const Input = styled.input`
  flex: 1;
  min-width: 0;
  height: 3.5rem;
  border: 0;
  background: transparent;
  color: var(--color-text);
  font: inherit;
  font-size: 1.05rem;

  &:focus {
    outline: none;
  }
  &::placeholder {
    color: var(--color-text-muted);
  }
`

const Esc = styled.kbd`
  padding: 0.15rem 0.45rem;
  border: 1px solid var(--color-border-strong);
  border-radius: 6px;
  color: var(--color-text-muted);
  font-family: inherit;
  font-size: 0.75rem;
  cursor: pointer;
`

const Results = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0.5rem;
  overflow-y: auto;
`

const Result = styled.li`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.6rem 0.75rem;
  border-radius: 10px;
  cursor: pointer;
  color: var(--color-text);

  &[aria-selected="true"] {
    background: var(--color-primary-soft);
    color: var(--color-primary-strong);
  }

  svg {
    flex-shrink: 0;
    width: 1rem;
    color: var(--color-text-muted);
  }
  &[aria-selected="true"] svg {
    color: var(--color-primary-strong);
  }
`

const ResultText = styled.span`
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.3;
`

const ResultTitle = styled.span`
  font-weight: 600;
`

const ResultContext = styled.span`
  font-size: 0.82rem;
  color: var(--color-text-muted);
`

const Empty = styled.p`
  margin: 0 !important;
  padding: 1.5rem 1rem;
  text-align: center;
  color: var(--color-text-muted) !important;
`

const Footer = styled.div`
  padding: 0.55rem 1rem;
  border-top: 1px solid var(--color-border);
  font-size: 0.8rem;
  color: var(--color-text-muted);
`

const useSearchIndex = () => {
  const { infoPages, parts } = useCourse()
  return useMemo(() => {
    const entries = []
    infoPages.forEach((p) =>
      entries.push({
        kind: "page",
        title: p.title,
        path: p.path,
        context: "Course",
      }),
    )
    parts.forEach((part) => {
      entries.push({
        kind: "part",
        title: part.title,
        path: part.path,
        context: `${part.sections.length} sections`,
      })
      part.sections.forEach((s) => {
        const context = `Part ${part.number} · ${part.shortTitle}`
        entries.push({ kind: "page", title: s.title, path: s.path, context })
        s.headings.forEach((h) =>
          entries.push({
            kind: "heading",
            title: h.value,
            path: `${s.path}#${h.id}`,
            context: `${s.title} · Part ${part.number}`,
          }),
        )
      })
    })
    return entries
  }, [infoPages, parts])
}

const search = (entries, query) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return entries.filter((e) => e.kind === "part")
  const scored = []
  entries.forEach((e) => {
    const title = e.title.toLowerCase()
    const all = `${title} ${e.context.toLowerCase()}`
    if (!words.every((w) => all.includes(w))) return
    let score = 0
    if (title.startsWith(words[0])) score += 4
    if (words.every((w) => title.includes(w))) score += 3
    if (e.kind !== "heading") score += 2
    scored.push({ e, score })
  })
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((s) => s.e)
}

const iconFor = { part: faBookOpen, page: faFileLines, heading: faHashtag }

const SearchDialog = ({ open, onClose }) => {
  const entries = useSearchIndex()
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const results = useMemo(() => search(entries, query), [entries, query])

  useEffect(() => {
    if (open) {
      setQuery("")
      setActive(0)
      requestAnimationFrame(() => inputRef.current && inputRef.current.focus())
    }
  }, [open])

  useEffect(() => setActive(0), [query])

  useEffect(() => {
    const el = document.getElementById(`search-result-${active}`)
    el && el.scrollIntoView({ block: "nearest" })
  }, [active])

  if (!open) return null

  const go = (entry) => {
    onClose()
    navigate(entry.path)
  }

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, results.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault()
      go(results[active])
    } else if (e.key === "Escape") {
      e.preventDefault()
      onClose()
    } else if (e.key === "Tab") {
      // The input is the only thing to focus in the dialog
      e.preventDefault()
    }
  }

  return (
    <Overlay
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <Box role="dialog" aria-modal="true" aria-label="Search the course">
        <InputRow>
          <FontAwesomeIcon icon={faMagnifyingGlass} aria-hidden="true" />
          <Input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-autocomplete="list"
            aria-activedescendant={
              results.length ? `search-result-${active}` : undefined
            }
            aria-label="Search pages and headings"
            placeholder="Search pages and headings…"
            autoComplete="off"
            spellCheck="false"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
          />
          <Esc onClick={onClose} aria-hidden="true">
            Esc
          </Esc>
        </InputRow>
        {results.length ? (
          <Results id="search-results" role="listbox" aria-label="Results">
            {results.map((r, i) => (
              <Result
                key={r.path}
                id={`search-result-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseMove={() => setActive(i)}
                onClick={() => go(r)}
              >
                <FontAwesomeIcon icon={iconFor[r.kind]} aria-hidden="true" />
                <ResultText>
                  <ResultTitle>{r.title}</ResultTitle>
                  <ResultContext>{r.context}</ResultContext>
                </ResultText>
              </Result>
            ))}
          </Results>
        ) : (
          <Empty>No pages or headings match “{query}”.</Empty>
        )}
        <span className="visually-hidden" role="status" aria-live="polite">
          {query
            ? `${results.length} ${results.length === 1 ? "result" : "results"}`
            : ""}
        </span>
        <Footer aria-hidden="true">
          ↑ ↓ to move · Enter to open · Esc to close
        </Footer>
      </Box>
    </Overlay>
  )
}

export default SearchDialog
