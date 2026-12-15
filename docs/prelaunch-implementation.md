# Pre-launch implementation report

**Commercial launch verdict: NOT READY.** This branch is a functional milestone for review. Production checkout, access enforcement, and curriculum depth across the full programme remain launch blockers.

## Implementation checklist

Status legend: Not started, In progress, Implemented, Verified, Blocked. Status applies to the scope of each brief section. The notes distinguish delivered work from remaining scope.

| Brief | Status | Evidence and continuation |
| --- | --- | --- |
| 01 Product vision | In progress | Anonymous workplace exercise demonstrates the direction. Carry it through all role paths. |
| 02 Learner perspectives | In progress | First-time and returning flows covered in automation. Run learner interviews across the requested segments. |
| 03 Educational principles | In progress | New concepts explain why, show an example, and check independent application. Apply to legacy lessons. |
| 04 Application audit | In progress | Prior audit documents roles and workshops. Finish route, accessibility, support, and commercial audit. |
| 05 60-day experience | In progress | Use the existing 50-day path as the baseline. Time learner sessions and allocate the remaining access days using that evidence. |
| 06 Onboarding | In progress | Preview available before setup. Test placement and recommendations with learners. |
| 07 Learning modes | In progress | Guided, independent and revision routes exist for the new concepts. Extend consistent modes to role paths. |
| 08 Foundation curriculum | In progress | Added 16 lessons and 32 cases. Expand tools, statistics and domain coverage before signing off. |
| 09 Prerequisites | In progress | New prerequisite links and contextual entry points. Audit dependency coverage across existing modules. |
| 10 Content depth and layout | In progress | New lessons pair short explanations, examples and expandable support. Apply to legacy routes. |
| 11 Teaching progression | In progress | New lessons move from explanation to worked example, guided task and transfer. Add reflection and transfer to remaining subjects. |
| 12 Day 1 | In progress | Anonymous business example and Day 1 entry work. Validate the full session length and outcomes with beginners. |
| 13 Interactive components | In progress | Duplicate detection, growth, dashboard filtering, SQL join and Python cleaning previews. Expand tool coverage. |
| 14 Curriculum breadth | In progress | Four foundation tracks added. Spreadsheet, SQL, Python and career paths need deeper sequences. |
| 15 Dynamic practice | In progress | Existing adaptive practice retained, with separate transfer and revision for new concepts. Integrate difficulty calibration. |
| 16 Mistake feedback | In progress | New cases explain expected results and retain the latest mistake. Broaden diagnosis and error history. |
| 17 Contextual help | In progress | Foundation links and hints available in context. Review coverage in older labs. |
| 18 Dashboard | In progress | Foundation and due-review links added. Check recommendation order and project visibility. |
| 19 Mastery and revision | In progress | Local review schedule uses guided, independent and delayed evidence. Validate retention and extend to legacy lessons. |
| 20 Practice formats | In progress | Guided and transfer cases supplement runnable labs. Add task variants and timed formats across tracks. |
| 21 Workplace experience | In progress | Store orders, KPIs and report filters model workplace tasks. Build multi-step briefs with deliverables. |
| 22 Projects and career readiness | Not started | Create additional assessed role projects and portfolio guidance. Existing projects remain available. |
| 23 English and Hinglish | In progress | Hinglish explanations added to studio concepts. Expand and have bilingual learners review them. |
| 24 Visual and UX transformation | In progress | Landing and foundation layouts updated. Broader audit and redesign remain. |
| 25 Learning workspace | In progress | Existing workshop layouts preserved. Verify every editor's reference visibility at phone and desktop widths. |
| 26 Evidence-based motivation | In progress | Review and retention evidence available for new concepts. Extend the model to achievements. |
| 27 Learning assistant | Not started | Optional. Contextual help is available without an AI provider. |
| 28 Public landing | Implemented | New local landing has a try-it exercise and direct paths to learning. Production publication is outside this milestone. |
| 29 Paid experience | Blocked | Release requires approved production checkout, payment reconciliation and verified 60-day entitlement enforcement. |
| 30 Content accuracy | In progress | Automated scenarios check expected answers. Instructor review is still needed. |
| 31 Technical implementation | In progress | Additive browser state, reusable view and stable fragment routes. Production settings require separate verification. |
| 32 Performance and responsiveness | In progress | Added material uses the existing bundle and no new runtime dependency. Validate device and network performance. |
| 33 Effectiveness | Not started | Collect opt-in learning evidence and observe delayed independent task performance. |
| 34 End-to-end testing | In progress | Automated checks below. Run the human and live checkout test plans before launch. |
| 35 Implementation priorities | In progress | This milestone advances beginner foundations, interaction and revision. Continue with curriculum and release gates. |
| 36 Acceptance criteria | Blocked | Human learning, curriculum workload, cross-device reliability and commercial acceptance still pending. |
| 37 Execution rules | Implemented | Local review branch and documented continuation. Publication requires explicit authorization. |
| 38 Delivery report | Implemented | This file records scope, results, limitations and remaining work. |
| 39 Product quality standard | Blocked | Needs learner evidence and a completed commercial readiness check. |

