// Records practice-task results for signed-in students.
//
// Students sign in with their school Microsoft account (Firebase Authentication)
// and every solved task is saved to Cloud Firestore in results/{uid}.
// The feature is off until `firebase` is filled in in course-settings.js;
// see docs/scores-setup.md. Firebase is loaded from Google's CDN only when
// the feature is on, so it adds nothing to the site when it is off.
import CourseSettings from "../../course-settings"

const FIREBASE_VERSION = "11.10.0"
const CDN = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}`
const LOCAL_PREFIX = "practice-task:"

const config = CourseSettings.firebase || {}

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
        setState({
          ready: true,
          user: user
            ? {
                uid: user.uid,
                name: user.displayName || user.email || "Student",
                email: user.email || "",
              }
            : null,
        })
        if (user) {
          syncProgress().catch((e) => setState({ error: String(e.message) }))
        }
      })
    })
    .catch((e) => setState({ ready: true, error: String(e.message || e) }))
}

export async function signIn() {
  const { auth, authLib } = await loadSdk()
  const provider = new authLib.OAuthProvider("microsoft.com")
  const params = { prompt: "select_account" }
  if (config.microsoftTenant) {
    // Only accounts of this organisation (e.g. the university) can sign in
    params.tenant = config.microsoftTenant
  }
  provider.setCustomParameters(params)
  try {
    await authLib.signInWithPopup(auth, provider)
    setState({ error: null })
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
  return (e && e.message) || "Signing in failed."
}

// ---------- Results ----------

const resultRef = ({ db, fs }, uid) => fs.doc(db, "results", uid)

// Saves one solved task. Called when all checks of a task pass.
export async function recordSolved({ taskId, part, code }) {
  if (!scoresEnabled() || !state.user) return false
  const sdk = await loadSdk()
  const { fs } = sdk
  await fs.setDoc(
    resultRef(sdk, state.user.uid),
    {
      name: state.user.name,
      email: state.user.email,
      updatedAt: fs.serverTimestamp(),
      tasks: {
        [taskId]: { part: Number(part), solvedAt: Date.now(), code },
      },
    },
    { merge: true },
  )
  return true
}

const readLocal = () => {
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
async function syncProgress() {
  const sdk = await loadSdk()
  const { fs } = sdk
  const ref = resultRef(sdk, state.user.uid)
  const snap = await fs.getDoc(ref)
  const remote = (snap.exists() && snap.data().tasks) || {}
  const local = readLocal()

  const missing = {}
  Object.entries(local).forEach(([id, value]) => {
    if (value && value.solved && !remote[id] && value.part !== undefined) {
      missing[id] = {
        part: Number(value.part),
        solvedAt: Date.now(),
        code: value.solvedCode || value.code || "",
      }
    }
  })
  if (Object.keys(missing).length > 0 || !snap.exists()) {
    await fs.setDoc(
      ref,
      {
        name: state.user.name,
        email: state.user.email,
        updatedAt: fs.serverTimestamp(),
        tasks: missing,
      },
      { merge: true },
    )
  }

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

// For the teacher page: every student's results (allowed only for the
// teacher accounts listed in firestore.rules).
export async function fetchAllResults() {
  const sdk = await loadSdk()
  const { fs, db } = sdk
  const snap = await fs.getDocs(fs.collection(db, "results"))
  return snap.docs.map((d) => ({ uid: d.id, ...d.data() }))
}
