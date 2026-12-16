import React, { useState } from "react"
import { Link } from "gatsby"
import styled from "styled-components"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faGithub } from "@fortawesome/free-brands-svg-icons"
import { faSignOutAlt, faTrophy } from "@fortawesome/free-solid-svg-icons"
import useAccount from "./useAccount"
import {
  scoresEnabled,
  signIn,
  signOut,
  preloadSignIn,
} from "../services/scores"
import withSimpleErrorBoundary from "../util/withSimpleErrorBoundary"

export const AccountButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 2.5rem;
  padding: 0 1rem;
  border-radius: 999px;
  border: 1px solid var(--color-border-strong);
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: var(--color-surface-muted);
  }
  &:disabled {
    opacity: 0.6;
    cursor: progress;
  }
`

// Shortened to "Sign in" on small screens
const LongLabel = styled.span`
  @media only screen and (max-width: 640px) {
    display: none;
  }
`

const Name = styled.span`
  max-width: 12rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-text-muted);

  @media only screen and (max-width: 640px) {
    display: none;
  }
`

const ProgressLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.5rem;
  padding: 0 0.75rem;
  border-radius: 999px;
  color: var(--color-text);
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;

  &:hover {
    background: var(--color-surface-muted);
  }
  &[aria-current="page"] {
    background: var(--color-surface-muted);
  }

  @media only screen and (max-width: 640px) {
    span {
      display: none;
    }
  }
`

const MyProgress = () => (
  <ProgressLink to="/my-progress" aria-label="My progress">
    <FontAwesomeIcon icon={faTrophy} aria-hidden="true" />
    <span>My progress</span>
  </ProgressLink>
)

const AccountControls = () => {
  const account = useAccount()
  const [busy, setBusy] = useState(false)

  if (!scoresEnabled() || !account.ready) {
    return <MyProgress />
  }

  if (account.user) {
    return (
      <>
        <MyProgress />
        <Name title={account.user.username ? `@${account.user.username}` : ""}>
          {account.user.name}
        </Name>
        <AccountButton type="button" onClick={() => signOut()}>
          <FontAwesomeIcon icon={faSignOutAlt} aria-hidden="true" />
          Sign out
        </AccountButton>
      </>
    )
  }

  return (
    <>
      <MyProgress />
      <AccountButton
        type="button"
        aria-label="Sign in with GitHub"
        disabled={busy}
        onPointerEnter={preloadSignIn}
        onFocus={preloadSignIn}
        onTouchStart={preloadSignIn}
        onClick={async () => {
          setBusy(true)
          try {
            await signIn()
          } catch (e) {
            // the error is shown by AccountNotice
          } finally {
            setBusy(false)
          }
        }}
      >
        <FontAwesomeIcon icon={faGithub} aria-hidden="true" />
        <span>
          Sign in<LongLabel> with GitHub</LongLabel>
        </span>
      </AccountButton>
    </>
  )
}

export default withSimpleErrorBoundary(AccountControls)
