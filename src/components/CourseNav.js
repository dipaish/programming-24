import React, { useEffect, useState } from "react"
import styled from "styled-components"
import { Link } from "gatsby"
import { useLocation } from "@gatsbyjs/reach-router"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faHouse,
  faListCheck,
  faTriangleExclamation,
  faChartLine,
  faChevronDown,
  faCheck,
  faCircleInfo,
} from "@fortawesome/free-solid-svg-icons"
import useCourse from "../hooks/useCourse"
import { useProgress, normalizePath } from "../util/progress"
import withSimpleErrorBoundary from "../util/withSimpleErrorBoundary"

// The course menu: the information pages, then every part with its sections.
// The part you are in is opened, read sections get a tick, and each part
// shows how much of it you have read.

const iconForPage = (path) => {
  if (path === "/") return faHouse
  if (path.includes("practice")) return faListCheck
  if (path.includes("error")) return faTriangleExclamation
  return faCircleInfo
}

const Group = styled.div`
  margin-bottom: 1.25rem;
`

const GroupLabel = styled.h2`
  margin: 0.5rem 0.75rem 0.5rem;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-text-muted);
`

const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`

const NavLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.7rem;
  min-height: 2.6rem;
  padding: 0.4rem 0.75rem;
  border-radius: 10px;
  color: var(--color-text);
  font-size: 0.95rem;
  line-height: 1.3;
  text-decoration: none;

  svg {
    width: 1rem;
    color: var(--color-text-muted);
  }

  &:hover {
    text-decoration: none;
    color: var(--color-text);
    background: var(--color-surface-muted);
  }

  &[aria-current="page"] {
    background: var(--color-primary-soft);
    color: var(--color-primary-strong);
    font-weight: 600;
  }
  &[aria-current="page"] svg {
    color: var(--color-primary-strong);
  }
`

const PartItem = styled.li`
  margin-bottom: 0.15rem;
`

const PartRow = styled.div`
  display: flex;
  align-items: stretch;
  border-radius: 12px;
  background: ${(p) =>
    p.active ? "var(--color-surface-muted)" : "transparent"};
`

const PartLink = styled(Link)`
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0.25rem 0.5rem 0.6rem;
  border-radius: 12px 0 0 12px;
  color: var(--color-text);
  text-decoration: none;

  &:hover {
    text-decoration: none;
    color: var(--color-text);
    background: var(--color-surface-muted);
  }

  &[aria-current="page"] {
    color: var(--color-primary-strong);
  }
`

const PartText = styled.span`
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.25;
`

const PartKicker = styled.span`
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-text-muted);
`

const PartName = styled.span`
  font-size: 0.95rem;
  font-weight: 700;
`

const Toggle = styled.button`
  flex-shrink: 0;
  width: 2.75rem;
  border: 0;
  border-radius: 0 12px 12px 0;
  background: transparent;
  color: var(--color-text-muted);
  cursor: pointer;

  svg {
    transition: transform 0.2s ease;
    transform: rotate(${(p) => (p.open ? "0deg" : "-90deg")});
  }

  &:hover {
    color: var(--color-text);
    background: var(--color-surface-muted);
  }
`

const Sections = styled.ol`
  list-style: none;
  margin: 0.25rem 0 0.5rem 1.55rem;
  padding: 0 0 0 0.75rem;
  border-left: 2px solid var(--color-border);
`

const SectionLink = styled(Link)`
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 0.55rem;
  padding: 0.4rem 0.6rem 0.4rem 0.75rem;
  border-left: 2px solid transparent;
  margin-left: calc(-0.75rem - 2px);
  border-radius: 0 8px 8px 0;
  color: var(--color-text-muted);
  font-size: 0.9rem;
  line-height: 1.35;
  text-decoration: none;

  &:hover {
    text-decoration: none;
    color: var(--color-text);
    background: var(--color-surface-muted);
  }

  &[aria-current="page"] {
    border-left-color: var(--color-primary);
    background: var(--color-primary-soft);
    color: var(--color-primary-strong);
    font-weight: 600;
  }
`

const SectionNumber = styled.span`
  flex-shrink: 0;
  min-width: 1.1rem;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
`

const SectionTitle = styled.span`
  flex: 1;
`

const Tick = styled(FontAwesomeIcon)`
  flex-shrink: 0;
  margin-top: 0.2rem;
  font-size: 0.8rem;
  color: var(--color-success);
`

