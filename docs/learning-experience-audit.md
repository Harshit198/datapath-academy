# DataPath Academy learning experience milestone

## 1. Audit findings

- The public app is a static JavaScript single-page application. It has 6 course categories, 30 catalog lessons, 11 role profiles, 50 sequential journey assignments, 60 runnable lab tasks, and 4 project briefs.
- GitHub Pages serves the public beta. The checkout branches are separate from the public application. This review did not alter authentication, Razorpay, billing settings, permissions, or checkout records.
- Existing code already supported role-aware prerequisite ordering, an interactive spreadsheet/SQL/Python runner, role settings, case labs, projects, bookmarks, adaptive review, feedback, backup import/export and responsive navigation.
- The dashboard sent beginners straight to a large sales report. They could open hints for SUMIF, but the path did not offer a sequence from cell addresses through arithmetic and conditional aggregation before that assignment.
- The 50-day journey was presented like a single required path. Role selection organised lessons, but study time was fixed and had no clear relationship with assessment, revision and flex time.
- Saved data supported completed lessons and work, but several inputs were stored only in the current session. The general revision list did not show workshop-specific mistakes or explain assisted versus independent work.
- Power BI still depends on the actual tool. Most catalog checks use questions, and live programme-wide retention, independent transfer and time-to-completion are unmeasured.

## 2. Product decisions

- P0 is a full beginner spreadsheet experience. The sequence starts with selecting paid orders and ends with a formula-checked independent report on a different export.
- Learners can open the original assignment directly. Preparation appears before the beginner’s default dashboard entry and is not a universal prerequisite lock.
- A study calendar reserves 40 core sessions, six project or assessment sessions, four revision sessions and ten flex days. Access duration is a product-policy concept and is separate from the 50-day journey or the actual time a learner needs.
- Planning estimates distinguish explanation, guided and independent time. Longer topics consume more of the budget. Profiles with less time get a smaller prerequisite-safe scope. Optional topics remain in the library.
- Keep the existing worker execution and semantic checks. The original and transfer reports run formulas against their own data and a changed copy.

## 3. Implemented features

- Interactive store-order preview during onboarding, short explanations of all roles, and optional daily time and workshop language preferences. The existing skip flow is still available.
- Twelve spreadsheet activities with a dependency graph, a clickable practice sheet, live arithmetic preview, a formula argument builder, contextual hints and local autosave.
- Store-report feedback identifies when the learner totals every recorded amount. The transfer test accepts alternative formulas with correct results across both datasets. Evidence stores the latest outcome, attempt count and assistance state separately from completion of the original report.
- Study planner with five daily time budgets, capacity-aware role recommendations, visible optional work, coverage gaps and a return-after-break suggestion.
- Subject-level Learn from scratch, Quick learn and Practice only modes. Excel applies these to its workshop activity recommendations, while the foundation guides adapt the presentation for Excel, SQL and Python.
- Catalog lesson help, browser-local reference notes, a searchable personal notes view, and an exportable workshop notebook with attempts and examples.

## 4. Curriculum delivered

| Workshop sequence | What the learner does |
| --- | --- |
| Paid orders, cells, addition, SUM | Identifies eligible rows, selects a cell in a table, changes an input, and runs formulas |
| Conditions, SUMIF, COUNTIF, average | Explains the filter, builds arguments, separates count from sum, and handles zero paid orders |
| Report, changed data, handoff, transfer | Builds the existing report, predicts change, saves a handoff, and solves a reordered dataset |

The existing SQL and Python visual guides, Gen AI exercise, 50-day course, 60 runnable labs, project briefs and reviews remain available.

## 5. Screens and workflows

Onboarding preview; dashboard beginner entry; workshop map and activities; Day 1 report and handoff; My Learning plan and role-specific topics; foundation guides with study modes; Revision and personal notes; Settings for daily time and language.

## 6. Persistence and migration

Existing version-8 backups stay readable. New optional profile fields store time, workshop language and per-subject modes. New workshop evidence defaults to an empty object when absent. Existing journey and lab records are retained. Day 1 inputs can reopen old session drafts and move to durable browser storage on edit. Drafts and reference notes are browser-local; only progress fields and workshop evidence are included in the existing backup export. Workshop notes also have a text export. There is no database, authentication, payment, or production migration in this milestone.

## 7. Role workload estimates

Core minutes below use catalog minutes for explanation, half of that time with an eight-minute minimum for guided practice, and 60% with a ten-minute minimum for independent work. Optional minutes cover additional catalog lessons on the role path. Topic counts in the five daily time columns are fitted against 40 sessions. Projects and revision have separate calendar allocations. These are estimates, not learner-tested timings.

