import React, { useMemo, useState } from "react"
import Helmet from "react-helmet"
import styled from "styled-components"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faMicrosoft } from "@fortawesome/free-brands-svg-icons"
import {
  faDownload,
  faSyncAlt,
  faUserCheck,
} from "@fortawesome/free-solid-svg-icons"
import Layout from "../templates/Layout"
import Container from "../components/Container"
import useAccount from "../components/useAccount"
import { AccountButton } from "../components/AccountControls"
import { scoresEnabled, signIn, fetchAllResults } from "../services/scores"
import tasksByPart from "../partials/PracticeTasks/tasks"
import { runTaskChecks } from "../partials/PracticeTasks/runChecks"

// Teacher view of the practice-task scores. Only accounts listed as
// teachers in firestore.rules can read the results.

const parts = Object.keys(tasksByPart)
  .map(Number)
  .sort((a, b) => a - b)
const taskById = {}
parts.forEach((p) =>
  tasksByPart[p].forEach((t) => (taskById[t.id] = { ...t, part: p })),
)
const totalTasks = Object.keys(taskById).length

const Panel = styled.section`
  margin: 0 0 1.5rem;
  padding: 1.25rem 1.5rem;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
`

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
`

const Search = styled.input`
  flex: 1 1 14rem;
  min-height: 2.5rem;
  padding: 0 0.85rem;
  border: 1px solid var(--color-border-strong);
  border-radius: 999px;
  font: inherit;
`

const TableWrap = styled.div`
  overflow-x: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-surface);
`

const Table = styled.table`
  width: 100%;
  margin: 0;
  border-collapse: collapse;
  font-size: 0.9rem;

  th,
  td {
    padding: 0.55rem 0.75rem;
    border-bottom: 1px solid var(--color-border);
    text-align: left;
    white-space: nowrap;
  }
  th {
    background: var(--color-surface-muted);
    font-weight: 700;
  }
  td.num,
  th.num {
    text-align: right;
  }
  tbody tr:hover {
    background: #fafbff;
  }
`

const LinkButton = styled.button`
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-primary);
  font: inherit;
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
`

const Muted = styled.p`
  color: var(--color-text-muted) !important;
  font-size: 0.9rem !important;
`

const Code = styled.pre`
  margin: 0.5rem 0 1rem;
  padding: 0.75rem;
  border-radius: var(--radius-sm);
  background: #111827;
  color: #e5e7eb;
  font-family: var(--font-family-monospace);
  font-size: 0.85rem;
  overflow-x: auto;
`

const countByPart = (tasks, filter = () => true) => {
  const counts = {}
  parts.forEach((p) => (counts[p] = 0))
  Object.entries(tasks || {}).forEach(([id, value]) => {
    const task = taskById[id]
    if (task && filter(id, value)) counts[task.part] += 1
  })
  return counts
}

const formatDate = (ts) => {
  if (!ts) return ""
  const date = ts.toDate ? ts.toDate() : new Date(ts)
  return date.toLocaleString()
}

const csvCell = (v) =>
  `"${String(v === undefined ? "" : v).replace(/"/g, '""')}"`