// A ring that fills as the sections of a part are read
const RingSvg = styled.svg`
  flex-shrink: 0;
  width: 2.25rem;
  height: 2.25rem;

  .track {
    stroke: var(--color-border);
  }
  .fill {
    stroke: ${(p) =>
      p.complete ? "var(--color-success)" : "var(--color-primary)"};
    transition: stroke-dashoffset 0.4s ease;
  }
  text {
    fill: ${(p) => (p.complete ? "var(--color-success)" : "var(--color-text)")};
    font-size: 13px;
    font-weight: 700;
    font-family: var(--font-family-heading);
  }
`

export const ProgressRing = ({ number, share }) => {
  const r = 15
  const length = 2 * Math.PI * r
  return (
    <RingSvg viewBox="0 0 36 36" aria-hidden="true" complete={share >= 1}>
      <circle
        className="track"
        cx="18"
        cy="18"
        r={r}
        fill="none"
        strokeWidth="3"
      />
      <circle
        className="fill"
        cx="18"
        cy="18"
        r={r}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={length}
        strokeDashoffset={length * (1 - Math.min(share, 1))}
        transform="rotate(-90 18 18)"
      />
      <text x="18" y="22.5" textAnchor="middle">
        {number}
      </text>
    </RingSvg>
  )
}

const Part = ({ part, current, progress }) => {
  const inPart = current === part.path || current.startsWith(`${part.path}/`)
  const [open, setOpen] = useState(inPart)
  useEffect(() => {
    if (inPart) setOpen(true)
  }, [inPart])

  const read = part.sections.filter((s) =>
    progress.visited.has(normalizePath(s.path)),
  ).length
  const share = part.sections.length ? read / part.sections.length : 0
  const listId = `nav-part-${part.number}`

  return (
    <PartItem>
      <PartRow active={inPart}>
        <PartLink
          to={part.path}
          aria-current={current === part.path ? "page" : undefined}
        >
          <ProgressRing number={part.number} share={share} />
          <PartText>
            <PartKicker>
              Part {part.number}
              {progress.ready && part.sections.length > 0 && (
                <>
                  {" · "}
                  {read}/{part.sections.length} read
                </>
              )}
            </PartKicker>
            <PartName>{part.shortTitle}</PartName>
          </PartText>
        </PartLink>
        <Toggle
          type="button"
          open={open}
          aria-expanded={open}
          aria-controls={listId}
          aria-label={`${open ? "Hide" : "Show"} the sections of Part ${
            part.number
          }`}
          onClick={() => setOpen(!open)}
        >
          <FontAwesomeIcon icon={faChevronDown} aria-hidden="true" />
        </Toggle>
      </PartRow>
      <Sections id={listId} hidden={!open}>
        {part.sections.map((s) => {
          const visited = progress.visited.has(normalizePath(s.path))
          return (
            <li key={s.path}>
              <SectionLink
                to={s.path}
                aria-current={
                  current === normalizePath(s.path) ? "page" : undefined
                }
              >
                <SectionNumber>{s.number}.</SectionNumber>
                <SectionTitle>{s.title}</SectionTitle>
                {visited && (
                  <>
                    <Tick icon={faCheck} aria-hidden="true" />
                    <span className="visually-hidden">(read)</span>
                  </>
                )}
              </SectionLink>
            </li>
          )
        })}
      </Sections>
    </PartItem>
  )
}

const CourseNav = () => {
  const { infoPages, parts } = useCourse()
  const progress = useProgress()
  const location = useLocation()
  const prefix =
    (typeof __PATH_PREFIX__ !== "undefined" && __PATH_PREFIX__) || ""
  let current = normalizePath(location.pathname)
  if (prefix && current.startsWith(prefix)) {
    current = normalizePath(current.slice(prefix.length))
  }

  const links = [
    ...infoPages.map((p) => ({ path: p.path, title: p.title })),
    { path: "/my-progress", title: "My progress", icon: faChartLine },
  ]

  return (
    <>
      <Group>
        <GroupLabel id="nav-course-label">Course</GroupLabel>
        <List aria-labelledby="nav-course-label">
          {links.map((p) => (
            <li key={p.path}>
              <NavLink
                to={p.path}
                aria-current={
                  current === normalizePath(p.path) ? "page" : undefined
                }
              >
                <FontAwesomeIcon
                  icon={p.icon || iconForPage(p.path)}
                  aria-hidden="true"
                />
                {p.title}
              </NavLink>
            </li>
          ))}
        </List>
      </Group>
      <Group>
        <GroupLabel id="nav-parts-label">Parts</GroupLabel>
        <List aria-labelledby="nav-parts-label">
          {parts.map((part) => (
            <Part
              key={part.path}
              part={part}
              current={current}
              progress={progress}
            />
          ))}
        </List>
      </Group>
    </>
  )
}

export default withSimpleErrorBoundary(CourseNav)
