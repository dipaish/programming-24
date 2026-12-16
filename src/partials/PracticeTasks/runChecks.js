import { getRunner } from "./pythonRunner"
import { evaluateTest, checkRequirements } from "./checker"

// Runs every check of a task against the given code in the browser.
export async function runTaskChecks(task, code) {
  const runner = getRunner()
  const requirement = checkRequirements(task, code)
  const results = []
  for (const test of task.tests || []) {
    const result = await runner.run({
      code,
      inputs: test.input || [],
      after: test.after || "",
      setup: test.setup || task.setup || "",
      asMain: !test.after,
    })
    results.push({ test, result, verdict: evaluateTest(test, result, task) })
  }
  const allPassed = requirement.passed && results.every((r) => r.verdict.passed)
  return { results, requirement, allPassed }
}
