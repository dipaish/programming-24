import { graphql, useStaticQuery } from "gatsby"
import tasksByPart, { practicePagePath } from "../partials/PracticeTasks/tasks"

// The structure of the course, built from the markdown pages: the
// information pages, and the parts with their sections in order.

const byNumber = (a, b) =>
  a.path.localeCompare(b.path, undefined, {
    numeric: true,
    sensitivity: "base",
  })

// "Part 3 - Version Control" -> "Version Control"
export const shortPartTitle = (title) =>
  (title || "").replace(/^Part\s+\d+\s*[-–:]\s*/i, "")

// Heading text arrives with code already turned into HTML:
// "Many alternatives: <code class="language-text">elif</code>"
const plainText = (html) =>
  (html || "")
    .replace(/<[^>]*>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, "&")

export default function useCourse() {
  const data = useStaticQuery(graphql`
    query CourseStructure {
      allMarkdownRemark {
        nodes {
          timeToRead
          headings(depth: h2) {
            id
            value
          }
          frontmatter {
            path
            title
            description
            hidden
            overview
            information_page
            course_info_page
            hide_in_sidebar
            sidebar_priority
          }
        }
      }
    }
  `)

  let pages = data.allMarkdownRemark.nodes
    .filter((n) => n.frontmatter && n.frontmatter.path)
    .map((n) => ({
      ...n.frontmatter,
      timeToRead: n.timeToRead,
      headings: (n.headings || []).map((h) => ({
        id: h.id,
        value: plainText(h.value),
      })),
    }))
  if (process.env.NODE_ENV === "production") {
    pages = pages.filter((p) => !p.hidden)
  }

  const infoPages = pages
    .filter(
      (p) => (p.information_page || p.course_info_page) && !p.hide_in_sidebar,
    )
    .sort((a, b) => (b.sidebar_priority || 0) - (a.sidebar_priority || 0))

  const parts = pages
    .filter((p) => p.overview && /^\/part-\d+$/.test(p.path))
    .map((p) => {
      const number = Number(p.path.split("-")[1])
      const sections = pages
        .filter((s) => s.path.startsWith(`${p.path}/`))
        .sort(byNumber)
        .map((s, i) => ({ ...s, number: i + 1 }))
      return {
        ...p,
        number,
        shortTitle: shortPartTitle(p.title),
        sections,
        minutes: sections.reduce((sum, s) => sum + (s.timeToRead || 0), 0),
        taskCount: (tasksByPart[number] || []).length,
        practicePath: practicePagePath[number],
      }
    })
    .sort((a, b) => a.number - b.number)

  // Every section of the course in reading order, for previous/next links
  const sequence = parts.flatMap((part) =>
    part.sections.map((s) => ({ ...s, part })),
  )

  return { pages, infoPages, parts, sequence }
}
