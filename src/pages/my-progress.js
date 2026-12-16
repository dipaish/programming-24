import React, { useEffect, useState } from "react"
import Helmet from "react-helmet"
import styled from "styled-components"
import { Link } from "gatsby"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faGithub } from "@fortawesome/free-brands-svg-icons"
import { faCheckCircle } from "@fortawesome/free-solid-svg-icons"
import NameForm from "../components/NameForm"
import Layout from "../templates/Layout"
import Container from "../components/Container"
import useAccount from "../components/useAccount"
import { AccountButton } from "../components/AccountControls"
import {
  scoresEnabled,
  signIn,
  fetchMyResults,
  preloadSignIn,
} from "../services/scores"
import tasksByPart, { practicePagePath } from "../partials/PracticeTasks/tasks"
import { loadSaved } from "../partials/PracticeTasks/PracticeTask"

// A student's own points: one point for every practice task solved.

const NamePanel = styled.section`
  margin: 1.5rem 0;
  padding: 1rem 1.25rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-surface);

  h2 {
    margin: 0 0 0.5rem;
    font-size: 1.15rem;
  }

  p {
    margin: 0 0 0.75rem;
  }
`

const parts = Object.keys(tasksByPart)
  .map(Number)
  .sort((a, b) => a - b)
const totalTasks = parts.reduce((sum, p) => sum + tasksByPart[p].length, 0)

const Summary = styled.section`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem 2rem;
  margin: 0 0 1.5rem;
  padding: 1.25rem 1.5rem;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
`

const Points = styled.p`
  margin: 0 !important;
  font-size: 2.25rem !important;
  font-weight: 800;
  line-height: 1.1 !important;

  small {
    display: block;
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--color-text-muted);
  }
`

const Note = styled.p`
  flex: 1 1 18rem;
  margin: 0 !important;
  color: var(--color-text-muted) !important;
  font-size: 0.95rem !important;
`

const PartCard = styled.section`
  margin: 0 0 1rem;
  padding: 1rem 1.25rem;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);

  h2 {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
    margin: 0 0 0.6rem;
    font-size: 1.15rem;
  }
  h2 span {
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--color-text-muted);
  }
`

const Bar = styled.progress`
  width: 100%;
  height: 0.5rem;
  margin-bottom: 0.6rem;
  accent-color: var(--color-success);
`

const TaskList = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    align-items: baseline;
    gap: 0.5rem;
    padding: 0.3rem 0;
    border-top: 1px solid var(--color-border);
    font-size: 0.95rem;
  }
  li:first-child {
    border-top: 0;
  }
  .done {
    color: var(--color-success);
  }
  .todo {
    display: inline-block;
    width: 1em;
    height: 1em;
    border: 2px solid var(--color-border-strong);
    border-radius: 50%;
    flex: none;
    transform: translateY(0.15em);
  }
  small {
    margin-left: auto;
    color: var(--color-text-muted);
    white-space: nowrap;
  }
`

const formatDate = (ms) =>
  ms ? new Date(ms).toLocaleDateString(undefined, { dateStyle: "medium" }) : ""

const MyProgressPage = () => {
  const account = useAccount()
  const [remote, setRemote] = useState(null) // saved tasks of the account
  const [local, setLocal] = useState({}) // tasks solved in this browser
  const [error, setError] = useState(null)

  useEffect(() => {
    const out = {}
    parts.forEach((p) =>
      tasksByPart[p].forEach((t) => {
        if (loadSaved(t.id).solved) out[t.id] = true
      }),
    )
    setLocal(out)
  }, [])

  useEffect(() => {
    if (!account.user) {
      setRemote(null)
      return
    }
    let active = true
    fetchMyResults()
      .then((data) => active && setRemote((data && data.tasks) || {}))
      .catch((e) => active && setError(String((e && e.message) || e)))
    return () => {
      active = false
    }
  }, [account.user])

  const recording = scoresEnabled()
  const signedIn = recording && !!account.user
  // Signed-in students see what is saved to their account; others see this
  // browser's progress
  const isSolved = (id) => (signedIn ? !!(remote && remote[id]) : !!local[id])
  const points = parts.reduce(
    (sum, p) => sum + tasksByPart[p].filter((t) => isSolved(t.id)).length,
    0,
  )
  const loading = signedIn && remote === null && !error

  let note
  if (!recording) {
    note = "Your progress is saved in this browser."
  } else if (!account.ready) {
    note = "Loading…"
  } else if (signedIn) {
    note = (
      <>
        Points recorded for{" "}
        <strong>{account.user.fullName || account.user.name}</strong>
        {account.user.username ? ` (@${account.user.username})` : ""}. You get
        one point for each practice task you solve.
      </>
    )
  } else {
    note = (
      <>
        You are not signed in, so these are the tasks solved in this browser
        only. Sign in with GitHub to get your points recorded.
      </>
    )
  }

  return (
    <Layout>
      <Container>
        <Helmet title="My progress" />
        <h1>My progress</h1>
        <Summary aria-live="polite">
          <Points>
            {loading ? "…" : points} / {totalTasks}
            <small>points</small>
          </Points>
          <Note>{note}</Note>
          {recording && account.ready && !account.user && (
            <AccountButton
              type="button"
              onPointerEnter={preloadSignIn}
              onFocus={preloadSignIn}
              onTouchStart={preloadSignIn}
              onClick={() => signIn().catch(() => {})}
            >
              <FontAwesomeIcon icon={faGithub} aria-hidden="true" />
              Sign in with GitHub
            </AccountButton>
          )}
        </Summary>
        {signedIn && (
          <NamePanel aria-labelledby="your-name">
            <h2 id="your-name">Your name</h2>
            {!account.user.fullName && (
              <p>
                Add your name so that your teacher can find your results. Your
                GitHub profile alone may not tell them who you are.
              </p>
            )}
            <NameForm account={account} />
          </NamePanel>
        )}
        {error && <p role="alert">Your results could not be loaded: {error}</p>}
        {account.error && <p role="alert">{account.error}</p>}

        {parts.map((p) => {
          const tasks = tasksByPart[p]
          const done = tasks.filter((t) => isSolved(t.id)).length
          return (
            <PartCard key={p} aria-labelledby={`progress-part-${p}`}>
              <h2 id={`progress-part-${p}`}>
                <Link to={practicePagePath[p]}>Part {p}</Link>
                <span>
                  {loading ? "…" : done} of {tasks.length} solved
                </span>
              </h2>
              <Bar
                max={tasks.length}
                value={loading ? 0 : done}
                aria-label={`Part ${p}: ${done} of ${tasks.length} tasks solved`}
              />
              <TaskList>
                {tasks.map((t, i) => {
                  const solved = !loading && isSolved(t.id)
                  return (
                    <li key={t.id}>
                      {solved ? (
                        <FontAwesomeIcon
                          icon={faCheckCircle}
                          className="done"
                          aria-hidden="true"
                        />
                      ) : (
                        <span className="todo" aria-hidden="true" />
                      )}
                      <Link to={`${practicePagePath[p]}#task-${t.id}`}>
                        Task {i + 1}: {t.title}
                      </Link>
                      <span className="visually-hidden">
                        {solved ? "solved" : "not solved yet"}
                      </span>
                      {solved && signedIn && remote[t.id].solvedAt && (
                        <small>{formatDate(remote[t.id].solvedAt)}</small>
                      )}
                    </li>
                  )
                })}
              </TaskList>
            </PartCard>
          )
        })}
      </Container>
    </Layout>
  )
}

export default MyProgressPage