const TeacherPage = () => {
  const account = useAccount()
  const [students, setStudents] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState("")
  const [verified, setVerified] = useState(null) // { uid: { taskId: bool } }
  const [progress, setProgress] = useState(null)
  const [selected, setSelected] = useState(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const rows = await fetchAllResults()
      rows.sort((a, b) => (a.name || "").localeCompare(b.name || ""))
      setStudents(rows)
      setVerified(null)
    } catch (e) {
      setError(
        e && e.code === "permission-denied"
          ? "Your account is not allowed to see the results. Add your email address to the teacher list in firestore.rules and publish the rules."
          : String((e && e.message) || e),
      )
    } finally {
      setLoading(false)
    }
  }

  // Runs every stored solution again, so results that were not really
  // solved (for example edited by hand) are not counted as verified.
  const recheck = async () => {
    const jobs = []
    students.forEach((s) =>
      Object.entries(s.tasks || {}).forEach(([id, value]) => {
        if (taskById[id]) jobs.push({ uid: s.uid, id, code: value.code || "" })
      }),
    )
    const out = {}
    for (let i = 0; i < jobs.length; i++) {
      setProgress({ done: i, total: jobs.length })
      const { uid, id, code } = jobs[i]
      const { allPassed } = await runTaskChecks(taskById[id], code)
      out[uid] = { ...(out[uid] || {}), [id]: allPassed }
    }
    setProgress(null)
    setVerified(out)
  }

  const visible = useMemo(() => {
    if (!students) return []
    const q = query.trim().toLowerCase()
    return students.filter(
      (s) =>
        !q ||
        (s.name || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q),
    )
  }, [students, query])

  const exportCsv = () => {
    const header = [
      "name",
      "email",
      ...parts.map((p) => `part ${p} (of ${tasksByPart[p].length})`),
      `total (of ${totalTasks})`,
      ...(verified ? ["verified total"] : []),
      "last update",
    ]
    const lines = [header.map(csvCell).join(",")]
    students.forEach((s) => {
      const counts = countByPart(s.tasks)
      const total = Object.values(counts).reduce((a, b) => a + b, 0)
      const ok = verified
        ? Object.values(
            countByPart(s.tasks, (id) => verified[s.uid]?.[id]),
          ).reduce((a, b) => a + b, 0)
        : null
      lines.push(
        [
          s.name,
          s.email,
          ...parts.map((p) => counts[p]),
          total,
          ...(verified ? [ok] : []),
          formatDate(s.updatedAt),
        ]
          .map(csvCell)
          .join(","),
      )
    })
    const blob = new Blob([lines.join("\n")], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `practice-task-scores-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  let body
  if (!scoresEnabled()) {
    body = (
      <Panel>
        <p>
          Score recording is not set up yet. Follow the steps in{" "}
          <code className="language-text">docs/scores-setup.md</code> and add
          the Firebase settings to{" "}
          <code className="language-text">course-settings.js</code>.
        </p>
      </Panel>
    )
  } else if (!account.ready) {
    body = <Muted>Loading…</Muted>
  } else if (!account.user) {
    body = (
      <Panel>
        <p>Sign in with your teacher account to see the students' scores.</p>
        <AccountButton type="button" onClick={() => signIn().catch(() => {})}>
          <FontAwesomeIcon icon={faMicrosoft} aria-hidden="true" />
          Sign in
        </AccountButton>
        {account.error && <p role="alert">{account.error}</p>}
      </Panel>
    )
  } else {
    const student = selected && students?.find((s) => s.uid === selected)
    body = (
      <>
        <Panel>
          <Row>
            <AccountButton type="button" onClick={load} disabled={loading}>
              <FontAwesomeIcon
                icon={faSyncAlt}
                spin={loading}
                aria-hidden="true"
              />
              {students ? "Reload results" : "Load results"}
            </AccountButton>
            {students && students.length > 0 && (
              <>
                <AccountButton
                  type="button"
                  onClick={recheck}
                  disabled={!!progress}
                >
                  <FontAwesomeIcon icon={faUserCheck} aria-hidden="true" />
                  {progress
                    ? `Re-checking ${progress.done} / ${progress.total}…`
                    : "Re-check solutions"}
                </AccountButton>
                <AccountButton type="button" onClick={exportCsv}>
                  <FontAwesomeIcon icon={faDownload} aria-hidden="true" />
                  Export CSV
                </AccountButton>
              </>
            )}
          </Row>
          <Muted>
            Students' results are recorded in their browser when all checks of a
            task pass. <em>Re-check solutions</em> runs every stored solution
            again here, so the verified column counts only code that really
            passes.
          </Muted>
          {error && <p role="alert">{error}</p>}
        </Panel>

        {students && (
          <>
            <Row style={{ marginBottom: "0.75rem" }}>
              <label htmlFor="student-search" className="visually-hidden">
                Search students
              </label>
              <Search
                id="student-search"
                type="search"
                placeholder="Search by name or email"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <span>
                {visible.length} of {students.length} students
              </span>
            </Row>
            <TableWrap>
              <Table>
                <caption className="visually-hidden">
                  Solved practice tasks per student and part
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Student</th>
                    {parts.map((p) => (
                      <th scope="col" className="num" key={p}>
                        Part {p}
                        <br />
                        <small>of {tasksByPart[p].length}</small>
                      </th>
                    ))}
                    <th scope="col" className="num">
                      Total
                      <br />
                      <small>of {totalTasks}</small>
                    </th>
                    {verified && (
                      <th scope="col" className="num">
                        Verified
                      </th>
                    )}
                    <th scope="col">Last update</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((s) => {
                    const counts = countByPart(s.tasks)
                    const total = Object.values(counts).reduce(
                      (a, b) => a + b,
                      0,
                    )
                    const ok =
                      verified &&
                      Object.values(
                        countByPart(s.tasks, (id) => verified[s.uid]?.[id]),
                      ).reduce((a, b) => a + b, 0)
                    return (
                      <tr key={s.uid}>
                        <th scope="row">
                          <LinkButton
                            type="button"
                            onClick={() => setSelected(s.uid)}
                          >
                            {s.name || "(no name)"}
                          </LinkButton>
                          <br />
                          <small>{s.email}</small>
                        </th>
                        {parts.map((p) => (
                          <td className="num" key={p}>
                            {counts[p]}
                          </td>
                        ))}
                        <td className="num">
                          <strong>{total}</strong>
                        </td>
                        {verified && <td className="num">{ok}</td>}
                        <td>{formatDate(s.updatedAt)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </Table>
            </TableWrap>
          </>
        )}

        {student && (
          <Panel style={{ marginTop: "1.5rem" }} aria-label="Student details">
            <h2 style={{ marginTop: 0 }}>{student.name}</h2>
            <Muted>{student.email}</Muted>
            {Object.keys(student.tasks || {}).length === 0 && (
              <p>No solved tasks yet.</p>
            )}
            {Object.entries(student.tasks || {})
              .filter(([id]) => taskById[id])
              .sort(
                ([a], [b]) =>
                  taskById[a].part - taskById[b].part || a.localeCompare(b),
              )
              .map(([id, value]) => (
                <details key={id}>
                  <summary>
                    Part {taskById[id].part}: {taskById[id].title}
                    {verified &&
                      (verified[student.uid]?.[id]
                        ? " — verified"
                        : " — did not pass the re-check")}
                  </summary>
                  <Code>{value.code || "(no code stored)"}</Code>
                </details>
              ))}
          </Panel>
        )}
      </>
    )
  }

  return (
    <Layout>
      <Container>
        <Helmet title="Practice task scores" />
        <h1>Practice task scores</h1>
        {body}
      </Container>
    </Layout>
  )
}

export default TeacherPage