| Role | Required topics | Explanation min | Guided min | Independent min | Full core hours | Optional min | Topics at 15 min | 30 min | 45 min | 60 min | 90 min | Uncovered role skills |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Data Analyst | 14 | 275 | 144 | 175 | 9.9 | 89 | 14 | 14 | 14 | 14 | 14 | 0 |
| MIS Executive | 8 | 126 | 68 | 84 | 4.6 | 146 | 8 | 8 | 8 | 8 | 8 | 0 |
| MIS Analyst | 8 | 126 | 68 | 84 | 4.6 | 146 | 8 | 8 | 8 | 8 | 8 | 0 |
| Reporting Analyst | 11 | 193 | 102 | 124 | 7.0 | 51 | 11 | 11 | 11 | 11 | 11 | 0 |
| Business Analyst | 7 | 116 | 63 | 77 | 4.3 | 254 | 7 | 7 | 7 | 7 | 7 | 0 |
| Associate Analyst | 6 | 96 | 53 | 65 | 3.6 | 131 | 6 | 6 | 6 | 6 | 6 | 0 |
| Junior Data Analyst | 8 | 140 | 75 | 92 | 5.1 | 276 | 8 | 8 | 8 | 8 | 8 | 0 |
| Power BI Analyst | 10 | 173 | 92 | 112 | 6.3 | 51 | 10 | 10 | 10 | 10 | 10 | 0 |
| Operations Analyst | 5 | 76 | 43 | 53 | 2.9 | 180 | 5 | 5 | 5 | 5 | 5 | 0 |
| Data Visualization Analyst | 7 | 117 | 64 | 78 | 4.3 | 51 | 7 | 7 | 7 | 7 | 7 | 0 |
| Not sure yet | 4 | 58 | 34 | 42 | 2.2 | 169 | 4 | 4 | 4 | 4 | 4 | 0 |

Project allocation at 15, 30, 45, 60 and 90 minutes per session is 90, 180, 270, 360 and 540 minutes, respectively. Revision allocation is 60, 120, 180, 240 and 360 minutes. The ten flex days carry no required workload. Plans offer a route through the selected role topics; they are not evidence of job readiness.

## 8. Verification

- Use `npm run build`, `npm test` `npm run test:browser`, and `npm run test:workshop` for the repository suite.
- The planner tests every role at every supported time budget and validates prerequisites and backup compatibility.
- The workshop dependency graph is checked for unique IDs and valid teaching order. The browser suite exercises the existing free learning routes and the new onboarding route.
- The focused browser walkthrough covers all twelve activities, a repeated-error hint, resume after reload, a different valid formula on the transfer dataset, the 15-minute plan, language selection, the notebook and tablet layout. It is browser automation, not user research.
- No paid learner checkout, live charge, retention metric, elapsed three-week user absence, or production rollout was tested. No analytics values were fabricated.

## 9. Remaining curriculum and implementation checklist

- [x] P0 audit, guided spreadsheet workshop, practical report, transfer, progress evidence, contextual help and autosave.
- [x] P0 time-based role plan, browser-local notes, prerequisite validation and phase-one regression checks.
- [x] P1 build and check six SQL JOIN activities and six Python file-handling activities. Each runnable task checks both practice data and changed data.
- [ ] P1 expand the Python loop curriculum beyond CSV processing. Add digital literacy, analytics math and accurate Power BI activity sequences.
- [ ] P1 complete a lesson-by-lesson audit of remaining explanations and difficulty jumps. Add missing examples on null handling, mixed-type CSV values, date logic, weighted averages, and filter context. Add guided and unseen independent practice where the catalogue currently relies on quizzes.
- [ ] P1 schedule project milestones per role and verify prerequisite availability before each independently graded task. Broaden dynamic scenarios to vary schema, missing data and business rules with fixture-based validation.
- [ ] P1 expand the revision notebook to keep attempt histories and adapt the next review interval to recall performance. Add reference tagging and exportable lecture notes. Expand Hinglish beyond the workshop and verify it with actual learners.
- [ ] P2 add diagnostics with an unfamiliar option, a deeper simulated workplace and portfolio rubrics. Distinguish provisional help from verified independent completion across the whole platform.
- [ ] P2 conduct moderated beginner, returning and limited-time learner sessions; measure where help is needed and calibrate estimates. Review paid value, entitlement tests and any future gated release separately.
- [ ] P2 consider optional tutoring or private learning analytics only after requirements and privacy choices are established. The current help uses authored explanations.

The next curriculum priorities are digital literacy, analytics maths and Power BI exercises. The guided SQL and Python workshops cover the main joins and file-handling workflows.
