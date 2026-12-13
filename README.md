# DataPath Academy

A browser-based learning application for analyst roles. The supplied GitHub repository had no commits or application files at kickoff, so this is the first implementation. There was no previous course catalog, storage implementation or learner data to audit.

## Run locally

Use Node.js 22.13 or newer.

```sh
npm ci
npm run build
npm run dev
```

Open http://localhost:3000. Run `npm test` for curriculum and storage checks and `npm run test:browser` for desktop and mobile flows. Browser tests use `CHROMIUM_PATH`, system Chromium if available, or Playwright Chromium from `npx playwright install chromium`.

Netlify can build the static app with the checked-in `netlify.toml` configuration. Production output goes to `dist/`. The app uses hash routes, so direct lesson links work on static hosting. The build packages the browser runtimes with the static site. The labs run in browser workers and need no external service. Playwright is a development dependency.

## Architecture and coverage

- `src/catalog.js` defines 11 career choices, the skill dictionary, six courses with five topics each, 30 lesson checks and 30 adaptive practice sets, eight interview questions and four guided projects. Stable IDs are shared across roles and activities. Role defaults are editable product configuration and vary from actual job requirements.
- `src/core.js` assigns priorities, promotes prerequisites, orders eligible lessons, budgets sessions, calculates required-lesson completion and derives revision from actual answers. A seven-day interval applies after a correct answer. Incorrect latest answers become due immediately. Formulas, SQL, DAX and general-purpose programming have separate catalog entries.
- `src/app.js` renders onboarding, path overview, the library, activities and settings. Career settings recalculate additions, removals and the next lesson without deleting activity. Placement uses an optional set of foundation questions and never grants completion.
- Version 8 local storage uses the key `datapath-academy`. A defined version 1 import shape uses the same envelope and accepts `progress.completedLessons`. Versions 1 through 7 migrate without losing existing lesson and practice progress. Import validates IDs and record types. This compatibility fixture represents a documented format, since no previous app existed. Import is a confirmed replace operation. Files remain on-device. Export before clearing browser storage or switching devices.
- Job descriptions stay in memory. Saved preferences retain only the reviewed matches and corrections. Matching uses aliases and section cues. It can miss unlisted terms, negation, merged requirements and nuanced priorities. Unknown skills can be added during review and appear as “Not currently covered.”
- Path progress measures completed required lessons for the active configuration. Individual course progress, recorded practice accuracy, interview self-assessment and overall activity are separate. Optional lessons do not lower required-path completion. Coverage and completion are not employability predictions.

## 50-day analyst journey

Home starts or resumes a fixed 50-day sequence. The same schedule is available from My Learning. Each assignment plans 10 minutes for context, 35 for the practical work, and 15 for verification and reflection. There is no timer or calendar lock. Learners submit a numeric result and save their own work notes to unlock the next day. Checks confirm the submitted result and do not evaluate an external workbook, SQL file, or report.

Ten chapters each provide five assignments and a downloadable practice dataset. The course starts with data grain and data quality, then covers Excel, Power Query, SQL, Python, analysis and experiments, Power BI, process improvement, and a capstone. Supporting activities link to the course library, browser labs and Case Lab. Some assignments require a spreadsheet, SQLite or Python environment, Power Query, or Power BI Desktop. Power BI Service verification depends on access to a workspace.

Completed days and work notes are saved with the browser-local learner record and backups. In-progress day notes are kept per tab across navigation and reload. Learner actions read the latest saved state and use browser Web Locks when available to serialize writes between tabs. Existing lesson and practice progress migrates independently. The old study-time preference is no longer used.

## Lesson structure and topic checks

Course contents list the sections and practice exercise for each topic. Each lesson includes named sections, a worked example and a three-question topic check. A learner must answer every question correctly to complete the topic. A second miss on one question locks the check until the learner returns to that lesson and selects Retake topic check. A retake starts at the first question. The app saves the current question, missed attempt count and review state across reloads. Older completion records carry over. Standalone practice exercises remain available for review.

