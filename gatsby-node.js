/**
 * Implement Gatsby's Node APIs in this file.
 *
 * See: https://www.gatsbyjs.org/docs/node-apis/
 */

const path = require("path")

// The front matter fields of the material pages (see README.md). Declared
// here so that queries work even when no page uses an optional field.
exports.createSchemaCustomization = ({ actions }) => {
  actions.createTypes(`
    type MarkdownRemark implements Node {
      frontmatter: Frontmatter
    }
    type Frontmatter {
      path: String
      title: String
      hidden: Boolean
      overview: Boolean
      information_page: Boolean
      course_info_page: Boolean
      banner: Boolean
      hide_in_sidebar: Boolean
      sidebar_priority: Int
      separator_after: String
      upcoming: String
    }
  `)
}

exports.createPages = ({ actions, graphql }) => {
  const { createPage, createRedirect } = actions

  // createRedirect({
  //   fromPath: `/osa-1/4-muuttujat`,
  //   isPermanent: true,
  //   redirectInBrowser: true,
  //   toPath: `/osa-1/4-laskentaa`,
  // })

  const courseMaterialTemplate = path.resolve(
    `src/templates/CourseContentTemplate.js`,
  )

  const coursePartOverviewTemplate = path.resolve(
    `src/templates/CoursePartOverviewTemplate.js`,
  )

  const infoPageTemplate = path.resolve(`src/templates/InfoPageTemplate.js`)

  const courseInfoTemplate = path.resolve(`src/templates/CourseInfoTemplate.js`)

  const query = `
  {
    allMarkdownRemark(
      sort: { frontmatter: { path: DESC } }
      limit: 1000${
        process.env.NODE_ENV === "production"
          ? `, filter: { frontmatter: { hidden: { ne: true } } }`
          : ""
      }
    ) {
      edges {
        node {
          frontmatter {
            path
            overview
            information_page
            separator_after
            upcoming
            hide_in_sidebar
            sidebar_priority
            course_info_page
          }
        }
      }
    }
  }
    `

  return graphql(query).then(result => {
    if (result.errors) {
      return Promise.reject(result.errors)
    }

    if (!result.data.allMarkdownRemark) {
      console.log("No markdown pages generated. Did you hide all of them?")
      return
    }

    result.data.allMarkdownRemark.edges.forEach(({ node }) => {
      let template = courseMaterialTemplate
      if (node.frontmatter.overview) {
        template = coursePartOverviewTemplate
      }
      if (node.frontmatter.information_page) {
        template = infoPageTemplate
      }
      if (node.frontmatter.course_info_page) {
        template = courseInfoTemplate
      }
      if (!node.frontmatter.path) {
        // To prevent a bug that happens in development from time to time
        return;
      }
      createPage({
        path: node.frontmatter.path,
        component: template,
        // Gatsby adds a trailing slash to the page path; the page query
        // looks the page up by the path written in its frontmatter.
        context: { pagePath: node.frontmatter.path },
      })
    })
  })
}
