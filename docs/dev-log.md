# Development log

## October 31 2026 — Proposal and first implementation

### Author direction and scope

The author restarted the design interview with the English prompt retained in
`PROPOSAL_GOOGLE_DOC.txt` (local proposal content) and answered one question at a
time. The resulting AI-authored `SPEC.md` records the actual confirmed decisions.
The author then asked to begin work, follow the project requirements, and connect
the separate survival repository. This paragraph summarizes that instruction in
English; it is not a verbatim quotation of the original Chinese message.

### Work in progress

- Verified the empty public survival repository.
- Found that the local directory inherited an unrelated home-directory Git
  repository; created an isolated Git repository in the survival directory.
- Found no Node executable on PATH; requested a project-local Node 24 runtime
  downloaded from the official Node.js distribution and checked its SHA-256.
- Split bounded work among agents: statistical core/R fixtures, React teaching
  interface, and CSV parsing/mapping. The coordinating agent owns integration,
  build configuration, documentation, tests, and deployment setup.
- Added project scaffolding and an MIT license. Third-party course handouts and
  the local proposal text are excluded from the public source tree.

### Design verification already performed

R 4.4.2 and survival 3.8.6 reproduced the eight-subject pooled KM/ordinary NA trace
and log-rank Q = 5/157, p approximately 0.858363575666408. Weibull inverse transforms
were checked against R quantiles. A public `survdiff(timefix=FALSE)` call produced
a package model-frame error; the integer-time log-rank reference uses the working
public default call, where near-tie processing does not alter the times.

### Verification to finish before reporting success

Install locked dependencies; run lint, TypeScript checks, numerical/R-fixture and
CSV tests, linked-view interaction tests, production build, and browser review.
Record actual results below. A written plan is not evidence that an app check or
remote deployment has passed.

### First implementation verification

- Installed Node 24.22.2 in ignored `.tools/` after official SHA-256 verification;
  dependencies are version-pinned and recorded in package-lock.json.
- First lint run identified published numerical coefficients with more decimal
  digits than an IEEE754 number. The agent preserved their full source strings
  and used explicit Number conversion; it did not weaken lint or test tolerances.
- Browser inspection identified an answer leak: demonstration tables exposed
  future practice values, and jumping ahead could expose skipped curve steps.
  Per-row reveal state and a contiguous worked curve prefix fixed both, with a
  regression test for initial display, isolated reveal, skip, solve, and reset.
- Final `npm run check` passed: ESLint, strict TypeScript, **179 tests in 6 files**,
  and production build. Test split: 151 statistical, 20 import, 8 UI interactions.
- R fixture regeneration was checked for byte-identical output. The numerical
  references include 184 pooled/group curve comparisons and 57 estimable log-rank
  comparisons; the independent C harness verifies the PRNG transition/jump.
- npm initially reported 11 moderate findings, all from a transitive development
  minimatch issue (GHSA-g3hv-75wg-m249). A locked override to the patched 11.0.1
  passed the full checks; the ensuing online install audit reported 0 findings.
  No force downgrade or unchecked audit fix was used.
- Local Vite HTTP response and the repository base path were verified. The KM
  page was visually inspected in Chrome; other module states and CSV end-to-end
  exploration were covered by interaction tests. A final importer integration
  review found no substantive issue.
- The author confirmed that the separate final-submission guidelines have not
  yet been released. Continue following the currently published requirements and
  review those guidelines when available.

### Publication state at time of this entry

Source is ready for its first commit/push. The GitHub connector can read the
repository but has no write permission on this connection; publication will use
the user's local Git configuration if authenticated. Remote push, Actions, and
Pages success must be verified separately and recorded after they occur.

## November 22 2026 — Checkpoint preparation

Agent for this session: Claude Code (Claude Opus 5.5) with filesystem and
terminal access. The author asked it to read the checkpoint instructions, finish
the checkpoint, and fill in the checkpoint template. This is an English summary
of a Chinese instruction, not a verbatim quotation.

- Read the checkpoint instructions and template. These course handouts and
  the local output folder are excluded from the public tree via `.gitignore`.
- Found that the public GitHub repository had no commits: the October 31
  commit existed only locally.
- Re-ran `npm run check` with the project-local Node 24.22.2. ESLint, strict
  TypeScript, 179 tests in 6 files, and the production build all passed. No
  application source changed in this session.
- The agent's `git push` failed because this environment has no GitHub
  credentials. The author pushes `main` from an authenticated session.
- Drafted the checkpoint document content; the author copies it into the
  course Google Doc template and submits the link on Canvas.

GitHub Actions and Pages results are recorded below only after they are observed.

