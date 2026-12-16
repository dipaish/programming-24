# Fundamentals of Programming – Python

Course material for the Python programming course at Laurea University of Applied Sciences. The live site is at <https://dipaish.github.io/programming-24/>.

The material is adapted from the University of Helsinki [Python Programming MOOC](https://programming-25.mooc.fi/), but this repository is maintained on its own and does not follow the original any more.

## Course structure

| Part | Topic | Practice tasks |
| ---- | ----- | -------------- |
| 1 | Introduction, coding with AI tools, getting started, syntax, output, comments, variables, data types, input, operators, if statements | in the browser |
| 2 | Expressions and functions, debugging, if-elif-else, logical operators, while loops | in the browser |
| 3 | Version control: Git, VS Code, Copilot | a checklist |
| 4 | Loops with conditions, strings, more loops, functions | in the browser |
| 5 | VS Code, print formatting, lists, definite iteration | in the browser |
| 6 | More lists, dictionaries, tuples | in the browser |
| 7 | Files, errors and handling them | in the browser |

Each part is a folder `data/part-N/`. Its `index.md` is the part's front page and every other `.md` file is a section. The sections are sorted by the number at the start of their path (`/part-1/10-operators` comes after `/part-1/9-user-input`).

When a page moves to a new address, add the old address to `movedPages` in `gatsby-node.js`. The old address then forwards to the new one, so bookmarks and links keep working.

## Running locally

You need **Node 24** (LTS) and npm. Gatsby 5, which builds the site, supports Node 18–25 but not Node 26 yet. The version is in `.nvmrc`, so with [nvm](https://github.com/nvm-sh/nvm):

```bash
nvm install
npm ci
npm run develop
```

Then open <http://localhost:8000>.

| Command | What it does |
| ------- | ------------ |
| `npm run develop` | Development server with live reload |
| `npm run build` | Builds the site into `public/`, with the `/programming-24` path prefix used on GitHub Pages |
| `npm run serve` | Serves the built site at <http://localhost:9000/programming-24/> |
| `npm run clean` | Removes the build cache (try this if the dev server shows old content) |
| `npm run check-tasks` | Checks every in-browser practice task (needs `python3`) |
| `npm run format` | Formats the code in `src/` with Prettier (also checked before each commit) |

## Writing material

Every page starts with front matter:

```yaml
---
path: "/part-4/2-working-with-strings"
title: "Working with strings"
hidden: false
---
```

| Field | Meaning |
| ----- | ------- |
| `path` | The page's address. Links between pages use it, for example `[strings](/part-4/2-working-with-strings)`. |
| `title` | Page title, also shown in the sidebar. A part's title is "Part N - Topic", for example `Part 3 - Version Control` |
| `description` | One sentence about a part, shown on its front page and in the course map on the home page (only in a part's `index.md`) |
| `hidden` | `true` leaves the page out of the live site (it still shows in `npm run develop`) |
| `overview` | `true` for a part's front page (`index.md`) |
| `information_page` | `true` for pages outside the parts, such as the FAQ |
| `sidebar_priority` | Order of the information pages in the sidebar (larger comes first) |
| `hide_in_sidebar` | `true` leaves the page out of the sidebar |

Besides Markdown, pages can use these tags:

| Tag | Use |
| --- | --- |
| `<text-box variant="hint" name="Title">…</text-box>` | A highlighted box. Variants: `hint`, `learningObjectives` |
| `<sample-output>…</sample-output>` | What a program prints |
| `<sample-data>…</sample-data>` | Example input or file contents |
| `<pages-in-this-section></pages-in-this-section>` | List of the part's sections (used in `index.md`) |
| `<table-of-contents></table-of-contents>` | List of the page's headings |
| `<practice-tasks part="N"></practice-tasks>` | The in-browser practice tasks of part N |

Every Python code block gets a **Try it** button that opens it in the Python panel. Code written for the `>>>` console runs in console mode, which prints the value of each expression.

## In-browser practice tasks

Students solve the practice tasks on the course page itself. Python runs in the browser with [Pyodide](https://pyodide.org/) in a Web Worker, so nothing needs to be installed and no server runs the code. Students can also copy or download their code and work in a GitHub Codespace. Code and progress are saved in the browser.

- The tasks are in `src/partials/PracticeTasks/tasks/partN.js`. See [the task format](src/partials/PracticeTasks/tasks/README.md).
- A task id starts with its part (`p4-countdown`). Results saved under an older id, from before the parts were renumbered, are matched to the task by its name, so task names must stay unique across all parts.
- After changing tasks, run `npm run check-tasks`. It runs every reference solution against its checks with the same harness as the browser, and makes sure the starter code does not already pass. The deploy workflow runs it too.
- Reference solutions are hidden from students. Set `showPracticeSolutions: true` in `course-settings.js` to show them.

## Points and progress

Students can sign in with their GitHub account. Their solved tasks are then saved in Firebase, and tasks solved before signing in are added to the account.

- **My progress** (`/my-progress`, in the top bar) shows the student's points and which tasks they have solved in each part. Without signing in, it shows the tasks solved in that browser.
- **Teacher page** (`/teacher`) lists every student's points per part, can re-run all stored solutions to verify them, and exports the results as CSV.

Several courses can share one Firebase project, each with its own `scoresCourseId` and teacher list. Score recording stays off until it is configured: see [docs/scores-setup.md](docs/scores-setup.md). The security rules are in [`firestore.rules`](firestore.rules).

## Deployment

Pushing to `main` builds the site and publishes it to the `gh-pages` branch ([`.github/workflows/new.yml`](.github/workflows/new.yml)). Pull requests are built and checked but not published. The build reads the Firebase web key from the `GATSBY_FIREBASE_API_KEY` repository secret.

## Code layout

| Folder | Contents |
| ------ | -------- |
| `data/` | The course material |
| `src/templates/` | Page layouts for parts, sections and information pages |
| `src/partials/` | Components behind the tags used in the material |
| `src/partials/PracticeTasks/` | Practice tasks: editor, Python runner, checker and the tasks |
| `src/components/` | Sidebar, top bar, Python panel, sign-in |
| `src/pages/` | Stand-alone pages: My progress, teacher page, 404 |
| `src/services/scores.js` | Sign-in and saving results in Firebase |
| `bin/` | Task checker and the code-style check |

## License

The course material is licensed under [Creative Commons BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed). See [license.md](license.md) for the site code's license.
