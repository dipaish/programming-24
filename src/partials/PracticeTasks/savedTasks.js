// Practice-task progress saved in this browser (localStorage), one entry per
// task: "practice-task:<task id>" -> { code, solved, solvedCode, part }.
import { currentTaskId, taskById } from "./tasks"

export const STORAGE_PREFIX = "practice-task:"

let migrated = false

// Moves entries saved under an old task id (from before the parts were
// renumbered) to the task's current id. Runs once per page load.
export const migrateSavedIds = () => {
  if (migrated || typeof window === "undefined") return
  migrated = true
  try {
    const storage = window.localStorage
    const keys = []
    for (let i = 0; i < storage.length; i++) keys.push(storage.key(i))
    keys
      .filter((key) => key && key.startsWith(STORAGE_PREFIX))
      .forEach((key) => {
        const id = key.slice(STORAGE_PREFIX.length)
        const current = currentTaskId(id)
        if (current === id) return
        const newKey = STORAGE_PREFIX + current
        const old = JSON.parse(storage.getItem(key)) || {}
        const existing = JSON.parse(storage.getItem(newKey)) || {}
        // Keep the newer code, but never lose a solved task
        storage.setItem(
          newKey,
          JSON.stringify({
            ...old,
            ...existing,
            solved: !!(existing.solved || old.solved),
            solvedCode: existing.solvedCode || old.solvedCode,
            part: taskById[current].part,
          }),
        )
        storage.removeItem(key)
      })
  } catch (e) {
    // storage unavailable or a broken entry: leave the entries as they are
  }
}

export const loadSaved = (id) => {
  migrateSavedIds()
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_PREFIX + id)) || {}
  } catch (e) {
    return {}
  }
}