## December 11 2026 — Revision after instructor checkpoint feedback

Agent for this session: Claude Code (Claude Opus 5.5) with filesystem, terminal,
R, and a local headless Chrome. The author pasted the instructor's checkpoint
comments and asked the agent to revise the project accordingly. This is an English
summary of a Chinese instruction, not a verbatim quotation.

### Feedback and response

The instructor's four points, paraphrased:

1. *Explain how this lab differs from other KM browsers* (a Public Health MicroSim
   KM explorer, the Statistics Kingdom calculator, and the CTTIR Shiny survival
   curve builder) *and when users would choose it.* A subagent read each tool's
   public page. The README now has a comparison table and "use this / use
   another tool" guidance. The app has a matching "How this lab differs" panel.
   Claims about the other tools are limited to what their pages state; anything
   not stated is marked as such.
2. *Small p-values print as zero; fix this with attention to numerical precision.*
   The display had used `p.toFixed(4)`, so any p < 5e-5 printed "0.0000", and
   anything below 1e-16 printed "< 1e−16". The p-value is now formatted from
   log p (mantissa and exponent from log₁₀ p), so it never prints as 0.
   `logErfc` takes x² = Q/2 exactly and has an asymptotic branch for x ≥ 1e8,
   so log p is finite for every finite Q. A constructed, deterministic
   2,000-subject trial (Q = 1553.97, p = 7.32 × 10⁻³⁴⁰, for which R's own
   `pchisq` returns 0) and an explainer contrast three routes: 1 − CDF (exactly 0
   from Q = 71), a direct double (0 from Q ≈ 1481), and log scale (reported).
3. *Keep log-log as the default, but offer an alternative view.* The checkpoint
   had asked whether users should be able to switch transforms. KM intervals now
   offer log-log (default), log, plain, logit, and arcsine–square-root. The choice
   carries across modules, and a table compares all five at the selected time.
   Each transform is checked against R `survfit(conf.type = ...)` on every
   reference dataset.
4. *Fix current bugs.* Found by driving the app in headless Chrome, including a
   5,000-row two-group CSV, and fixed:
   - The p-value bugs above.
   - Time labels kept only four significant digits, so distinct times such as
     10000.3 and 10001.7 both displayed as "10000" in selectors and trace tables.
   - Axis ticks fell at non-round values (1.17, 2.33, …; 3663, 7325, …). Ticks
     now use 1/2/2.5/5 × 10^k steps.
   - In the simulator, showing the generating Weibull H(t) (up to 400 with shape
     2, scale 5, horizon 100) set the y-axis and flattened the estimates. Smooth
     reference curves are now clipped, with a legend note.
   - Timelines coloured any group named "B" amber even in pooled views.
   - With thousands of censorings, full-size censor marks smeared the curve.
   - On phones the 820-unit chart was scaled down to unreadable text; charts now
     draw at the measured width below 640 px.
   - The log-rank interpretation said "a large p-value is not evidence…" even
     when p was tiny; it now applies to any p.
   - Signed zero: p = 1 could have formatted as "10^-0".

### Verification

- `Rscript reference/generate_fixtures.R` (R 4.4.2, survival 3.8.6) regenerated the
  fixtures with new conf.type columns, 9 more tails, and the constructed trial.
  A script confirmed every previously committed reference value is unchanged.
- `npm run check` passed: ESLint, strict TypeScript, **243 tests in 8 files**
  (208 statistics, 20 import, 15 UI/scale), and the production build.
- Visual checks in headless Chrome at 1400 px and 390 px covered the new controls,
  the explainer, the simulator axis, and the 5,000-row upload. On the local
  development server the 5,000-row KM view rendered in about 0.6 s, and switching
  to its two-group comparison took about 0.6 s. That run reported
  p = 7.87 × 10⁻¹⁰⁰⁸ where the previous build printed "< 1e−16".
- The changes are local. Commit, push, Actions, and Pages results are recorded
  only after they occur.

## December 13 2026 — Final video materials

Agent for this session: Claude Code (Claude Opus 5.5). The author asked for slides
and a script for the final video: a live demo of the deployed app with voice-over,
plus slides on R verification and agent use. This is an English summary of a
Chinese instruction, not a verbatim quotation.

- Drafted a six-slide deck and a timed script (about 1,000 spoken words, target
  8:00). Both are kept in the ignored `output/video/` folder, outside the public tree.
- Built a demo CSV from R's `survival::lung`: renamed columns, the original 1/2
  status codes, and sex recoded as female/male. R `survdiff` gives χ² = 10.3267,
  p = 0.00131. The app's `logRank` on the same records gives the same values,
  checked with a temporary test that was then removed.
