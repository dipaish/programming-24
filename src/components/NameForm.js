import React, { useEffect, useState } from "react"
import styled from "styled-components"
import { AccountButton } from "./AccountControls"
import { saveFullName, FULL_NAME_MAX } from "../services/scores"

const Form = styled.form`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.5rem 0.75rem;
  margin: 0;

  label {
    display: flex;
    flex: 1 1 16rem;
    flex-direction: column;
    gap: 0.3rem;
    font-weight: 600;
    font-size: 0.95rem;
  }

  input {
    padding: 0.55rem 0.75rem;
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-text);
    font: inherit;
    font-weight: 400;
  }

  input:focus-visible {
    outline: 3px solid var(--color-focus);
    outline-offset: 1px;
  }

  small {
    color: var(--color-text-muted);
    font-weight: 400;
  }
`

const Message = styled.p`
  flex-basis: 100%;
  margin: 0;
  font-size: 0.9rem !important;
  color: ${(p) =>
    p.$error ? "var(--color-danger)" : "var(--color-text-muted)"} !important;
`

// Lets a signed-in student type in their real name for their teachers
const NameForm = ({ account, buttonLabel = "Save name", onSaved }) => {
  const [value, setValue] = useState(account.user.fullName || "")
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)

  // The name may arrive from the account a moment after signing in
  useEffect(() => {
    setValue((v) => v || account.user.fullName || "")
  }, [account.user.fullName])

  const unchanged = value.trim() === (account.user.fullName || "")

  return (
    <Form
      onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        setMessage(null)
        try {
          const saved = await saveFullName(value)
          setValue(saved)
          setMessage({ text: "Saved. Your teacher now sees this name." })
          if (onSaved) onSaved(saved)
        } catch (err) {
          setMessage({
            error: true,
            text: (err && err.message) || "The name could not be saved.",
          })
        } finally {
          setBusy(false)
        }
      }}
    >
      <label>
        Your first and last name
        <small>As your teacher knows you, so they can find your results.</small>
        <input
          type="text"
          name="name"
          autoComplete="name"
          required
          minLength={2}
          maxLength={FULL_NAME_MAX}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>
      <AccountButton type="submit" disabled={busy || unchanged}>
        {busy ? "Saving…" : buttonLabel}
      </AccountButton>
      <Message role="status" $error={!!(message && message.error)}>
        {message ? message.text : ""}
      </Message>
    </Form>
  )
}

export default NameForm
