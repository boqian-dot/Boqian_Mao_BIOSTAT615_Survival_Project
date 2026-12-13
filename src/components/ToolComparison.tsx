const TOOLS = [
  {
    name: 'Kaplan–Meier Survival Curve Explorer (Public Health MicroSim)',
    href: 'https://dmccreary.github.io/public-health/sims/kaplan-meier-explorer/main.html',
    what: 'A quick visual simulation: sliders for two group medians, a censoring percentage, and n per group redraw two KM curves with bands, a number-at-risk table, medians, and a log-rank result.',
    choose: 'Choose it for a one-minute feel for how medians, censoring, and sample size move two curves and their p-value.',
  },
  {
    name: 'Kaplan–Meier calculator (Statistics Kingdom)',
    href: 'https://www.statskingdom.com/kaplan-meier.html',
    what: 'A general online calculator: typed, pasted, or aggregated (time, events, censored) data; KM or cumulative-incidence charts; a step-by-step table; a log-rank test for two or more groups.',
    choose: 'Choose it to get results quickly for three or more groups or for already-aggregated counts.',
  },
  {
    name: 'Survival Curve Builder (CTTIR Shiny tutorial)',
    href: 'https://cttir.github.io/tutorials/shiny/11-survival-curve-builder.html',
    what: 'An R Shiny app run locally: built-in lung, ovarian, and pbc data or a CSV; KM with risk tables; log-rank and weighted variants; Cox regression with hazard ratios, Schoenfeld-residual checks, and predicted curves.',
    choose: 'Choose it, or R itself, for covariates, Cox models, and proportional-hazards diagnostics.',
  },
];

/** How this lab differs from other Kaplan–Meier web tools, and when to use which. */
export default function ToolComparison() {
  return <details className="methods-note tool-comparison">
    <summary><span className="methods-icon">≠</span> How this lab differs from other Kaplan–Meier tools <span className="summary-plus">+</span></summary>
    <div className="comparison-body">
      <div className="comparison-lead">
        <h3>Use Survival Explorer to see how the numbers are made</h3>
        <ul>
          <li><strong>Every step is linked.</strong> A selected time highlights the same risk set in the timelines, the trace table, the arithmetic, and the curve, for KM, Nelson–Aalen, and each log-rank observed-minus-expected and variance contribution.</li>
          <li><strong>Predict before you see.</strong> Lesson answers stay hidden until you enter Y, d, and Ŝ; hints and worked answers are available.</li>
          <li><strong>Censoring as an experiment.</strong> The simulator keeps each subject’s latent event time fixed while you change dropout or follow-up, and can overlay complete-data and population curves.</li>
          <li><strong>Choose the interval scale.</strong> Log-log is the default; log, plain, logit, and arcsine bands are one click away and can be compared at the same step.</li>
          <li><strong>Exact small p-values.</strong> Tails are computed on the log scale, so p ≈ 10⁻³³⁹ is reported as such, not as 0 or as a floor such as R’s printed “p &lt; 2e-16”.</li>
          <li><strong>Checked against R, private by design.</strong> All estimators and every interval transform are tested against R survival on 63 reference datasets; uploaded CSVs never leave the browser.</li>
        </ul>
        <p className="helper">Limits of this lab: two-group, unweighted log-rank only; no Cox regression, covariates, median-survival summaries, or Nelson–Aalen intervals; uploads up to 5,000 rows.</p>
      </div>
      <div className="comparison-tools">
        <h3>Reach for another tool when you need something else</h3>
        {TOOLS.map(tool => <div className="tool" key={tool.name}>
          <a href={tool.href} target="_blank" rel="noreferrer">{tool.name} <span aria-hidden="true">↗</span></a>
          <p>{tool.what}</p>
          <p className="tool-choose">{tool.choose}</p>
        </div>)}
        <p className="helper">Descriptions summarize each tool’s public page as of December 11, 2026; check the tool itself for current features.</p>
      </div>
    </div>
  </details>;
}
