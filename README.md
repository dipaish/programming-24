# Fundamentals of Programming – Python

Course material for the Python programming course at Laurea University of Applied Sciences, based on the University of Helsinki [Python Programming MOOC](https://programming-24.mooc.fi/).

The site is built with [Gatsby](https://www.gatsbyjs.com/) and deployed to GitHub Pages by the workflow in `.github/workflows/new.yml`.

## Running locally

The project uses Node 16 (the same version as the deployment workflow).

```bash
nvm use 16
npm ci --legacy-peer-deps
npm run develop
```

Then open <http://localhost:8000>.

## Course content

- The material is in `data/part-N/*.md`. Each page has a `path` and `title` in its front matter.
- Every part ends with a **Practice tasks** page (`data/part-N/*-practice-tasks.md`) that contains `<practice-tasks part="N"></practice-tasks>`.

## In-browser practice tasks

Students can solve the practice tasks directly on the course page: Python runs in the browser with [Pyodide](https://pyodide.org/) inside a Web Worker, so nothing needs to be installed and no server is needed. Students can also download or copy the code to work in a GitHub Codespace. Code and progress are saved in the browser's `localStorage`.

- Tasks are defined in `src/partials/PracticeTasks/tasks/partN.js`. See [the task format](src/partials/PracticeTasks/tasks/README.md).
- After editing tasks, validate them (requires Node 22+ and `python3`):

  ```bash
  node bin/check-practice-tasks.mjs
  ```

  The script runs every reference solution against its checks using the same harness as the browser, and makes sure the starter code does not already pass.
- Reference solutions are hidden from students. Set `showPracticeSolutions: true` in `course-settings.js` to show them.

The checks run in the student's own browser. When score recording is on, the teacher page can re-run every stored solution, so grades can be based on verified results.

## Python playground

Every page has a **Python** button (bottom right) that opens a panel for trying out code while reading. Every Python example in the material has a **Try it** button that loads it into the panel. Examples written for the `>>>` console run in *console mode*, which prints the value of each expression like the console does.

## Recording scores

Students can sign in with their GitHub account so that solved practice tasks are recorded in Firebase, and teachers can see and export the scores on the `/teacher` page. Several courses can share one Firebase project, each with its own `scoresCourseId` and teacher list. The feature is off until it is configured: see [docs/scores-setup.md](docs/scores-setup.md). The security rules are in [`firestore.rules`](firestore.rules).
