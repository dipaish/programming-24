import React from "react"
import styled from "styled-components"
import { Link } from "gatsby"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faClock,
  faListCheck,
  faLayerGroup,
} from "@fortawesome/free-solid-svg-icons"
import useCourse from "../hooks/useCourse"
import { useProgress, normalizePath } from "../util/progress"
import { ProgressRing } from "./CourseNav"
import withSimpleErrorBoundary from "../util/withSimpleErrorBoundary"

// The home page's map of the course: one card per part.

const Section = styled.section`
  width: min(100% - 2.5rem, 68rem);
  margin: 0 auto 3rem;
  scroll-margin-top: calc(var(--header-height) + 1rem);
`

const Heading = styled.h2`
  margin: 0 0 0.35rem;
`

const Intro = styled.p`
  margin: 0 0 1.5rem !important;
  color: var(--color-text-muted) !important;
`

const Grid = styled.ol`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
`

const Card = styled(Link)`
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 1.25rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  text-decoration: none;
  transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;

  &:hover {
    text-decoration: none;
    color: var(--color-text);
    border-color: var(--color-primary);
    box-shadow: var(--shadow);
    transform: translateY(-2px);
  }

  svg[viewBox="0 0 36 36"] {
    width: 3rem;
    height: 3rem;
  }
`

const Top = styled.span`
  display: flex;
  align-items: center;
  gap: 0.85rem;
  margin-bottom: 0.75rem;
`

const TitleText = styled.span`
  display: flex;
  flex-direction: column;
  line-height: 1.25;
`

const Kicker = styled.span`
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--color-text-muted);
`

const Title = styled.span`
  font-size: 1.15rem;
  font-weight: 800;
`

const Description = styled.span`
  flex: 1;
  margin-bottom: 1rem;
  color: var(--color-text-muted);
  font-size: 0.93rem;
  line-height: 1.55;
`

const Meta = styled.span`
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 1rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: 0.85rem;

  span {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }
`

const Status = styled.span`
  font-weight: 700;
  color: ${(p) =>
    p.done ? "var(--color-success)" : "var(--color-primary)"} !important;
`

const CourseMap = () => {
  const { parts } = useCourse()
  const progress = useProgress()

  return (
    <Section id="course-map" aria-labelledby="course-map-title">
      <Heading id="course-map-title">Course map</Heading>
      <Intro>
        The parts build on each other, so go through them in order. Your
        progress is saved in this browser.
      </Intro>
      <Grid>
        {parts.map((part) => {
          const read = part.sections.filter((s) =>
            progress.visited.has(normalizePath(s.path)),
          ).length
          const total = part.sections.length
          const share = total ? read / total : 0
          const solved = progress.solved[part.number] || 0
          let status = null
          if (progress.ready && read > 0) {
            status = read === total ? "Read" : `${read}/${total} read`
          }
          return (
            <li key={part.path}>
              <Card to={part.path}>
                <Top>
                  <ProgressRing number={part.number} share={share} />
                  <TitleText>
                    <Kicker>
                      Part {part.number}
                      {status && (
                        <>
                          {" · "}
                          <Status done={read === total}>{status}</Status>
                        </>
                      )}
                    </Kicker>
                    <Title>{part.shortTitle}</Title>
                  </TitleText>
                </Top>
                {part.description && (
                  <Description>{part.description}</Description>
                )}
                <Meta>
                  <span>
                    <FontAwesomeIcon icon={faLayerGroup} aria-hidden="true" />
                    {total} sections
                  </span>
                  {part.minutes > 0 && (
                    <span>
                      <FontAwesomeIcon icon={faClock} aria-hidden="true" />
                      {part.minutes} min
                    </span>
                  )}
                  {part.taskCount > 0 && (
                    <span>
                      <FontAwesomeIcon icon={faListCheck} aria-hidden="true" />
                      {progress.ready && solved > 0
                        ? `${solved}/${part.taskCount} tasks`
                        : `${part.taskCount} tasks`}
                    </span>
                  )}
                </Meta>
              </Card>
            </li>
          )
        })}
      </Grid>
    </Section>
  )
}

export default withSimpleErrorBoundary(CourseMap)
