import React, { Fragment } from "react"
import styled from "styled-components"

import withSimpleErrorBoundary from "../util/withSimpleErrorBoundary"

const LoadingWrapper = styled.div`
  padding: 5rem;
  display: flex;
  align-items: center;
  flex-direction: column;
  width: 100%;
  ${(props) =>
    props.heightHint &&
    `
    height: ${props.heightHint};
  `}
`

const Spinner = styled.div`
  width: 2.5rem;
  height: 2.5rem;
  border: 4px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: loading-spin 0.8s linear infinite;

  @keyframes loading-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    animation-duration: 3s;
  }
`

const Loading = ({ children, loading = true, heightHint = "500px" }) => {
  if (loading) {
    return (
      <LoadingWrapper heightHint={heightHint}>
        <Spinner role="status" aria-label="Loading" />
      </LoadingWrapper>
    )
  }

  return <Fragment>{children}</Fragment>
}

export default withSimpleErrorBoundary(Loading)
