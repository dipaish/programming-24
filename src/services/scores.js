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
import {
  readVisited,
  writeVisited,
  readLast,
  writeLast,
  normalizePath,
  pathToKey,
  keyToPath,
} from "../util/readingStore"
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
    // The name the student typed in themselves (see saveFullName)
    fullName: readFullName(user.uid),
  }
}

// ---------- The student's own name ----------
// A GitHub profile often has no name, or a nickname, so students type in
// their real name once. Teachers see it instead of the GitHub name.
const FULL_NAME_KEY = "full-name:"
export const FULL_NAME_MAX = 80

function readFullName(uid) {
  try {
    return window.localStorage.getItem(FULL_NAME_KEY + uid) || ""
  } catch (e) {
    return ""
  }
}

function writeFullName(uid, name) {
  try {
    window.localStorage.setItem(FULL_NAME_KEY + uid, name)
  } catch (e) {
    // storage unavailable: the name is still in the account
  }
}

export const cleanFullName = (name) =>
  (name || "").replace(/\s+/g, " ").trim().slice(0, FULL_NAME_MAX)

// Saves the name the student typed in, to this browser and their account
export async function saveFullName(name) {
  const fullName = cleanFullName(name)
  if (!state.user) throw new Error("Sign in first.")
  if (fullName.length < 2) throw new Error("Please type your full name.")
  const sdk = await loadSdk()
  const { fs } = sdk
  await fs.setDoc(
    resultRef(sdk, state.user.uid),
    { ...profileFields(fs), fullName },
    { merge: true },
  )
  writeFullName(state.user.uid, fullName)
  setState({ user: { ...state.user, fullName } })
  return fullName
}

// Firebase is loaded only for students who sign in: when they press (or
// point at) the Sign in button, or on a device where they have signed in
// before. Visitors who only read the material don't contact Firebase, and
// Firebase stores nothing in their browser.
const SIGNED_IN_KEY = `signed-in:${courseId}`

// "1": signed in on this device, "0": signed out, missing: not known yet
const signedInNote = () => {
  try {
    return window.localStorage.getItem(SIGNED_IN_KEY)
  } catch (e) {
    return "0"
  }
}

const rememberSignedIn = (signedIn) => {
  try {
    window.localStorage.setItem(SIGNED_IN_KEY, signedIn ? "1" : "0")
  } catch (e) {
    // storage unavailable: Firebase then loads only when signing in
  }
}

// Students who signed in before this note existed: Firebase's own sign-in
// storage is already in the browser. Only the names of the browser's
// databases are read; nothing is sent anywhere.
const hasOldFirebaseSession = async () => {
  try {
    if (!window.indexedDB || !window.indexedDB.databases) return false
    const dbs = await window.indexedDB.databases()
    return dbs.some((db) => db.name === "firebaseLocalStorageDb")
  } catch (e) {
    return false
  }
}

let authStarted = null
function startAuth() {
  if (!authStarted) {
    authStarted = loadSdk().then(({ auth, authLib }) => {
      authLib.onAuthStateChanged(auth, (user) => {
        rememberSignedIn(!!user)
        setState({ ready: true, user: user ? toAccount(user) : null })
        // Sync once per browser session (not on every page load), so the
        // database is used as little as possible
        if (user && !syncedThisSession(user.uid)) {
          syncProgress().catch((e) => setState({ error: String(e.message) }))
        }
      })
    })
    authStarted.catch((e) => {
      authStarted = null
      setState({ ready: true, error: String(e.message || e) })
    })
  }
  return authStarted
}

let initialised = false
function init() {
  if (initialised) return
  initialised = true
  if (!scoresEnabled()) {
    setState({ ready: true })
    return
  }
  const note = signedInNote()
  if (note === "1") {
    startAuth().catch(() => {})
  } else if (note === "0") {
    setState({ ready: true })
  } else {
    hasOldFirebaseSession().then((found) => {
      if (found) startAuth().catch(() => {})
      else setState({ ready: true })
    })
  }
}

// Starts loading Firebase a moment before the Sign in button is pressed, so
// that the sign-in window can open straight away (browsers block windows
// that open too long after the click)
export function preloadSignIn() {
  if (scoresEnabled()) startAuth().catch(() => {})
}

export async function signIn() {
  await startAuth()
  const { auth, authLib } = await loadSdk()
  // Already signed in on this device: no sign-in window needed
  if (auth.authStateReady) await auth.authStateReady()
  if (auth.currentUser) return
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
  rememberSignedIn(false)
}

function friendlyError(e) {
  const code = (e && e.code) || ""
  if (code === "auth/popup-blocked") {
    return "The sign-in window was blocked. Press Sign in again, or allow pop-ups for this site."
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

// Saves a page the student has read, and that it is now their last page.
// Fails quietly if the database rules don't allow it yet.
export async function recordReading({ path, title, at }) {
  if (!scoresEnabled() || !state.user || !syncedThisSession(state.user.uid)) {
    return false
  }
  const sdk = await loadSdk()
  const { fs } = sdk
  await fs.setDoc(
    resultRef(sdk, state.user.uid),
    {
      updatedAt: fs.serverTimestamp(),
      reading: {
        visited: { [pathToKey(path)]: at },
        last: { path: normalizePath(path), title: title || "", at },
      },
    },
    { merge: true },
  )
  return true
}

// Reading progress: pages read on either side are kept on both, and the
// newer "last page" wins.
async function syncReading(sdk, ref, saved) {
  const { fs } = sdk
  const remote = (saved && saved.reading) || {}
  const remoteVisited = Object.keys(remote.visited || {}).map(keyToPath)
  const localVisited = readVisited().map(normalizePath)
  const localLast = readLast()
  const remoteLast = remote.last && remote.last.path ? remote.last : null

  // Into this browser
  const merged = [...new Set([...localVisited, ...remoteVisited])]
  let changed = merged.length !== localVisited.length
  if (changed) writeVisited(merged)
  if (
    remoteLast &&
    (!localLast || (remoteLast.at || 0) > (localLast.at || 0))
  ) {
    writeLast(remoteLast)
    changed = true
  }

  // Into the account
  const missing = {}
  localVisited
    .filter((p) => !remoteVisited.includes(p))
    .forEach((p) => (missing[pathToKey(p)] = Date.now()))
  const lastIsNewer =
    localLast &&
    localLast.path &&
    (!remoteLast || (localLast.at || 0) > (remoteLast.at || 0))
  if (Object.keys(missing).length || lastIsNewer) {
    const reading = {}
    if (Object.keys(missing).length) reading.visited = missing
    if (lastIsNewer) {
      reading.last = {
        path: normalizePath(localLast.path),
        title: localLast.title || "",
        at: localLast.at || Date.now(),
      }
    }
    try {
      await fs.setDoc(ref, { reading }, { merge: true })
    } catch (e) {
      // the database rules don't allow reading progress yet: tasks still sync
    }
  }
  return changed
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

  if (saved.fullName && saved.fullName !== state.user.fullName) {
    writeFullName(state.user.uid, saved.fullName)
    setState({ user: { ...state.user, fullName: saved.fullName } })
  } else if (!saved.fullName && state.user.fullName) {
    await fs.setDoc(ref, { fullName: state.user.fullName }, { merge: true })
  }

  let changed = await syncReading(sdk, ref, saved)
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
