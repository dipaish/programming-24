import React from "react"
import { normalizeExerciseId } from "../../util/strings"

// A heading in the course material. The id comes from the heading plugin
// (gatsby-remark-autolink-headers), which also links the heading's anchor
// icon to it. Headings without one get an id made from their text.
const makeHeading = (Tag) => {
  const Heading = ({ id, children, className, ...rest }) => {
    let fallback = "unknown heading"
    if (!id) {
      try {
        fallback =
          React.Children.toArray(children).find((o) => typeof o === "string") ||
          fallback
      } catch (e) {}
    }
    return (
      <Tag
        {...rest}
        className={["material-header", className].filter(Boolean).join(" ")}
        id={id || normalizeExerciseId(fallback)}
      >
        {children}
      </Tag>
    )
  }
  return Heading
}

export default makeHeading
