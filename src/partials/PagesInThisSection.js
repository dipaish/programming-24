import React, { useContext } from "react"
import { Link } from "gatsby"
import styled from "styled-components"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faCheck,
  faClock,
  faListCheck,
} from "@fortawesome/free-solid-svg-icons"
import PagesContext from "../contexes/PagesContext"
import useCourse from "../hooks/useCourse"
import { useProgress, normalizePath } from "../util/progress"
import withSimpleErrorBoundary from "../util/withSimpleErrorBoundary"

// <pages-in-this-section>: the sections of the current part as cards, with
// their reading time and a tick for the ones already read.

const List = styled.ol`
  display: grid;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
`

const Card = styled(Link)`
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

  &:hover {
    text-decoration: none;
    color: var(--color-text);
    border-color: var(--color-primary);
    box-shadow: var(--shadow);
    transform: translateY(-1px);
  }

  &[aria-current="page"] {
    border-color: var(--color-primary);
    background: var(--color-primary-soft);
  }
`

const Badge = styled.span`
  flex-shrink: 0;
  display: inline-grid;
  place-items: center;
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 999px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  background: ${(p) =>
    p.done ? "var(--color-success-soft)" : "var(--color-surface-muted)"};
  color: ${(p) =>
    p.done ? "var(--color-success-strong)" : "var(--color-text-muted)"};
  border: 2px solid ${(p) => (p.done ? "var(--color-success)" : "transparent")};
`

const Text = styled.span`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
  flex: 1;
`

const Title = styled.span`
  font-size: 1.05rem;
  font-weight: 700;
  line-height: 1.3;
`

const Meta = styled.span`
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
  font-size: 0.85rem;
  color: var(--color-text-muted);

  span {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }
`

const PagesInThisSection = () => {
  const pages = useContext(PagesContext)
  const { parts } = useCourse()
  const progress = useProgress()
  const currentPath = pages?.current?.frontmatter?.path || ""
  const part = parts.find(
    (p) => currentPath === p.path || currentPath.startsWith(`${p.path}/`),
  )
  if (!part) return null

  return (
    <nav aria-label={`Sections of Part ${part.number}`}>
      <List>
        {part.sections.map((s) => {
          const read = progress.visited.has(normalizePath(s.path))
          const isPractice = s.path === part.practicePath
          const solved = progress.solved[part.number] || 0
          return (
            <li key={s.path}>
              <Card
                to={s.path}
                aria-current={s.path === currentPath ? "page" : undefined}
              >
                <Badge done={read} aria-hidden="true">
                  {read ? <FontAwesomeIcon icon={faCheck} /> : s.number}
                </Badge>
                <Text>
                  <Title>
                    <span className="visually-hidden">{s.number}. </span>
                    {s.title}
                    {read && <span className="visually-hidden"> (read)</span>}
                  </Title>
                  <Meta>
                    {isPractice && part.taskCount > 0 ? (
                      <span>
                        <FontAwesomeIcon
                          icon={faListCheck}
                          aria-hidden="true"
                        />
                        {progress.ready
                          ? `${solved} of ${part.taskCount} tasks solved`
                          : `${part.taskCount} tasks`}
                      </span>
                    ) : (
                      s.timeToRead > 0 && (
                        <span>
                          <FontAwesomeIcon icon={faClock} aria-hidden="true" />
                          {s.timeToRead} min read
                        </span>
                      )
                    )}
                  </Meta>
                </Text>
              </Card>
            </li>
          )
        })}
      </List>
    </nav>
  )
}

export default withSimpleErrorBoundary(PagesInThisSection)