## What changed and what was preserved

- Newcomers previously reached setup before trying the product. The redesigned landing shows a store-orders exercise first, with a choice to start Day 1, explore foundations, or configure a role path. Returning learners retain their dashboard.
- The foundation workspace has four lessons each in data and digital literacy, analytics maths, Power BI and visualisation, and business analytics. Each includes prerequisites, purpose, a worked example or diagram, a guided case and an independent transfer case. The dashboard and learning plan link to due revision.
- Interactions include choosing duplicate keys, recalculating growth, filtering a sample Power BI-style report, inspecting SQL join matches and tracing Python status cleanup. The report is a browser simulation. Power BI Desktop and DAX execution are outside its scope.
- The revision screen includes due review and searchable mistakes. It records an independent pass and a later retention check separately. Seeing a worked correction makes a same-day retry assisted. The schedule uses 3, 7, 14 and 30 days for successful independent review.
- The 50-day path, existing workshops, lab runtimes, adaptive practice, role settings and progress backup remain. Revision data and response drafts live in the current browser. Older backups can restore with an empty foundation history. Cross-device sync is unavailable.
- Database and configuration changes: none. App and stylesheet cache versions were updated. Authentication, payments, access rules and provider configuration were outside the changes.

## Workload and continuation

The four new tracks total about 96 minutes of planned instruction and practice. See [the learning experience audit](learning-experience-audit.md) for the per-role estimates across 11 roles. These are planning figures. A 60-day access window and a 50-day sequence do not establish that each day has an hour of unique, usable learning.

Continue with one fully assessed beginner-to-workplace sequence across spreadsheets, SQL, Python and Power BI. Expand descriptive statistics, Pandas, DAX/report modelling, workplace projects, bilingual guidance and the transfer-case bank. Time complete sessions, including task setup, errors, repair and a later independent attempt. Review the newer lessons with an instructor and confirm the appropriate division between concepts, guided practice, workplace tasks and review days.

## Human review and release gates

Observe first-time spreadsheet users, Hindi-medium learners, returning learners and mobile-only users trying the first-session flow. Ask each learner to explain their decision and complete a fresh task in the lab. Repeat a comparable task several days later, and measure time, unsupported completions, common mistakes and where users abandon. Review keyboard-only navigation, screen readers, Safari and Android Chrome on real devices, weak connections, draft recovery, and long-task editor visibility.

Before charging learners, validate account ownership, successful and failed payments, interruptions and retries, 60-day access boundaries, refunds, settlement and support workflows in an authorized environment. Verify production with an approved release, including the live domain, deployment revision and recovery plan.

## Automated verification

| Command | Result |
| --- | --- |
| `npm run build` | Passed. |
| `npm test` | 26 passed. Role-plan ordering, existing progress migrations and new retention and backup checks covered. |
| `npm run test:studio` | Passed all 32 cases, mistake retrieval, demos, draft recovery and overflow checks at 360px and 1440px in Chromium. |
| `npm run test:workshop` | Passed all 12 spreadsheet activities, alternate data, revision and save/restore, including phone and tablet layouts. |
| `npm run test:guided` | Passed all 12 guided SQL and Python activities with two datasets, plus failed-query feedback, draft recovery and downloads. |
| `npm run test:browser` | Passed desktop, mobile and tablet flows, including runnable labs, navigation, saved data and feedback with a mocked delivery endpoint. |

The repository has no separate lint script. Production checkout and real-device validation are outside these automated results.

## Navigation consolidation

Setup now starts with the role question and no longer repeats the landing demo. Home focuses on the next journey day, progress and three shortcuts. My Learning groups foundations, refresher guides and workshops. Practice leads with labs and cases, with optional quizzes collapsed by default. Original practice routes and saved attempts remain accessible.

## Guided journey release

The learning transformation brief and the content-depth addendum inform this update. Days 2–50 now put the daily workplace brief and worked explanation first, with ten shared phase examples. Task instructions stay beside the work area on desktop and stay sticky while scrolling where the browser has room. Refresher links, downloads, starter code and optional variations sit behind disclosure controls. Day 1 retains its dedicated spreadsheet workshop and executable report.

Phase examples complement existing day-specific walkthroughs. They do not establish a verified 50-hour workload, randomized transfer tasks or new browser execution support for Power Query, Power BI and other external-tool assignments. Those are still gaps in the full briefs.
