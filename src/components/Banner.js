import React from "react"
import styled from "styled-components"
import { Link } from "gatsby"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faArrowRight, faMap } from "@fortawesome/free-solid-svg-icons"
import CourseSettings from "../../course-settings"
import useCourse from "../hooks/useCourse"
import { useProgress } from "../util/progress"
import withSimpleErrorBoundary from "../util/withSimpleErrorBoundary"

// The top of the home page: what the course is, a button to start or to
// continue where you left off, and a small example program.

const Wrapper = styled.section`
  position: relative;
  overflow: hidden;
  width: min(100% - 2.5rem, 68rem);
  margin: 0 auto 2.5rem;
  padding: clamp(2rem, 6vw, 4rem) clamp(1.5rem, 5vw, 3.5rem);
  border-radius: var(--radius-lg);
  color: #fff;
  background: radial-gradient(
      circle at 88% 12%,
      rgba(255, 255, 255, 0.16) 0,
      transparent 42%
    ),
    linear-gradient(135deg, #142a7a 0%, #2b4bcc 58%, #9c2f2a 135%);
  box-shadow: var(--shadow);
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  align-items: center;
  gap: 2.5rem;

  @media only screen and (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`

const Eyebrow = styled.p`
  margin: 0 0 0.75rem !important;
  font-size: 0.85rem !important;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.88) !important;
`

const Heading = styled.h1`
  margin: 0 0 1rem;
  max-width: 18ch;
  color: #fff;
  font-weight: 800;
  font-size: clamp(2rem, 1.4rem + 3vw, 3.2rem);
  line-height: 1.08;
  letter-spacing: -0.02em;
`

const SubHeading = styled.p`
  margin: 0 0 1.75rem !important;
  max-width: 44ch;
  font-size: clamp(1.05rem, 1rem + 0.4vw, 1.25rem) !important;
  color: rgba(255, 255, 255, 0.94) !important;
`

const Buttons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
`

const Primary = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 3rem;
  max-width: 100%;
  padding: 0 1.4rem;
  border-radius: 999px;
  background: #ffffff;
  color: #142a7a !important;
  font-weight: 700;
  text-decoration: none !important;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:hover {
    background: #e8edff;
  }
  &:focus-visible {
    outline: 3px solid #ffffff;
    outline-offset: 3px;
  }
`

const Secondary = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 3rem;
  padding: 0 1.25rem;
  border-radius: 999px;
  border: 2px solid rgba(255, 255, 255, 0.75);
  color: #ffffff !important;
  font-weight: 700;
  text-decoration: none !important;

  &:hover {
    background: rgba(255, 255, 255, 0.12);
  }
  &:focus-visible {
    outline: 3px solid #ffffff;
    outline-offset: 3px;
  }
`

const Facts = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
  margin: 1.75rem 0 0;
  padding: 0;
  list-style: none;
  color: rgba(255, 255, 255, 0.92);
  font-size: 0.92rem;

  strong {
    color: #fff;
    font-size: 1.05rem;
  }
`

const Terminal = styled.figure`
  margin: 0;
  border-radius: var(--radius);
  background: rgba(10, 16, 36, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.16);
  overflow: hidden;
  font-family: var(--font-family-monospace);
  font-size: 0.9rem;
  line-height: 1.6;

  @media only screen and (max-width: 900px) {
    display: none;
  }
`

const TerminalBar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.6rem 0.9rem;
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.7);
  font-family: var(--font-family-sans-serif);
  font-size: 0.78rem;

  i {
    width: 0.65rem;
    height: 0.65rem;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.3);
  }
  span {
    margin-left: 0.5rem;
  }
`

const Code = styled.pre`
  margin: 0;
  padding: 1rem 1.1rem 1.2rem;
  color: #e2e8f0;
  white-space: pre-wrap;

  .k {
    color: #93c5fd;
  }
  .s {
    color: #a7f3d0;
  }
  .f {
    color: #f9a8d4;
  }
  .c {
    color: #a5b4cf;
  }
  .in {
    color: #fde68a;
    font-weight: 700;
  }
`

const Banner = () => {
  const { parts } = useCourse()
  const progress = useProgress()
  const firstSection = parts[0] && parts[0].sections[0]
  const last = progress.last
  const canContinue =
    progress.ready && last && last.path && last.path !== "/" && last.title

  const sections = parts.reduce((sum, p) => sum + p.sections.length, 0)
  const tasks = parts.reduce((sum, p) => sum + p.taskCount, 0)

  return (
    <Wrapper aria-labelledby="banner-title">
      <div>
        <Eyebrow>{CourseSettings.name}</Eyebrow>
        <Heading id="banner-title">{CourseSettings.subtitle}</Heading>
        <SubHeading>
          Learn to program by programming: read short lessons, run every example
          in your browser, and learn to work with AI tools the way programmers
          do today.
        </SubHeading>
        <Buttons>
          {canContinue ? (
            <Primary to={last.path}>
              <span>Continue: {last.title}</span>
              <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
            </Primary>
          ) : (
            firstSection && (
              <Primary to={firstSection.path}>
                <span>Start Part 1</span>
                <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
              </Primary>
            )
          )}
          <Secondary href="#course-map">
            <FontAwesomeIcon icon={faMap} aria-hidden="true" />
            See all parts
          </Secondary>
        </Buttons>
        <Facts>
          <li>
            <strong>{parts.length}</strong> parts
          </li>
          <li>
            <strong>{sections}</strong> short sections
          </li>
          <li>
            <strong>{tasks}</strong> practice tasks with instant feedback
          </li>
        </Facts>
      </div>
      <Terminal aria-hidden="true">
        <TerminalBar>
          <i />
          <i />
          <i />
          <span>assistant.py</span>
        </TerminalBar>
        <Code>
          <span className="c"># Part 2: a chatbot loop</span>
          {"\n"}
          <span className="k">while</span> <span className="k">True</span>:
          {"\n    "}message = <span className="f">input</span>(
          <span className="s">"You: "</span>){"\n    "}
          <span className="k">if</span> message =={" "}
          <span className="s">"bye"</span>:{"\n        "}
          <span className="k">break</span>
          {"\n    "}
          <span className="f">print</span>(
          <span className="s">"AI: Tell me more!"</span>){"\n\n"}
          <span className="c">{"# You: "}</span>
          <span className="in">I'm learning Python</span>
          {"\n"}
          <span className="c"># AI: Tell me more!</span>
        </Code>
      </Terminal>
    </Wrapper>
  )
}

export default withSimpleErrorBoundary(Banner)
