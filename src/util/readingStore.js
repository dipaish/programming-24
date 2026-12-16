// Reading progress saved in this browser (localStorage):
//   "visited-pages": ["/part-1/1-introduction", ...]  pages the student opened
//   "last-page": { path, title, at }                   the last page read
// When the student signs in, src/services/scores.js keeps the same data in
// their account, so it follows them to other devices.

export const VISITED_KEY = "visited-pages"
export const LAST_KEY = "last-page"
export const PROGRESS_EVENT = "course-progress-change"

// Paths are compared without a trailing slash
export const normalizePath = (path) => (path || "").replace(/\/+$/, "") || "/"

const read = (key, fallback) => {
  try {
    const value = JSON.parse(window.localStorage.getItem(key))
    return value === null ? fallback : value
  } catch (e) {
    return fallback
  }
}

const write = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    // storage unavailable (private mode): progress is not kept here
  }
}

export const readVisited = () => {
  const value = read(VISITED_KEY, [])
  return Array.isArray(value) ? value : []
}
export const writeVisited = (paths) => write(VISITED_KEY, [...new Set(paths)])
export const readLast = () => read(LAST_KEY, null)
export const writeLast = (last) => write(LAST_KEY, last)

export const notifyProgressChange = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(PROGRESS_EVENT))
  }
}

// In the database a page is a map key, and keys can't contain "/":
// "/part-1/1-introduction" <-> "part-1~1-introduction"
export const pathToKey = (path) =>
  normalizePath(path).replace(/^\//, "").replace(/\//g, "~") || "~"
export const keyToPath = (key) =>
  key === "~" ? "/" : `/${key.replace(/~/g, "/")}`