The SQL course progresses from filtering and aggregation to joins, common table expressions, window functions and conditional totals. The worked SQL examples share a downloadable SQLite dataset.

## Hands-on labs and adaptive topic practice

- Each course has five topics. Each topic has a three-question completion check and three distinct Practice questions at foundation, applied, and challenge levels. Practice starts from the learner’s selected level, moves up on a correct response, and moves down after a miss. Practice tiers persist by topic. Questions repeat once a learner exhausts the available tiers.
- Excel, SQL, and Python each have four runnable tasks based on a sales export. The Excel lab evaluates supported Excel-compatible formulas against a fixed dataset and offers an .xlsx workbook for Microsoft Excel. The SQL lab runs SQLite SELECT queries and compares the result rows. The Python lab runs Python with Pyodide and checks printed output. It includes the sample file in the worker’s filesystem.
- Lab assets load on demand from the same host. Each run starts a worker, has a 25-second limit, and uses in-memory sample data. Successful runs count as learning activity. Lab answers and code are kept separate from course completion checks. The engine and dependency licenses are included in the published build. The Python runtime source is at https://github.com/pyodide/pyodide/tree/0.29.3.

## Unlimited mixed practice

Mixed Practice has no question limit. It alternates recommended topics, mistakes to revisit when available, and material from the wider curriculum. It avoids topics seen in the previous six questions and uses the same per-topic difficulty state as standalone practice. Correct responses raise the next difficulty for that topic and misses lower it. Many exercises generate new numerical inputs; authored concept questions can recur as review. The mode records total and correct answers and can resume after reload. Daily 10, Topic Mastery, and lesson checks remain distinct.

## Daily practice and topic mastery

Practice includes 45 questions with explanations across Excel, SQL and Reporting. Each topic has three levels with five questions per level. Correct answers across Daily 10 and Topic Mastery count toward unlocking the next level. Mastery and daily practice leave course completion records independent.

Daily 10 draws from the learner’s unlocked levels. It prioritizes up to two mistakes, up to five questions from the current focus topic, and up to three previously answered questions from other topics, then fills any remaining slots. The role’s existing practice path supplies the topic ordering. The current set and score are saved in browser storage after the first answer, and the date uses the learner’s device timezone. Questions can recur as review. This is a rotating bank of 45 questions, with no fixed 50- or 60-day sequence.

## Achievements

Milestones derive from local lesson completions, mastery, activity, interview outcomes, projects and the best completed Daily 10 score. The best score is saved across days. Migration can recover a perfect score from the last Daily 10 stored by version 3. Earlier daily sets were not retained. Progress and milestones transfer with a DataPath backup.

## Case Lab

Six four-step cases give learners simulated business data and an assignment. The cases cover SQL filtering and joins, weighted KPIs, inventory, reporting quality and campaign analysis. Decisions and calculations have answer checks and explanations. Written recommendations have an example for self-review. SQL examples are walkthroughs. Case responses, including written notes, stay in the browser and transfer with a DataPath backup.

## Content limits

The catalog is introductory. Excel, Power Query, SQL, Power BI and Python include walkthroughs and browser knowledge checks. The Excel lab covers supported formulas and supplies a workbook for desktop Excel. Power BI lessons guide work in Power BI Desktop or Power BI Service. Guided projects supply briefs, starter CSVs and completion tracking. The learner uses their own tools to produce the work and self-assesses completion.

The initial projects cover daily sales reporting, e-commerce sales, a business requirements document and a Power BI sales dashboard. Further project work includes attendance, inventory and monthly performance reporting, customer retention, finance and dedicated DAX projects, plus requirements simulations and standalone user story projects. The full interview bank covers technical, practical, business, communication, HR and project discussion prompts. More role-specific questions, exercises and advanced modules are future content work.

Software runs without sign-in or telemetry. Progress is browser-local, so separate profiles do not synchronize. Simultaneously editing progress in multiple tabs can cause the last save to win. Browser checks cover Chromium at desktop and mobile widths.

## Test checkout

See [Razorpay test checkout](payments/README.md) for the ₹21, 60-day access flow and test setup.
