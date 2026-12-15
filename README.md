# Survival Explorer

An interactive survival-analysis teaching lab for BIOSTAT 615, Fall 2026.
Learn how individual follow-up records become Kaplan-Meier survival estimates,
Nelson-Aalen cumulative hazard, and a two-group log-rank test.

- **App:** https://boqian-dot.github.io/Boqian_Mao_BIOSTAT615_Survival_Project/
  (GitHub Pages; runs entirely in the browser, no sign-in)
- **Source:** https://github.com/boqian-dot/Boqian_Mao_BIOSTAT615_Survival_Project
- **Benchmark against existing tools:** [How it compares with other Kaplan–Meier tools](#how-it-compares-with-other-kaplanmeier-tools)
- **Methods and references:** [below](#methods-and-references); formulas, numerical
  details, and third-party notices in [reference/NUMERICS.md](reference/NUMERICS.md)
- **Correctness checks:** [How correctness is checked](#how-correctness-is-checked);
  R reference generator [reference/generate_fixtures.R](reference/generate_fixtures.R)
- **AI usage:** [AI_USAGE.md](AI_USAGE.md) · **Development log:** [docs/dev-log.md](docs/dev-log.md)
- **Design and requirements:** [SPEC.md](SPEC.md) · [docs/requirements.md](docs/requirements.md) ·
  [docs/prompts.md](docs/prompts.md)
- **License:** [MIT](LICENSE)

**Author:** Boqian Mao (boqian)

## Who it is for

Students meeting survival analysis for the first time, for example in an
introductory biostatistics course, who want to see where every number in a
Kaplan-Meier table, a Nelson-Aalen curve, and a log-rank test comes from; and
instructors who want a live, step-by-step classroom demonstration of risk sets
and censoring. It can also give a quick, private look at a modest right-censored
dataset. It is not a replacement for a full survival package: there is no Cox
regression and no test for three or more groups.

## Quick walkthrough

1. Open the [app](https://boqian-dot.github.io/Boqian_Mao_BIOSTAT615_Survival_Project/).
   The **Kaplan–Meier** tab starts with eight subjects. Press **Next** to step
   through the two worked observation times (t = 1, an event; t = 2, a censoring).
2. At t = 3, predict the number at risk Y, the events d, and the new Ŝ (for
   example `7/12`), then press **Check answers**. **Need a hint?** and **Show
   worked answer** are there if you get stuck. Tick **95% pointwise CI** and
   choose a transform (log-log is the default); the table under the chart shows
   all five transforms at the selected time.
3. **Nelson–Aalen** reuses the same risk sets and adds up d/Y. Tick
   **Compare KM with exp(−NA)** to overlay the two estimates.
4. **Compare groups** walks through observed and expected events, variance
   contributions, and the log-rank χ². Choose **Large constructed trial
   (n = 2,000)** to see p = 7.32 × 10⁻³⁴⁰ reported exactly, and open the explainer
   to see why textbook formulas would print 0.
5. **Censoring lab** simulates a seeded Weibull cohort. Raise **Dropout rate γ**
   or shorten **Follow-up horizon τ**: every latent event time stays fixed, so the
   observed curve (solid) can be compared with the complete-event curve and, with
   **Show generating population truth**, the true curve (both dashed).
6. **Your own data:** upload a CSV (a template can be downloaded), map the
   follow-up time, status, optional group, and optional ID columns, then assign
   every status code to Event or Censored. With R's `lung` coding, for example,
   code 2 (dead) is an event and code 1 is censored. Confirm the study design,
   press **Validate mapping**, then **Explore this dataset**, and use **Compare two
   groups** for a log-rank test.

Each module also has a direct link: `#lesson`, `#nelson-aalen`, `#comparison`,
`#simulator`, and `#upload` after the app address.

## What it does

- **Kaplan-Meier lesson:** eight individual timelines, two worked observation
  times, then predict-and-check practice with fractions, hints, and worked answers.
- **Nelson-Aalen:** reuse the risk sets, add d/Y contributions, and compare KM
  with exp(-NA) while keeping their estimands and finite-sample differences clear.
- **Compare groups:** inspect observed/expected event counts, variance contributions,
  the score, chi-square statistic, and approximate log-rank p-value. Switch to a
  constructed 2,000-subject trial to see a p-value of 7.32 × 10⁻³⁴⁰ reported exactly,
  with an explainer showing why textbook formulas would print 0.
- **Censoring lab:** generate a seeded Weibull cohort, then vary independent
  dropout and administrative follow-up while keeping latent event times fixed.
- **Your own data:** map CSV columns and status codes explicitly, inspect validation
  feedback, and explore supported observations without compulsory quizzes.

KM offers a switch for **95% pointwise** confidence intervals. **Log-log is the
default**; log (R's default), plain, logit, and arcsine–square-root transforms can be
selected, and a side-by-side table shows all five at the selected time. NA shows
point estimates. Curves stop at each group's last observed follow-up; a zero KM
endpoint has an explicitly unavailable transformed interval.

## How it compares with other Kaplan–Meier tools

Survival Explorer is for **learning how the numbers are made**, not for fitting
models. The other tools below are good at different jobs. Their descriptions
summarize each tool's public page as checked on December 11, 2026.

| | Survival Explorer | [KM Survival Curve Explorer](https://dmccreary.github.io/public-health/sims/kaplan-meier-explorer/main.html) (Public Health MicroSim) | [Kaplan–Meier calculator](https://www.statskingdom.com/kaplan-meier.html) (Statistics Kingdom) | [Survival Curve Builder](https://cttir.github.io/tutorials/shiny/11-survival-curve-builder.html) (CTTIR Shiny) |
|---|---|---|---|---|
| Main purpose | Guided teaching lab with linked step-by-step arithmetic | Quick visual simulation | General online calculator | Analysis tutorial app |
| Data | Built-in lesson, constructed large trial, Weibull simulator, CSV with explicit column/status mapping | Simulated only (median, censoring %, n sliders) | Typed, pasted, or aggregated counts | Built-in lung/ovarian/pbc or CSV |
| Methods | KM, Nelson–Aalen, two-group log-rank | KM, medians, log-rank | KM, cumulative incidence, log-rank for 2+ groups | KM, log-rank and weighted variants, Cox regression, PH diagnostics |
| Shows the arithmetic | Every risk set, d/Y, O − E and variance contribution, linked to timelines and the curve; hidden-answer practice | Hover tooltips (per its specification) | Step-by-step table | Not described |
| Censoring experiment | Latent event times held fixed while censoring changes; population and complete-data curves | Censoring % slider | No | Not described |
| CI transform | Selectable; log-log default | Not stated | Not stated | Not stated |
| Runs | In the browser; uploads never leave it | Web page | Web page | Local R Shiny session |
| Checked against R | Yes: 63 reference datasets, every transform | Not stated | Not stated | Not stated |

**Use Survival Explorer** to learn or teach where KM, NA, and log-rank numbers
come from, to see what censoring does, or to inspect a modest dataset (up to 5,000
rows) privately with exact small p-values. **Use another tool** for a one-minute
visual intuition (MicroSim), three or more groups or aggregated counts
(Statistics Kingdom), or covariates and Cox models (CTTIR, or R itself). This lab
does not provide Cox regression, median-survival summaries, NA intervals, or
weighted or multi-group tests.

## Methods and references

- **Kaplan–Meier product-limit estimator** Ŝ(t) = Π (1 − d/Y) over event times;
  a subject censored at an event time stays in that time's risk set
  (Kaplan and Meier, 1958).
- **Greenwood variance and pointwise 95% intervals** on the log-log (default), log,
  plain, logit, and arcsine–square-root scales, as in R's `survfit(conf.type = ...)`
  (Greenwood, 1926; Borgan and Liestøl, 1990; Klein and Moeschberger, 2003).
- **Nelson–Aalen cumulative hazard** Ĥ(t) = Σ d/Y, compared with KM through exp(−Ĥ)
  (Nelson, 1972; Aalen, 1978).
- **Two-group log-rank test:** observed minus expected events with the
  hypergeometric variance for tied events, referred to χ² with 1 degree of freedom
  (Mantel, 1966; Peto and Peto, 1972).
- **Censoring simulation:** latent Weibull event times, independent exponential
  dropout, and administrative censoring at the horizon, drawn from seeded
  xoshiro128\*\* streams (Blackman and Vigna, 2021).
- **χ² upper tail** as log erfc with Cephes rational approximations (Moshier, 1989),
  adapted through SciPy's xsf library; see the next section.

Aalen, O. (1978). Nonparametric inference for a family of counting processes.
*The Annals of Statistics*, 6(4), 701–726.  
Blackman, D., and Vigna, S. (2021). Scrambled linear pseudorandom number generators.
*ACM Transactions on Mathematical Software*, 47(4), Article 36.  
Borgan, Ø., and Liestøl, K. (1990). A note on confidence intervals and bands for the
survival function based on transformations. *Scandinavian Journal of Statistics*,
17(1), 35–41.  
Greenwood, M. (1926). *The Natural Duration of Cancer.* Reports on Public Health and
Medical Subjects, No. 33. London: HMSO.  
Kaplan, E. L., and Meier, P. (1958). Nonparametric estimation from incomplete
observations. *Journal of the American Statistical Association*, 53(282), 457–481.  
Klein, J. P., and Moeschberger, M. L. (2003). *Survival Analysis: Techniques for
Censored and Truncated Data* (2nd ed.). Springer.  
Mantel, N. (1966). Evaluation of survival data and two new rank order statistics
arising in its consideration. *Cancer Chemotherapy Reports*, 50(3), 163–170.  
Moshier, S. L. (1989). *Methods and Programs for Mathematical Functions.* Ellis Horwood.  
Nelson, W. (1972). Theory and applications of hazard plotting for censored failure
data. *Technometrics*, 14(4), 945–966.  
Peto, R., and Peto, J. (1972). Asymptotically efficient rank invariant test
procedures. *Journal of the Royal Statistical Society, Series A*, 135(2), 185–207.  
Therneau, T. M. *A Package for Survival Analysis in R.* R package `survival`
(reference fixtures generated with version 3.8.6),
https://CRAN.R-project.org/package=survival.

## Small p-values and numerical precision

The log-rank p-value is the χ²₁ upper tail, p = erfc(√(Q/2)). Computed naively as
1 − CDF(Q), it loses digits once p is small and is exactly 0 for Q > 70.1, because
the CDF is rounded to a double near 1. Computed directly as a double, it has no
cancellation but underflows: it is subnormal for Q > 1409 and 0 for Q > 1481.

Survival Explorer evaluates **log p = log erfc(x)** with Cephes rational
approximations on the log scale. It passes x² = Q/2 exactly instead of squaring
√(Q/2), and switches to the exact-in-double asymptotic form for x ≥ 10⁸, so log p
is finite for every finite Q. The display is built from log₁₀ p: p ≥ 0.001 shows
four decimals, smaller values show m.mm × 10^e, and nothing prints as 0. The
explainer under each log-rank result shows all three routes for the current Q or
any Q you type. Tests compare log p and the displayed mantissa and exponent with
R's `pchisq(..., log.p = TRUE)` up to Q = 10⁶, where R's own double result is 0.

## Run locally

Requires **Node.js 24** and npm. Exact dependency versions are in the lockfile.

```sh
npm ci
npm run dev
```

Open the Local URL printed by Vite, including the repository base path. A local
Node runtime used during development lives in ignored `.tools/`; it is not
required or distributed to other users.

```sh
npm run check        # lint, TypeScript, automated tests, production build
npm run build        # production output in dist/
npm run preview      # preview the production build locally
```

## Upload requirements

Use a UTF-8 comma-delimited CSV with a header, at most 2 MiB and 5,000 data rows.
Columns may have arbitrary names: explicitly map follow-up time, event/status,
optional group, and optional subject ID. Download the sample template from the app.

- One row per independent subject, one event endpoint, ordinary right censoring.
- Follow-up must be finite and nonnegative, with a common time origin and unit.
- Assign each observed status code explicitly to Event or Censored. Single-status
  files are allowed. The app never guesses whether 1/2 or 0/1 coding was intended.
- Provided IDs must be nonempty and unique. Required invalid fields produce
  row-level errors rather than silent deletion or imputation.
- Missing grouping does not prevent pooled estimates. A two-group comparison
  requires two nonempty labels. With more groups, select two explicitly; curves,
  calculations, and tests use the same subset and show exclusions.

The supported structure excludes weights, left truncation, interval censoring,
competing risks, recurrent events, and repeated/clustered subject observations.
The user confirms the study design: CSV checks cannot establish subject independence
or independent censoring. Records remain in browser memory, are not uploaded to
an application server, and can be cleared.

## How correctness is checked

The TypeScript numerical core is isolated in `src/stats/`. Its step-by-step
outputs are checked against hand arithmetic and **genuine R reference fixtures**,
not merely another implementation of the same frontend formula.

The eight-subject example has pooled KM values
`7/8, 7/8, 7/12, 7/18, 7/18, 0` and ordinary NA values
`1/8, 1/8, 11/24, 19/24, 19/24, 43/24`.
Its log-rank statistic is `5/157`, with p approximately `0.858363575666408`.

Reference generation requires R with `survival` and `jsonlite`:

```sh
npm run fixtures
```

The committed fixtures record the actual versions and cover 63 datasets,
including 50 fixed-seed cases and the constructed 2,000-subject trial,
pooled/group curves, tied events/censoring, all five interval transforms
(`survfit(conf.type = ...)`), log-rank cases, 18 χ²₁ tails up to Q = 10⁶, and
Weibull transforms. Normal frontend CI does not need R. The public R log-rank call uses
integer-time fixtures; the documented `timefix` caveat is in
[reference/NUMERICS.md](reference/NUMERICS.md).

Tests also check PRNG output against an independent C harness, stable simulated
subject prefixes, explicit CSV mapping/error behavior, and linked teaching
interactions. The first integrated version passed 179 tests, lint, strict TypeScript, and production build. After the December revision in response to checkpoint feedback, `npm run check` passes 244 tests in 8 files. See the [development log](docs/dev-log.md) for actual check results and corrections.
Never edit expected fixtures by hand to make failing code pass.

## Deployment

[.github/workflows/checks.yml](.github/workflows/checks.yml) runs checks on pushes and pull requests. A successful
main-branch build can deploy `dist/` to GitHub Pages. In repository **Settings →
Pages**, set the deployment source to **GitHub Actions**. Vite's base path matches
this repository's name. Pull requests run checks without publishing.

## Project process and limitations

[SPEC.md](SPEC.md) is the AI-authored design from the restarted interview. The checkpoint
(November 23) required the teaching modules and censoring simulator; the final
version (December 17) adds CSV import and exploration, documentation, and the video.
[docs/requirements.md](docs/requirements.md) tracks course requirements and how each was met.

[AI_USAGE.md](AI_USAGE.md) and [docs/dev-log.md](docs/dev-log.md) describe actual agent use, failures, corrections,
and verification. The application is educational: small or heavily censored
samples can give uninformative estimates or an unavailable group test. A large
p-value does not show equivalence; group comparisons do not establish causation.
The exponential is the Weibull shape-1 teaching scenario, rather than a requirement
on uploaded data. The simulator compares model truth, a realized complete-event
sample, and censored observations as distinct quantities.

## Credits and license

New project code is MIT-licensed; see [LICENSE](LICENSE). R survival supplies independent
references, with KM/NA/log-rank methods attributed in the numerical documentation.
The complementary-error routine adapts Cephes coefficients through SciPy/xsf
(BSD terms), and seeded streams adapt the public-domain xoshiro128** algorithm.
Full notices and provenance are in [reference/NUMERICS.md](reference/NUMERICS.md)
and are shipped with the static build as [NUMERICS.md](public/NUMERICS.md).
React, Vite, Papa Parse, and development tools retain their respective licenses.
