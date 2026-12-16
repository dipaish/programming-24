import part1 from "./part1"
import part2 from "./part2"
import part4 from "./part4"
import part5 from "./part5"
import part6 from "./part6"
import part7 from "./part7"

// Practice tasks done in the browser, by part. Part 3 (version control)
// has a checklist instead, written in its page.
const tasksByPart = {
  1: part1,
  2: part2,
  4: part4,
  5: part5,
  6: part6,
  7: part7,
}

// The page where each part's practice tasks are
export const practicePagePath = {
  1: "/part-1/12-practice-tasks",
  2: "/part-2/6-practice-tasks",
  4: "/part-4/5-practice-tasks",
  5: "/part-5/7-practice-tasks",
  6: "/part-6/5-practice-tasks",
  7: "/part-7/5-practice-tasks",
}

// Every task by its id, with the part it belongs to
export const taskById = {}
const taskByName = {}
Object.entries(tasksByPart).forEach(([part, tasks]) =>
  tasks.forEach((t) => {
    taskById[t.id] = { ...t, part: Number(part) }
    taskByName[t.id.replace(/^p\d+-/, "")] = taskById[t.id]
  }),
)

// A task id starts with its part number ("p4-countdown"). When the parts were
// renumbered, results saved before that kept the old id ("p3-countdown").
// Task names are unique across parts, so an old id is matched to the current
// task by its name. Ids of unknown tasks are returned as they are.
export const currentTaskId = (id) => {
  if (taskById[id]) return id
  const task = taskByName[String(id).replace(/^p\d+-/, "")]
  return task ? task.id : id
}

// A saved { taskId: result } map with current task ids and parts. A result
// saved under the current id wins over one saved under an old id.
export const withCurrentIds = (tasks) => {
  const out = {}
  const entries = Object.entries(tasks || {})
  const add = ([id, value]) => {
    const current = currentTaskId(id)
    if (out[current]) return
    const task = taskById[current]
    out[current] =
      task && value && typeof value === "object"
        ? { ...value, part: task.part }
        : value
  }
  entries.filter(([id]) => currentTaskId(id) === id).forEach(add)
  entries.filter(([id]) => currentTaskId(id) !== id).forEach(add)
  return out
}

export default tasksByPart
