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
  1: "/part-1/6-practice-tasks",
  2: "/part-2/5-practice-tasks",
  4: "/part-4/5-practice-tasks",
  5: "/part-5/7-practice-tasks",
  6: "/part-6/5-practice-tasks",
  7: "/part-7/5-practice-tasks",
}

export default tasksByPart
