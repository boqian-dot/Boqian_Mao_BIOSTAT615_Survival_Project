# AI usage

This individual BIOSTAT 615 project was designed and first implemented with
OpenAI Codex, an agentic tool with access to the project files and terminal. The
visible session identifies the GPT-6 model family; its exact variant/build is not
exposed. Every later session used Claude Code with Claude Opus 5.5: the
November 22 checkpoint (verification, push preparation, and checkpoint report), the
December 11 revision in response to instructor feedback, the December 13 UI fixes
and video materials, and the December 15 pre-submission review. See
[docs/dev-log.md](docs/dev-log.md) for the chronological record.

## How agents are used

The author directed a question-by-question design interview, selected the
teaching goals and scope, and asked the agent to generate `SPEC.md`. During
implementation the coordinating agent delegates bounded statistics, interface,
and CSV tasks, then integrates and checks the results. Agents can write files,
run R and automated checks, and revise failures; this is an agentic workflow.

## Human decisions and verification

The author chose the learner audience, eight-person guided practice, stepwise
KM/NA/log-rank explanations, independent-censoring simulation, Weibull scenarios,
CSV column mapping, method/data restrictions, GitHub Pages, and checkpoint/final
priorities. `SPEC.md` distinguishes these choices from implementation defaults.

Verification uses independent hand calculations and R survival fixtures rather
than accepting AI output on appearance. The development log records actual
test results, failures, corrections, and publication status. The author is
responsible for understanding the shipped statistical methods and explaining
their verification in the final video.

## Failures and course corrections

- Earlier proposal planning was restarted with the author's detailed English
  prompt so the proposal can truthfully retain the first prompt of that session.
- The local directory initially inherited a different Git repository. It was
  isolated before staging or committing project source.
- Node was absent on PATH; a verified project-local runtime was required.
- An R reference-call issue with explicit `survdiff(timefix=FALSE)` was observed;
  the fixture strategy documents the working integer-time oracle.

See [docs/dev-log.md](docs/dev-log.md) for the chronological record. This document
was kept current through the final submission; it does not claim unperformed tests.

## First implementation evidence

The first integrated version passed `npm run check`: ESLint, strict TypeScript,
179 tests (151 statistics, 20 import, 8 UI), and production build. R fixture
regeneration was byte-identical. Browser inspection exposed an early-answer leak
in the lesson, which was fixed and regression-tested. Dependency audit findings
in a development glob-matcher were resolved with a tested patched override.

The actual restarted English prompt is retained in [docs/prompts.md](docs/prompts.md). Subsequent
Chinese instructions and agent assignments are summarized in English and labeled
as summaries rather than fabricated verbatim quotations. The log distinguishes
local verification from remote publication and uncompleted course deliverables.

## December 11 revision

The author supplied the instructor's checkpoint feedback. Claude Code then:

- used a web-reading subagent to summarize the three named KM tools;
- reproduced the zero-printing p-value and other bugs by driving the app in
  headless Chrome;
- extended the R fixture script rather than hand-writing expected values; and
- added tests for each change.

Two first-draft test expectations were wrong:

- One compared `logErfc` with too few asymptotic-series terms at small x. The
  reference series was corrected, and the code was unchanged.
- One required this app's teaching-only `1 − CDF` value to agree with R's within
  about 2 spacings of 2^-53. The observed difference was 2.3 spacings, from two
  erf implementations rounding a CDF near 1. That tolerance was widened to 4
  spacings, with the reason in the test. Both values still have to be exactly 0
  from Q = 71.

The new R tail fixtures also exposed a real edge case: a "10^-0" exponent at
Q = 0. It was fixed in the code.

## December 13 and 15 sessions

- **UI fixes from the author's own use.** While rehearsing the demo, the author
  asked why the lesson curve stopped after t = 2 at t = 6. The agent traced it to
  intended behavior with an unclear caption, and, after the author approved,
  made the caption name the unsolved step with a button to jump to it. It also
  aligned the upload checkbox and switched the timeline to whole-number ticks.
  Each change has a test.
- **Video materials.** The agent drafted the slides and a timed script. The author
  chose a demo-first video with five slides, and records and narrates it. The
  materials stay outside the public repository.
- **Pre-submission review.** The author supplied the final code-submission
  checklist. The agent fresh-cloned the public repository and ran the README steps,
  drove every module of the live site in a new incognito browser profile, scanned
  the whole Git history for credentials, and checked every README link. Gaps it
  found and fixed with the author's approval: the README now puts the app link
  first, links every document, names the audience, has a short walkthrough, and
  cites the methods. The agent wrote the reference list from the standard sources
  for each method. One caption grammar slip ("1 event update") was fixed with a
  test.
