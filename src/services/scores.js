// Records practice-task results for signed-in students.
//
// Students sign in with their GitHub account (Firebase Authentication) and
// every solved task is saved to Cloud Firestore in
//   courses/{courseId}/results/{uid}
// so several courses can share one Firebase project. Each course document
//   courses/{courseId}  { name, teachers: [GitHub user IDs] }
// lists the teachers who may see that course's results.
//
// The feature is off until `firebase` is filled in in course-settings.js;
// see docs/scores-setup.md. Firebase is loaded from Google's CDN only when
// the feature is on, so it adds nothing to the site when it is off.
import CourseSettings from "../../course-settings"
import { taskById, withCurrentIds } from "../partials/PracticeTasks/tasks"
import { migrateSavedIds } from "../partials/PracticeTasks/savedTasks"

const FIREBASE_VERSION = "11.10.0"
const CDN = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}`
const LOCAL_PREFIX = "practice-task:"

const config = CourseSettings.firebase || {}
export const courseId = CourseSettings.scoresCourseId || "default"

export const scoresEnabled = () =>
  typeof window !== "undefined" && !!(config.apiKey && config.projectId)

let sdkPromise = null
let state = { user: null, ready: false, error: null }
const listeners = new Set()

const setState = (patch) => {
  state = { ...state, ...patch }
  listeners.forEach((cb) => cb(state))
}

export const getAccountState = () => state

export function subscribeAccount(cb) {
  listeners.add(cb)
  cb(state)
  init()
  return () => listeners.delete(cb)
}

function loadSdk() {
  if (!sdkPromise) {
    sdkPromise = Promise.all([
      import(/* webpackIgnore: true */ `${CDN}/firebase-app.js`),
      import(/* webpackIgnore: true */ `${CDN}/firebase-auth.js`),
      import(/* webpackIgnore: true */ `${CDN}/firebase-firestore.js`),
    ]).then(([app, auth, firestore]) => {
      const firebaseApp = app.initializeApp({
        apiKey: config.apiKey,
        authDomain: config.authDomain,
        projectId: config.projectId,
        appId: config.appId,
      })
      return {
        auth: auth.getAuth(firebaseApp),
        authLib: auth,
        db: firestore.getFirestore(firebaseApp),
        fs: firestore,
      }
    })
  }
  return sdkPromise
}

const USERNAME_KEY = "github-username:"

const githubIdOf = (user) => {
  const info = (user.providerData || []).find(
    (p) => p.providerId === "github.com",
  )
  return info ? String(info.uid) : ""
}

const toAccount = (user) => {
  const githubId = githubIdOf(user)
  let username = ""
  try {
    username = window.localStorage.getItem(USERNAME_KEY + user.uid) || ""
  } catch (e) {
    username = ""
  }
  return {
    uid: user.uid,
    githubId,
    username,
    name: user.displayName || username || "Student",
    email: user.email || "",
  }
}

let initialised = false
function init() {
  if (initialised || !scoresEnabled()) {
    if (!scoresEnabled()) setState({ ready: true })
    return
  }
  initialised = true
  loadSdk()
    .then(({ auth, authLib }) => {
      authLib.onAuthStateChanged(auth, (user) => {
        setState({ ready: true, user: user ? toAccount(user) : null })
        // Sync once per browser session (not on every page load), so the
        // database is used as little as possible
        if (user && !syncedThisSession(user.uid)) {
          syncProgress().catch((e) => setState({ error: String(e.message) }))
        }
      })
    })
    .catch((e) => setState({ ready: true, error: String(e.message || e) }))
}

export async function signIn() {
  const { auth, authLib } = await loadSdk()
  const provider = new authLib.GithubAuthProvider()
  provider.setCustomParameters({ allow_signup: "true" })
  try {
    const result = await authLib.signInWithPopup(auth, provider)
    // The GitHub username is only available right after signing in
    const info = authLib.getAdditionalUserInfo(result)
    if (info && info.username) {
      try {
        window.localStorage.setItem(
          USERNAME_KEY + result.user.uid,
          info.username,
        )
      } catch (e) {
        // storage unavailable
      }
      setState({ user: toAccount(result.user), error: null })
      syncProgress().catch(() => {})
    } else {
      setState({ error: null })
    }
  } catch (e) {
    if (e && e.code === "auth/popup-closed-by-user") return
    setState({ error: friendlyError(e) })
    throw e
  }
}

export async function signOut() {
  const { auth, authLib } = await loadSdk()
  await authLib.signOut(auth)
}

function friendlyError(e) {
  const code = (e && e.code) || ""
  if (code === "auth/popup-blocked") {
    return "The sign-in window was blocked. Allow pop-ups for this site and try again."
  }
  if (code === "auth/unauthorized-domain") {
    return "Sign-in is not set up for this web address yet. Please tell your teacher."
  }
  if (code === "auth/account-exists-with-different-credential") {
    return "This email address is already used by another sign-in method."
  }
  return (e && e.message) || "Signing in failed."
}

// ---------- Results ----------

const resultRef = ({ db, fs }, uid) =>
  fs.doc(db, "courses", courseId, "results", uid)

const profileFields = (fs) => {
  const fields = {
    name: state.user.name,
    email: state.user.email,
    githubId: state.user.githubId,
    updatedAt: fs.serverTimestamp(),
  }
  if (state.user.username) fields.username = state.user.username
  return fields
}

// Saves one solved task. Called when all checks of a task pass.
export async function recordSolved({ taskId, part, code }) {
  if (!scoresEnabled() || !state.user) return false
  const sdk = await loadSdk()
  const { fs } = sdk
  await fs.setDoc(
    resultRef(sdk, state.user.uid),
    {
      ...profileFields(fs),
      tasks: {
        [taskId]: { part: Number(part), solvedAt: Date.now(), code },
      },
    },
    { merge: true },
  )
  return true
}

const readLocal = () => {
  migrateSavedIds()
  const out = {}
  for (let i = 0; i < window.localStorage.length; i++) {
    const key = window.localStorage.key(i)
    if (key && key.startsWith(LOCAL_PREFIX)) {
      try {
        out[key.slice(LOCAL_PREFIX.length)] = JSON.parse(
          window.localStorage.getItem(key),
        )
      } catch (e) {
        // ignore broken entries
      }
    }
  }
  return out
}

// After signing in: tasks solved in this browser before signing in are saved
// to the account, and tasks solved on another device are marked solved here.
const SYNC_KEY = "scores-synced:"

function syncedThisSession(uid) {
  try {
    return window.sessionStorage.getItem(SYNC_KEY + uid) === "1"
  } catch (e) {
    return false
  }
}

function markSynced(uid) {
  try {
    window.sessionStorage.setItem(SYNC_KEY + uid, "1")
  } catch (e) {
    // storage unavailable: the next page load syncs again
  }
}

async function syncProgress() {
  const sdk = await loadSdk()
  const { fs } = sdk
  const ref = resultRef(sdk, state.user.uid)
  const snap = await fs.getDoc(ref)
  // Results saved under old task ids count for the task's current id
  const remote = withCurrentIds(snap.exists() && snap.data().tasks)
  const local = readLocal()

  const missing = {}
  Object.entries(local).forEach(([id, value]) => {
    const task = taskById[id]
    const part = task ? task.part : value && value.part
    if (value && value.solved && !remote[id] && part !== undefined) {
      missing[id] = {
        part: Number(part),
        solvedAt: Date.now(),
        code: value.solvedCode || value.code || "",
      }
    }
  })
  // Write only when something changed: a new record, tasks to add, or a
  // changed name or GitHub username. (An empty map in a merge would replace
  // all saved tasks, so the tasks field is only sent when there is
  // something to add.)
  const saved = snap.exists() ? snap.data() : {}
  const hasMissing = Object.keys(missing).length > 0
  const profileChanged =
    saved.name !== state.user.name ||
    (saved.email || "") !== state.user.email ||
    (state.user.username && saved.username !== state.user.username)
  if (!snap.exists() || hasMissing || profileChanged) {
    const update = { ...profileFields(fs) }
    if (!snap.exists() || hasMissing) update.tasks = missing
    await fs.setDoc(ref, update, { merge: true })
  }
  markSynced(state.user.uid)

  let changed = false
  Object.entries(remote).forEach(([id, value]) => {
    const current = local[id] || {}
    if (!current.solved) {
      window.localStorage.setItem(
        LOCAL_PREFIX + id,
        JSON.stringify({
          ...current,
          solved: true,
          part: value.part,
          code: current.code || value.code,
          solvedCode: value.code,
        }),
      )
      changed = true
    }
  })
  if (changed) {
    window.dispatchEvent(new Event("practice-progress-synced"))
  }
}

// The signed-in student's own saved results ({ tasks: {...} } or null)
export async function fetchMyResults() {
  if (!scoresEnabled() || !state.user) return null
  const sdk = await loadSdk()
  const snap = await sdk.fs.getDoc(resultRef(sdk, state.user.uid))
  if (!snap.exists()) return null
  const data = snap.data()
  return { ...data, tasks: withCurrentIds(data.tasks) }
}

// ---------- Teacher functions ----------
// Allowed only for the course's teachers and the admins in firestore.rules.

export async function fetchAllResults() {
  const sdk = await loadSdk()
  const { fs, db } = sdk
  const snap = await fs.getDocs(
    fs.collection(db, "courses", courseId, "results"),
  )
  return snap.docs.map((d) => {
    const data = d.data()
    return { uid: d.id, ...data, tasks: withCurrentIds(data.tasks) }
  })
}

export async function fetchCourse() {
  const sdk = await loadSdk()
  const { fs, db } = sdk
  const snap = await fs.getDoc(fs.doc(db, "courses", courseId))
  return snap.exists() ? snap.data() : null
}

// teachers: [{ id: "GitHub user ID", username: "login" }]
export async function saveCourseTeachers(teachers) {
  const sdk = await loadSdk()
  const { fs, db } = sdk
  await fs.setDoc(
    fs.doc(db, "courses", courseId),
    {
      name: CourseSettings.subtitle || courseId,
      teachers: teachers.map((t) => String(t.id)),
      teacherNames: Object.fromEntries(
        teachers.map((t) => [String(t.id), t.username || ""]),
      ),
      updatedAt: fs.serverTimestamp(),
    },
    { merge: true },
  )
}

// Looks up a GitHub user by username (public GitHub API)
export async function lookupGithubUser(username) {
  const res = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username.trim())}`,
  )
  if (res.status === 404) throw new Error(`GitHub user "${username}" not found`)
  if (!res.ok) throw new Error(`GitHub lookup failed (${res.status})`)
  const data = await res.json()
  return { id: String(data.id), username: data.login, name: data.name || "" }
}
