import React, { useState } from "react"
import { Link } from "gatsby"
import styled from "styled-components"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faGithub } from "@fortawesome/free-brands-svg-icons"
import { faCheckCircle } from "@fortawesome/free-solid-svg-icons"
import useAccount from "./useAccount"
import { AccountButton } from "./AccountControls"
import NameForm from "./NameForm"
import { scoresEnabled, signIn, preloadSignIn } from "../services/scores"

const Box = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
  margin-top: 1rem;
  padding: 0.85rem 1rem;
  border-radius: var(--radius);
  background: ${(p) =>
    p.ok ? "var(--color-success-soft)" : "var(--color-warning-soft)"};
  font-size: 0.95rem;

  span {
    flex: 1 1 16rem;
  }
`

const ErrorText = styled.p`
  margin: 0.5rem 0 0;
  color: var(--color-danger) !important;
  font-size: 0.9rem !important;
`

// Tells students on the practice pages whether their results are recorded
const AccountNotice = () => {
  const account = useAccount()
  const [busy, setBusy] = useState(false)

  if (!scoresEnabled() || !account.ready) return null

  if (account.user && !account.user.fullName) {
    return (
      <Box>
        <span>
          <strong>One more step: add your name.</strong> Your GitHub profile
          doesn't tell your teacher who you are, so type the name they know you
          by. Your solved tasks are already being recorded.
        </span>
        <NameForm account={account} />
      </Box>
    )
  }

  if (account.user) {
    return (
      <Box ok>
        <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
        <span>
          Signed in as <strong>{account.user.fullName}</strong>
          {account.user.username ? ` (@${account.user.username})` : ""}. Solved
          tasks are recorded for your course score:{" "}
          <Link to="/my-progress">see your points</Link> or change your name.
        </span>
      </Box>
    )
  }

  return (
    <>
      <Box>
        <span>
          <strong>Sign in with GitHub to get your score recorded.</strong> Use
          the same GitHub account as for your course assignments. You can
          practise without signing in, but only signed-in results count. Tasks
          you solve before signing in are saved to your account when you sign
          in.
        </span>
        <AccountButton
          type="button"
          disabled={busy}
          onPointerEnter={preloadSignIn}
          onFocus={preloadSignIn}
          onTouchStart={preloadSignIn}
          onClick={async () => {
            setBusy(true)
            try {
              await signIn()
            } catch (e) {
              // shown below
            } finally {
              setBusy(false)
            }
          }}
        >
          <FontAwesomeIcon icon={faGithub} aria-hidden="true" />
          Sign in with GitHub
        </AccountButton>
      </Box>
      {account.error && <ErrorText role="alert">{account.error}</ErrorText>}
    </>
  )
}

export default AccountNotice
