import React, { useEffect } from "react"
import { graphql, Link } from "gatsby"
import styled from "styled-components"
import rehypeReact from "rehype-react"
import { Helmet } from "react-helmet"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faArrowRight } from "@fortawesome/free-solid-svg-icons"

import Layout from "./Layout"
import getNamedPartials from "../partials"
import "./remark.css"
import PagesContext from "../contexes/PagesContext"
import Container from "../components/Container"
import useCourse from "../hooks/useCourse"
import { useProgress, normalizePath, markVisited } from "../util/progress"

// The front page of a part: what the part is about, how far you have got,
// and its sections.

const Header = styled.header`
  margin-bottom: 2rem;
  padding: clamp(1.5rem, 4vw, 2.25rem);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);

  h1 {
    margin-bottom: 0.75rem;
  }
`

const Kicker = styled.p`
  margin: 0 0 0.5rem !important;
  color: var(--color-primary) !important;
  font-size: 0.85rem !important;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
`

const Description = styled.p`
  margin: 0 0 1.25rem !important;
  max-width: 60ch;
  color: var(--color-text-muted) !important;
  font-size: 1.1rem !important;
`

const Stats = styled.dl`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 2rem;
  margin: 0 0 1.5rem;

  div {
    display: flex;
    flex-direction: column-reverse;
  }
  dt {
    font-size: 0.82rem;
    color: var(--color-text-muted);
  }
  dd {
    margin: 0;
    font-size: 1.35rem;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
  }
`

const Bar = styled.div`
  height: 0.5rem;
  margin: 0 0 1.5rem;
  border-radius: 999px;
  background: var(--color-surface-muted);
  overflow: hidden;

  span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--color-success);
    transition: width 0.4s ease;
  }
`

export const PrimaryLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 3rem;
  padding: 0 1.4rem;
  border-radius: 999px;
  background: var(--color-solid);
  color: var(--color-on-solid) !important;
  font-weight: 700;
  text-decoration: none !important;

  &:hover {
    background: var(--color-solid-hover);
    color: var(--color-on-solid) !important;
  }
`

const SectionsHeading = styled.h2`
  margin: 2.5rem 0 1rem;
  font-size: 1.3rem;
`

const PartOverview = ({ data }) => {
  const { frontmatter, htmlAst } = data.page
  const { parts } = useCourse()
  const progress = useProgress()
  const allPages = data.allPages.edges.map((o) => o.node?.frontmatter)
  const renderAst = new rehypeReact({
    createElement: React.createElement,
    components: getNamedPartials(),
  }).Compiler

  const part = parts.find((p) => p.path === frontmatter.path)

  useEffect(() => {
    markVisited(frontmatter.path, frontmatter.title)
  }, [frontmatter.path, frontmatter.title])

  const filePath = data.page.fileAbsolutePath.substring(
    data.page.fileAbsolutePath.lastIndexOf("/data/"),
  )

  let header = <h1>{frontmatter.title}</h1>
  if (part) {
    const sections = part.sections
    const read = sections.filter((s) =>
      progress.visited.has(normalizePath(s.path)),
    ).length
    const share = sections.length ? read / sections.length : 0
    const nextUnread = sections.find(
      (s) => !progress.visited.has(normalizePath(s.path)),
    )
    const target = nextUnread || sections[0]
    let label = "Start this part"
    if (progress.ready && read > 0) {
      label = nextUnread ? `Continue: ${nextUnread.title}` : "Read it again"
    }

    header = (
      <Header>
        <Kicker>
          Part {part.number} of {parts.length}
        </Kicker>
        <h1>{part.shortTitle}</h1>
        {part.description && <Description>{part.description}</Description>}
        <Stats>
          <div>
            <dt>sections</dt>
            <dd>{sections.length}</dd>
          </div>
          {part.minutes > 0 && (
            <div>
              <dt>minutes of reading</dt>
              <dd>{part.minutes}</dd>
            </div>
          )}
          {part.taskCount > 0 && (
            <div>
              <dt>practice tasks</dt>
              <dd>
                {progress.ready
                  ? `${progress.solved[part.number] || 0}/${part.taskCount}`
                  : part.taskCount}
              </dd>
            </div>
          )}
          {progress.ready && (
            <div>
              <dt>sections read</dt>
              <dd>
                {read}/{sections.length}
              </dd>
            </div>
          )}
        </Stats>
        {progress.ready && (
          <Bar
            role="progressbar"
            aria-label={`Sections read in Part ${part.number}`}
            aria-valuemin={0}
            aria-valuemax={sections.length}
            aria-valuenow={read}
          >
            <span style={{ width: `${Math.round(share * 100)}%` }} />
          </Bar>
        )}
        {target && (
          <PrimaryLink to={target.path}>
            {label}
            <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
          </PrimaryLink>
        )}
      </Header>
    )
  }

  return (
    <PagesContext.Provider
      value={{
        all: allPages,
        current: { frontmatter: frontmatter, filePath: filePath },
      }}
    >
      <Helmet title={frontmatter.title} />
      <Layout>
        <Container>
          {header}
          {part && <SectionsHeading>In this part</SectionsHeading>}
          {renderAst(htmlAst)}
        </Container>
      </Layout>
    </PagesContext.Provider>
  )
}

export default PartOverview

export const pageQuery = graphql`
  query ($pagePath: String!) {
    page: markdownRemark(frontmatter: { path: { eq: $pagePath } }) {
      htmlAst
      frontmatter {
        path
        title
      }
      fileAbsolutePath
    }
    allPages: allMarkdownRemark {
      edges {
        node {
          id
          frontmatter {
            path
            title
          }
        }
      }
    }
  }
`
