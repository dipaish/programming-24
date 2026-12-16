import React, { useEffect, useState } from "react"
import styled from "styled-components"
import { Link } from "gatsby"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faArrowLeft,
  faArrowRight,
  faClock,
  faListUl,
  faChevronDown,
} from "@fortawesome/free-solid-svg-icons"
import withSimpleErrorBoundary from "../util/withSimpleErrorBoundary"

// Pieces of a lesson page: its header, the "On this page" outline and the
// previous/next links at the end.

/* ---------- Header ---------- */

const HeaderWrapper = styled.header`
  margin-bottom: 2rem;

  h1 {
    margin-bottom: 0.75rem;
  }
`

const Kicker = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  color: var(--color-primary) !important;
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`

const Meta = styled.p`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 1.25rem;
  margin: 0 !important;
  color: var(--color-text-muted) !important;
  font-size: 0.92rem !important;

  span {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
  }
`

const StepBar = styled.span`
  display: inline-flex !important;
  gap: 3px;

  i {
    width: 1.1rem;
    height: 0.35rem;
    border-radius: 999px;
    background: var(--color-border);
  }
  i.done {
    background: var(--color-primary);
  }
`

export const LessonHeader = withSimpleErrorBoundary(
  ({ part, section, title }) => (
    <HeaderWrapper>
      {part && (
        <Kicker to={part.path}>
          Part {part.number} · {part.shortTitle}
        </Kicker>
      )}
      <h1>{title}</h1>
      {part && section && (
        <Meta>
          <span>
            <StepBar aria-hidden="true">
              {part.sections.map((s) => (
                <i
                  key={s.path}
                  className={s.number <= section.number ? "done" : ""}
                />
              ))}
            </StepBar>
            Section {section.number} of {part.sections.length}
          </span>
          {section.timeToRead > 0 && (
            <span>
              <FontAwesomeIcon icon={faClock} aria-hidden="true" />
              {section.timeToRead} min read
            </span>
          )}
        </Meta>
      )}
    </HeaderWrapper>
  ),
)

/* ---------- On this page ---------- */

const TocNav = styled.nav`
  font-size: 0.9rem;

  h2 {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0 0 0.75rem;
    font-size: 0.75rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-text-muted);
  }

  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    border-left: 2px solid var(--color-border);
  }

  a {
    display: block;
    margin-left: -2px;
    padding: 0.3rem 0 0.3rem 0.9rem;
    border-left: 2px solid transparent;
    color: var(--color-text-muted);
    line-height: 1.35;
    text-decoration: none;
  }

  a:hover {
    color: var(--color-text);
  }

  a[aria-current="true"] {
    border-left-color: var(--color-primary);
    color: var(--color-primary-strong);
    font-weight: 600;
  }
`

const TocDetails = styled.details`
  margin: 0 0 2rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-surface);

  summary {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    min-height: 3rem;
    padding: 0 1rem;
    font-weight: 600;
    cursor: pointer;
    list-style: none;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary .chevron {
    margin-left: auto;
    transition: transform 0.2s;
  }
  &[open] summary .chevron {
    transform: rotate(180deg);
  }

  ${TocNav} {
    padding: 0 1rem 1rem;
  }
  ${TocNav} h2 {
    display: none;
  }
`

// The heading that is currently at the top of the screen
const useActiveHeading = (ids) => {
  const [active, setActive] = useState(null)
  useEffect(() => {
    if (!ids.length || typeof IntersectionObserver === "undefined") {
      return undefined
    }
    const visible = new Map()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting))
        // The first heading on screen, or else the last one passed
        const onScreen = ids.find((id) => visible.get(id))
        if (onScreen) {
          setActive(onScreen)
          return
        }
        const passed = ids.filter((id) => {
          const el = document.getElementById(id)
          return el && el.getBoundingClientRect().top < 0
        })
        if (passed.length) setActive(passed[passed.length - 1])
      },
      { rootMargin: "-64px 0px -55% 0px" },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      el && observer.observe(el)
    })
    return () => observer.disconnect()
  }, [ids])
  return active
}

const TocList = ({ headings, active }) => (
  <ol>
    {headings.map((h) => (
      <li key={h.id}>
        <a
          href={`#${h.id}`}
          aria-current={active === h.id ? "true" : undefined}
        >
          {h.value}
        </a>
      </li>
    ))}
  </ol>
)

export const TableOfContents = withSimpleErrorBoundary(
  ({ headings, variant }) => {
    const ids = React.useMemo(() => headings.map((h) => h.id), [headings])
    const active = useActiveHeading(variant === "side" ? ids : [])
    if (headings.length < 2) return null
    if (variant === "side") {
      return (
        <TocNav aria-labelledby="toc-side-label">
          <h2 id="toc-side-label">
            <FontAwesomeIcon icon={faListUl} aria-hidden="true" />
            On this page
          </h2>
          <TocList headings={headings} active={active} />
        </TocNav>
      )
    }
    return (
      <TocDetails className="toc-inline">
        <summary>
          <FontAwesomeIcon icon={faListUl} aria-hidden="true" />
          On this page
          <FontAwesomeIcon
            className="chevron"
            icon={faChevronDown}
            aria-hidden="true"
          />
        </summary>
        <TocNav aria-label="On this page">
          <h2>On this page</h2>
          <TocList headings={headings} active={null} />
        </TocNav>
      </TocDetails>
    )
  },
)

/* ---------- Previous and next ---------- */

const PagerNav = styled.nav`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-top: 3.5rem;
  padding-top: 2rem;
  border-top: 1px solid var(--color-border);

  @media only screen and (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`

const PagerLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-surface);
  color: var(--color-text);
  text-decoration: none;
  transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;

  &.next {
    grid-column: 2;
    justify-content: space-between;
    text-align: right;
  }
  @media only screen and (max-width: 600px) {
    &.next {
      grid-column: 1;
    }
  }

  &:hover {
    text-decoration: none;
    color: var(--color-text);
    border-color: var(--color-primary);
    box-shadow: var(--shadow);
    transform: translateY(-1px);
  }

  svg {
    flex-shrink: 0;
    color: var(--color-primary);
  }
`

const PagerText = styled.span`
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
  line-height: 1.35;
`

const PagerLabel = styled.span`
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--color-text-muted);
`

const PagerTitle = styled.span`
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--color-primary-strong);
`

const labelFor = (target, current, direction) => {
  if (target.part.number !== current.part.number) {
    return direction === "next"
      ? `Next: Part ${target.part.number}`
      : `Back to Part ${target.part.number}`
  }
  return direction === "next" ? "Next section" : "Previous section"
}

export const Pager = withSimpleErrorBoundary(({ sequence, path }) => {
  const index = sequence.findIndex((s) => s.path === path)
  if (index === -1) return null
  const current = sequence[index]
  const prev = sequence[index - 1]
  const next = sequence[index + 1]
  if (!prev && !next) return null
  return (
    <PagerNav aria-label="Previous and next sections">
      {prev && (
        <PagerLink to={prev.path} rel="prev">
          <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
          <PagerText>
            <PagerLabel>{labelFor(prev, current, "prev")}</PagerLabel>
            <PagerTitle>{prev.title}</PagerTitle>
          </PagerText>
        </PagerLink>
      )}
      {next && (
        <PagerLink to={next.path} rel="next" className="next">
          <PagerText>
            <PagerLabel>{labelFor(next, current, "next")}</PagerLabel>
            <PagerTitle>
              {next.part.number !== current.part.number
                ? next.part.shortTitle
                : next.title}
            </PagerTitle>
          </PagerText>
          <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
        </PagerLink>
      )}
    </PagerNav>
  )
})
