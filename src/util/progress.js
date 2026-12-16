// What a student has done: the pages they have read, the last page (for
// "Continue where you left off") and their solved practice tasks. It is kept
// in this browser, and for a signed-in student also in their account, so it
// follows them to other devices (see src/services/scores.js).
import { useEffect, useState } from "react"
import {
  STORAGE_PREFIX,
  migrateSavedIds,
} from "../partials/PracticeTasks/savedTasks"
import {
  PROGRESS_EVENT,
  normalizePath,
  notifyProgressChange,
  readVisited,
  writeVisited,
  readLast,
  writeLast,
} from "./readingStore"
import { recordReading } from "../services/scores"

export { normalizePath, notifyProgressChange }

export const markVisited = (path, title) => {
  if (typeof window === "undefined") return
  const p = normalizePath(path)
  const visited = readVisited()
  if (!visited.includes(p)) writeVisited([...visited, p])
  const last = { path: p, title, at: Date.now() }
  writeLast(last)
  notifyProgressChange()
  // Also in the student's account, if they are signed in
  recordReading(last).catch(() => {})
}

const solvedByPart = () => {
  migrateSavedIds()
  const out = {}
  try {
    const storage = window.localStorage
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i)
      if (!key || !key.startsWith(STORAGE_PREFIX)) continue
      const entry = JSON.parse(storage.getItem(key)) || {}
      if (entry.solved && entry.part) {
        out[entry.part] = (out[entry.part] || 0) + 1
      }
    }
  } catch (e) {
    // a broken entry: count what could be read
  }
  return out
}

const snapshot = () => ({
  ready: true,
  visited: new Set(readVisited()),
  last: readLast(),
  solved: solvedByPart(),
})

const empty = { ready: false, visited: new Set(), last: null, solved: {} }

// Progress that updates when a page is opened or a task is solved, also in
// other tabs. Empty during the server render, so the HTML is the same for
// everyone; the real values appear right after the page loads.
export function useProgress() {
  const [progress, setProgress] = useState(empty)
  useEffect(() => {
    const update = () => setProgress(snapshot())
    update()
    // Also when signing in brings progress from the account
    const events = [PROGRESS_EVENT, "storage", "practice-progress-synced"]
    events.forEach((e) => window.addEventListener(e, update))
    return () => events.forEach((e) => window.removeEventListener(e, update))
  }, [])
  return progress
}
