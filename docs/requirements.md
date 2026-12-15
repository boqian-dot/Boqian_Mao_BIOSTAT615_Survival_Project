# Course requirements and delivery evidence

This checklist tracks the provided project description, proposal instructions,
and the author's completed interview. Status must reflect observed evidence.

| Requirement | Evidence / current state |
|---|---|
| Individual Track A statistical-computing artifact | Complete and deployed: guided KM lesson, NA, two-group log-rank, censoring simulator, and CSV exploration. |
| Agentic coding and honest disclosure | Codex for design and first implementation; Claude Code for all later sessions. See AI_USAGE.md and docs/dev-log.md. |
| Public repository separate from TrialSizer | Public repository; first push Nov 22, 2026. GitHub Actions runs checks and deploys GitHub Pages on every push to main. |
| Proposal AI-authored SPEC.md | Generated from completed restarted interview; retained unchanged during implementation unless scope changes. |
| Proposal and checkpoint documents (Google Doc template, instructor access, Canvas links) | Author tasks outside this repository; the instructor's checkpoint feedback was received and addressed (see below). |
| Checkpoint by Nov 23, 2026 11:59 PM ET | KM guided lesson, stepwise NA/log-rank, Weibull censoring simulator, pointwise KM intervals, working deployment and report. |
| Final CSV mapping and supported-data validation | Implemented; 20 import tests and a full upload-to-two-group integration test pass. |
| Statistical correctness | Hand/R fixtures; 208 statistical tests pass (Dec 11), including five R-verified CI transforms and χ²₁ tails to Q = 10⁶. The full check passes 244 tests in 8 files (Dec 15). |
| Instructor checkpoint feedback | Addressed Dec 11: comparison with other KM tools (README and in-app), exact small p-values from log p, selectable CI transforms with log-log default, and bug fixes. Pushed and deployed Dec 13 (commit 24e2aa7); Dec 13 caption, checkbox, and timeline-axis fixes. See docs/dev-log.md. |
| README, license, reproducible installation | README links the app first and covers audience, walkthrough, methods with references, and correctness checks; MIT license; lockfile. Fresh-clone test passed Dec 15: `npm ci`, `npm run check`, and `npm run dev` work as written. |
| Final 5-10 minute video | Separate Canvas assignment, due Dec 17, 2026 3:30 PM ET. Slides and script prepared Dec 13; the author records and submits it. |
| Comprehensive agentic-coding tutorial | Optional extension; not claimed as completed. |
| Final code submission (due Dec 17, 2026 3:30 PM ET) | Repository reviewed Dec 15 against the released checklist: public, app linked from the README, fresh-clone test, live app in an incognito window, documents linked, LICENSE, no secrets in files or history. The author submits the repository URL on Canvas. |

Do not claim every course requirement is complete until evidence is recorded.
The provided proposal instructions list an October 26 deadline; this log does not
assume an extension or backdate the restarted interview.