- No application source changed at that point. The video has not been recorded yet.

### Later the same day: push, deploy, and three small UI fixes

- On the author's instruction, commit `24e2aa7` (the December 11 revision) was
  pushed to `main`. The "Checks and GitHub Pages" workflow succeeded, and the live
  site served the same bundle as the local build, including the constructed trial,
  the five-transform comparison, and the tool comparison.
- The author asked why the lesson curve stops after t = 2 when t = 6 is selected.
  The curve reveals only the contiguous prefix of solved steps, which is intended,
  but the caption did not say which step was missing. Changes made after the
  author approved them:
  - The lesson caption now names the first unsolved time that holds the curve
    back ("Solve or reveal t = 3 to extend it") and has a "Go to t = 3" button.
  - The study-structure checkbox on the upload tab now sits on the same line as its
    text instead of on a separate row.
  - The follow-up timeline uses the same whole-number axis ticks as the curves
    (0 to 7 in the lesson) instead of fractional ticks.
- The author and the agent agreed to make the video demo-first: the deployed site
  carries the method explanations, and only five slides remain (cover, differences
  from other KM tools, R checks, agent use, summary). The deck and script stay in
  the ignored `output/video/` folder.

### Verification

- A new UI test selects t = 6 with t = 3 unsolved, checks that the caption names
  t = 3, that the button returns to t = 3, and that the timeline ticks read 0 to 7.
- `npm run check` passed: ESLint, strict TypeScript, **244 tests in 8 files**, and
  the production build. Headless Chrome screenshots of the local production preview
  showed the new caption, the aligned checkbox, and the whole-number timeline axis.
- Commit `fe044bf` was pushed. Its "Checks and GitHub Pages" run succeeded, and the
  live site serves bundle `index-FdDnMETD.js`, the same as the local build, with the
  new caption and checkbox text.
- The five-slide deck and the demo-first script (about 940 spoken words, target
  8:00) were rebuilt in `output/video/`, and the shared online script was updated
  to match.

## December 15 2026 — Pre-submission review against the final checklist

Agent for this session: Claude Code (Claude Opus 5.5). The author supplied the
final code-submission instructions and asked for a check of the GitHub repository
before submitting. This is an English summary of a Chinese instruction, not a
verbatim quotation.

### Read-only checks before any change

- The repository is public, GitHub detects the MIT license, and local `main`
  matched `origin/main`.
- Fresh-clone test: a new clone in an empty directory ran `npm ci` and
  `npm run check` as the README states (244 tests in 8 files, build succeeded),
  producing the same bundle file name as the live site. `npm run dev` served the
  app at the repository base path.
- Live site in a new headless Chrome incognito profile: every module was driven.
  KM practice answers were accepted, "Go to t = 3" jumped, the five CI transforms
  were offered with log-log selected, the NA overlay drew, log-rank gave p = 0.8584
  and 7.32 × 10⁻³⁴⁰ for the constructed trial, the censoring lab moved from 62 to
  29 events out of 100 at γ = 0.1, τ = 10, and the `lung` demo CSV loaded as 228
  subjects, 165 events, 63 censored, with log-rank p = 0.0013. The app logged no
  console errors and no failed requests.
- History scan: no credentials, keys, or `.env` files in any commit, and no file
  was ever committed and later removed, so the course handouts never entered the
  history. Every README link resolved.

### Gaps found and fixed, after the author approved

- README: the hedged "intended GitHub Pages address" sentence is replaced by an
  App link at the top, followed by links to every document. New sections name the
  audience, give a six-step walkthrough, and list the methods with references. The
  test count is updated (243 to 244), and file mentions are now links.
- `AI_USAGE.md` and `docs/requirements.md` describe the final state instead of
  work in progress.
- The lesson caption said "1 event update the estimate"; it now agrees in number,
  with a UI test for both the singular and plural forms.
- `*.mov` and `*.mp4` are ignored, so local screen recordings for the video cannot
  be committed by accident.
- The history has four commits before this session (Oct 31, Nov 22, two on
  Dec 13). It was not rewritten; this session's changes are separate commits.

### Verification

- `npm run check` passed: ESLint, strict TypeScript, **244 tests in 8 files**, and
  the production build.
- Commits `6788cba`, `a59fea4`, and `fbf0e21` were pushed. The "Checks and GitHub
  Pages" run succeeded, and the live site serves bundle `index-Cs-qitzI.js`,
  byte-identical to the local build, with the corrected caption. On GitHub, the
  README's in-page links resolve to their section headings.
