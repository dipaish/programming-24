import React, { useEffect } from "react"
import { Helmet } from "react-helmet"
import { Link, navigate, withPrefix } from "gatsby"

// A page that has moved. It forwards to the new address, keeping any
// #anchor, and shows a link in case forwarding doesn't happen.
const RedirectTemplate = ({ pageContext }) => {
  const { to } = pageContext

  useEffect(() => {
    navigate(to + window.location.hash, { replace: true })
  }, [to])

  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}>
      <Helmet>
        <title>This page has moved</title>
        <meta name="robots" content="noindex" />
        {/* Runs before the page loads, and keeps the #anchor */}
        <script>{`location.replace(${JSON.stringify(
          withPrefix(to) + "/",
        )} + location.hash)`}</script>
        {/* Fallback without JavaScript */}
        <meta httpEquiv="refresh" content={`1; url=${withPrefix(to)}/`} />
        <link rel="canonical" href={withPrefix(to)} />
      </Helmet>
      <p>
        This page has moved to <Link to={to}>its new address</Link>.
      </p>
    </main>
  )
}

export default RedirectTemplate
