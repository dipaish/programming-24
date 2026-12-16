import React, { useEffect, useRef, useState } from "react"
import { graphql } from "gatsby"
import styled from "styled-components"
import rehypeReact from "rehype-react"
import { Helmet } from "react-helmet"

import Layout from "./Layout"
import getNamedPartials from "../partials"
import "./remark.css"
import PagesContext from "../contexes/PagesContext"
import useCourse from "../hooks/useCourse"
import { markVisited } from "../util/progress"
import { tryToScrollToSelector } from "../util/dom"
import { LessonHeader, TableOfContents, Pager } from "../components/LessonParts"

// A lesson page: the text in the middle, and on wide screens an "On this
// page" outline on the right. On smaller screens the outline folds into a
// box under the title.

const Grid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, var(--content-width));
  justify-content: center;
  gap: 3rem;
  width: min(100% - 2.5rem, calc(var(--content-width) + 16rem + 3rem));
  margin: 0 auto;

  @media only screen and (min-width: 1400px) {
    grid-template-columns: minmax(0, var(--content-width)) 16rem;

    .toc-inline {
      display: none;
    }
  }

  /* The open Python panel needs the room */
  body.playground-open & {
    grid-template-columns: minmax(0, var(--content-width));
  }
  body.playground-open & .toc-side {
    display: none;
  }
  body.playground-open & .toc-inline {
    display: block;
  }
`

const Aside = styled.aside`
  display: none;

  @media only screen and (min-width: 1400px) {
    display: block;
  }
`

const Sticky = styled.div`
  position: sticky;
  top: calc(var(--header-height) + 2rem);
  max-height: calc(100vh - var(--header-height) - 4rem);
  overflow-y: auto;
  padding-bottom: 1rem;
`

const scrollToHash = () => {
  if (typeof window === "undefined" || !window.location.hash) return
  const selector = window.location.hash
  // Content above the anchor (images, code) may still be loading
  ;[100, 500, 1000, 2000].forEach((ms) =>
    setTimeout(() => tryToScrollToSelector(selector), ms),
  )
}

const Lesson = ({ data }) => {
  const { frontmatter, htmlAst, headings } = data.page
  const { parts, sequence } = useCourse()
  const allPages = data.allPages.edges.map((o) => o.node?.frontmatter)
  const renderAst = new rehypeReact({
    createElement: React.createElement,
    components: getNamedPartials(),
  }).Compiler

  const part = parts.find((p) => frontmatter.path.startsWith(`${p.path}/`))
  const section = part && part.sections.find((s) => s.path === frontmatter.path)

  // The outline links to the headings as they are on the page: the heading
  // plugin leaves code out of the ids ("Two alternatives: else" gets the id
  // "two-alternatives-"), so the ids are read from the page itself.
  const articleRef = useRef(null)
  const [outline, setOutline] = useState(headings)
  useEffect(() => {
    markVisited(frontmatter.path, frontmatter.title)
    scrollToHash()
    if (!articleRef.current) return
    const found = [...articleRef.current.querySelectorAll("h2[id]")]
      .filter((h) => !h.closest("aside, header, nav"))
      .map((h) => ({ id: h.id, value: h.textContent.trim() }))
    setOutline(found)
  }, [frontmatter.path, frontmatter.title])

  const filePath = data.page.fileAbsolutePath.substring(
    data.page.fileAbsolutePath.lastIndexOf("/data/"),
  )

  return (
    <>
      <Helmet title={frontmatter.title} />
      <PagesContext.Provider
        value={{
          all: allPages,
          current: { frontmatter: frontmatter, filePath: filePath },
        }}
      >
        <Layout>
          <Grid>
            <article ref={articleRef}>
              <LessonHeader
                part={part}
                section={section}
                title={frontmatter.title}
              />
              <TableOfContents headings={outline} variant="inline" />
              {renderAst(htmlAst)}
              <Pager sequence={sequence} path={frontmatter.path} />
            </article>
            <Aside className="toc-side">
              <Sticky>
                <TableOfContents headings={outline} variant="side" />
              </Sticky>
            </Aside>
          </Grid>
        </Layout>
      </PagesContext.Provider>
    </>
  )
}

export default Lesson

export const pageQuery = graphql`
  query ($pagePath: String!) {
    page: markdownRemark(frontmatter: { path: { eq: $pagePath } }) {
      htmlAst
      headings(depth: h2) {
        id
        value
      }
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
