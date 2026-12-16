import React, { useMemo, useState } from "react"
import Helmet from "react-helmet"
import styled from "styled-components"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faGithub } from "@fortawesome/free-brands-svg-icons"
import {
  faDownload,
  faSyncAlt,
  faUserCheck,
} from "@fortawesome/free-solid-svg-icons"
import Layout from "../templates/Layout"
import Container from "../components/Container"
import useAccount from "../components/useAccount"
import { AccountButton } from "../components/AccountControls"
import {
  scoresEnabled,
  signIn,
  preloadSignIn,
  fetchAllResults,
  fetchCourse,
  saveCourseTeachers,
  lookupGithubUser,
  courseId,
} from "../services/scores"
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
    background: var(--color-surface-muted);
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

// The name the student typed in, or else their GitHub name
const nameOf = (s) => s.fullName || s.name || ""
// The GitHub name, when it is different from the typed-in name
const githubNameOf = (s) => (s.fullName && s.name !== s.fullName ? s.name : "")

const NoName = styled.small`
  color: var(--color-text-muted);
  font-style: italic;
`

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
  const [course, setCourse] = useState(null)
  const [newTeacher, setNewTeacher] = useState("")
  const [teacherMsg, setTeacherMsg] = useState(null)

  const teacherList = (c) =>
    (c.teachers || []).map((id) => ({
      id,
      username: (c.teacherNames || {})[id] || "",
    }))

  const addTeacher = async (e) => {
    e.preventDefault()
    setTeacherMsg(null)
    try {
      const user = await lookupGithubUser(newTeacher)
      const list = teacherList(course)
      if (list.some((t) => t.id === user.id)) {
        setTeacherMsg(`@${user.username} is already a teacher.`)
        return
      }
      const next = [...list, { id: user.id, username: user.username }]
      await saveCourseTeachers(next)
      setCourse(await fetchCourse())
      setNewTeacher("")
      setTeacherMsg(`Added @${user.username}.`)
    } catch (err) {
      setTeacherMsg(String(err.message || err))
    }
  }

  const removeTeacher = async (id) => {
    const list = teacherList(course).filter((t) => t.id !== id)
    try {
      await saveCourseTeachers(list)
      setCourse(await fetchCourse())
    } catch (err) {
      setTeacherMsg(String(err.message || err))
    }
  }

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const [rows, courseDoc] = await Promise.all([
        fetchAllResults(),
        fetchCourse(),
      ])
      rows.sort((a, b) => nameOf(a).localeCompare(nameOf(b)))
      setStudents(rows)
      setCourse(courseDoc || { teachers: [], teacherNames: {} })
      setVerified(null)
    } catch (e) {
      setError(
        e && e.code === "permission-denied"
          ? `Your GitHub account${
              account.user.username ? ` @${account.user.username}` : ""
            } is not a teacher of this course (${courseId}). Ask a teacher of the course or the site admin to add you.`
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
        nameOf(s).toLowerCase().includes(q) ||
        (s.name || "").toLowerCase().includes(q) ||
        (s.username || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q),
    )
  }, [students, query])

  const exportCsv = () => {
    const header = [
      "name",
      "name given by student",
      "github name",
      "github",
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
          nameOf(s),
          s.fullName ? "yes" : "no",
          s.name || "",
          s.username ? `@${s.username}` : "",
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
        <p>
          Sign in with your GitHub account to see the students' scores of this
          course (<code className="language-text">{courseId}</code>).
        </p>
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
                placeholder="Search by name, GitHub username or email"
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
                            {nameOf(s) || "(no name)"}
                          </LinkButton>
                          {!s.fullName && (
                            <NoName title="The student hasn't typed in their name yet">
                              {" "}
                              (GitHub name)
                            </NoName>
                          )}
                          <br />
                          <small>
                            {githubNameOf(s) ? `${githubNameOf(s)} · ` : ""}
                            {s.username ? `@${s.username}` : ""}
                            {s.username && s.email ? " · " : ""}
                            {s.email}
                          </small>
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

        {course && (
          <Panel style={{ marginTop: "1.5rem" }} aria-label="Teachers">
            <h2 style={{ marginTop: 0 }}>Teachers of this course</h2>
            <Muted>
              Course ID <code className="language-text">{courseId}</code>.
              Teachers can see all results of this course and add other
              teachers.
            </Muted>
            {teacherList(course).length === 0 ? (
              <p>No teachers added yet (admins always have access).</p>
            ) : (
              <ul>
                {teacherList(course).map((t) => (
                  <li key={t.id}>
                    {t.username ? `@${t.username}` : `GitHub user ${t.id}`}{" "}
                    <LinkButton
                      type="button"
                      onClick={() => removeTeacher(t.id)}
                      aria-label={`Remove ${t.username || t.id}`}
                    >
                      remove
                    </LinkButton>
                  </li>
                ))}
              </ul>
            )}
            <form onSubmit={addTeacher}>
              <Row>
                <label htmlFor="new-teacher" className="visually-hidden">
                  GitHub username of the new teacher
                </label>
                <Search
                  id="new-teacher"
                  value={newTeacher}
                  onChange={(e) => setNewTeacher(e.target.value)}
                  placeholder="GitHub username of a teacher"
                  autoComplete="off"
                />
                <AccountButton type="submit" disabled={!newTeacher.trim()}>
                  Add teacher
                </AccountButton>
              </Row>
            </form>
            {teacherMsg && <p role="status">{teacherMsg}</p>}
          </Panel>
        )}

        {student && (
          <Panel style={{ marginTop: "1.5rem" }} aria-label="Student details">
            <h2 style={{ marginTop: 0 }}>{nameOf(student)}</h2>
            <Muted>
              {githubNameOf(student)
                ? `GitHub name: ${githubNameOf(student)} · `
                : ""}
              {student.username ? `@${student.username} ` : ""}
              {student.email}
            </Muted>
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
