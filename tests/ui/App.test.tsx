// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from '../../src/App'

afterEach(() => cleanup())
beforeEach(() => window.history.replaceState(null, '', '#lesson'))

function chooseModule(name: RegExp) {
  fireEvent.click(within(screen.getByRole('navigation', { name: 'Learning modules' })).getByRole('button', { name }))
}

function getCurve(svg: HTMLElement, series: string): string | null {
  const path = [...svg.querySelectorAll('path[data-series]')].find(p => p.getAttribute('data-series') === series)
  expect(path).toBeDefined()
  return path?.getAttribute('d') ?? null
}

describe('the linked survival-analysis learning workflow', () => {
  it('demonstrates an event and censoring, then checks a hand-worked tied-time prediction', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Follow the calculation' })).toBeInTheDocument()
    const selector = screen.getByLabelText('Selected observation time')
    expect(selector).toHaveValue('0')
    const caption = () => document.querySelector('.chart-caption')?.textContent
    expect(caption()).toBe('At t = 1, 1 event updates the estimate.')

    fireEvent.click(screen.getByRole('button', { name: /^Next/ }))
    expect(selector).toHaveValue('1')
    expect(screen.getByText(/Only censoring occurs here: the estimate stays unchanged/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /^Next/ }))
    expect(selector).toHaveValue('2')
    expect(screen.getByRole('heading', { name: 'Predict the next update' })).toBeInTheDocument()
    expect(screen.getByText(/The curve stops at the previous worked update/)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('At risk Y'), { target: { value: '5' } })
    fireEvent.change(screen.getByLabelText('Events d'), { target: { value: '2' } })
    fireEvent.change(screen.getByLabelText('New survival Ŝ'), { target: { value: '7/12' } })
    fireEvent.click(screen.getByRole('button', { name: /Check answers/ }))
    expect(screen.getByLabelText('At risk Y')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Events d')).not.toHaveAttribute('aria-invalid')
    expect(screen.getByText(/Review the marked fields/)).toBeInTheDocument()

    // Independent eight-person hand calculation: Y=6, d=2, S=(7/8)*(1-2/6)=7/12.
    fireEvent.change(screen.getByLabelText('At risk Y'), { target: { value: '6' } })
    fireEvent.click(screen.getByRole('button', { name: /Check answers/ }))
    expect(screen.getByRole('heading', { name: 'You found the next step' })).toBeInTheDocument()
    expect(screen.getByText(/Correct. The timelines, table, and curve now show your update/)).toBeInTheDocument()
    const trace = screen.getByRole('table', { name: /Kaplan-Meier calculation at each observation time/ })
    const time3 = within(trace).getByRole('button', { name: 'Inspect time 3' }).closest('tr')!
    expect(within(time3).getByText('6')).toBeInTheDocument()
    expect(within(time3).getByText('2')).toBeInTheDocument()
    expect(within(time3).getByText('0.5833')).toBeInTheDocument()
    expect(screen.queryByText(/The curve stops at the previous worked update/)).not.toBeInTheDocument()
    expect(caption()).toBe('At t = 3, 2 events update the estimate.')

    fireEvent.click(screen.getByRole('button', { name: /Reset lesson/ }))
    expect(selector).toHaveValue('0')
    fireEvent.change(selector, { target: { value: '2' } })
    expect(screen.getByLabelText('At risk Y')).toHaveValue('')
    expect(screen.getByLabelText('New survival Ŝ')).toHaveValue('')
  })

  it('keeps each practice row masked until that row alone is solved or explicitly revealed', () => {
    render(<App />)
    const trace = screen.getByRole('table', { name: /Kaplan-Meier calculation at each observation time/ })
    const cellsAt = (time: number) => within(within(trace).getByRole('button', { name: `Inspect time ${time}` }).closest('tr')!).getAllByRole('cell').slice(1).map(cell => cell.textContent)
    const masked = ['·', '·', '·', '·', 'Predict first']
    // The two demonstration rows are available; none of the four practice rows leaks an answer.
    expect(cellsAt(1)).toEqual(['8', '1', '0', '0.8750', '0.8750'])
    expect(cellsAt(2)).toEqual(['7', '0', '1', '1', '0.8750'])
    for (const time of [3, 5, 6, 7]) expect(cellsAt(time)).toEqual(masked)

    // Skipping to the end must not reveal the intervening practice calculations or curve.
    fireEvent.change(screen.getByLabelText('Selected observation time'), { target: { value: '5' } })
    for (const time of [3, 5, 6, 7]) expect(cellsAt(time)).toEqual(masked)
    const plot = screen.getByRole('img', { name: 'Kaplan-Meier survival curve for the eight-subject lesson' })
    const initialPrefix = getCurve(plot, 'lesson')
    fireEvent.click(screen.getByRole('button', { name: 'Show worked answer' }))
    expect(cellsAt(7)).toEqual(['1', '1', '0', '0', '0'])
    for (const time of [3, 5, 6]) expect(cellsAt(time)).toEqual(masked)
    expect(getCurve(plot, 'lesson')).toBe(initialPrefix)
    expect(screen.getByText(/The curve shows worked steps through t = 2\. Solve or reveal t = 3 to extend it; this step’s worked answer is shown below\./)).toBeInTheDocument()

    // Returning to an already-revealed demonstration does not expose practice answers.
    fireEvent.change(screen.getByLabelText('Selected observation time'), { target: { value: '0' } })
    for (const time of [3, 5, 6]) expect(cellsAt(time)).toEqual(masked)
    expect(cellsAt(7)).toEqual(['1', '1', '0', '0', '0'])

    // Solving time 3 reveals precisely that row, leaving times 5 and 6 protected.
    fireEvent.change(screen.getByLabelText('Selected observation time'), { target: { value: '2' } })
    fireEvent.change(screen.getByLabelText('At risk Y'), { target: { value: '6' } })
    fireEvent.change(screen.getByLabelText('Events d'), { target: { value: '2' } })
    fireEvent.change(screen.getByLabelText('New survival Ŝ'), { target: { value: '7/12' } })
    fireEvent.click(screen.getByRole('button', { name: /Check answers/ }))
    expect(cellsAt(3)).toEqual(['6', '2', '1', '0.6667', '0.5833'])
    for (const time of [5, 6]) expect(cellsAt(time)).toEqual(masked)
    expect(cellsAt(7)).toEqual(['1', '1', '0', '0', '0'])
    fireEvent.click(screen.getByRole('button', { name: /Reset lesson/ }))
    for (const time of [3, 5, 6, 7]) expect(cellsAt(time)).toEqual(masked)
  })

  it('names the unsolved step that holds back the curve and jumps to it', () => {
    render(<App />)
    const select = screen.getByLabelText('Selected observation time') as HTMLSelectElement
    // Jumping to t = 6 with t = 3 unsolved: the caption must say why the curve stops at t = 2.
    fireEvent.change(select, { target: { value: '4' } })
    expect(screen.getByText(/The curve shows worked steps through t = 2\. Solve or reveal t = 3 to extend it\./)).toBeInTheDocument()
    expect(screen.queryByText(/The curve stops at the previous worked update/)).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Go to t = 3' }))
    expect(select.value).toBe('2')
    expect(screen.getByText(/The curve stops at the previous worked update/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Go to t =/ })).not.toBeInTheDocument()
    // The timeline axis uses whole-number ticks, like the curve.
    const timeline = screen.getByRole('img', { name: /^Individual follow-up/ })
    expect([...timeline.querySelectorAll('text.chart-tick')].map(t => t.textContent)).toEqual(['0', '1', '2', '3', '4', '5', '6', '7'])
  })

  it('offers a hint and worked answer without permanently blocking lesson navigation', () => {
    render(<App />)
    fireEvent.change(screen.getByLabelText('Selected observation time'), { target: { value: '2' } })
    fireEvent.click(screen.getByRole('button', { name: 'Need a hint?' }))
    expect(screen.getByText(/Everyone with follow-up time ≥ 3/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Show worked answer' }))
    expect(screen.queryByText(/The curve stops at the previous worked update/)).not.toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Selected observation time'), { target: { value: '5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Show worked answer' }))
    fireEvent.click(screen.getByLabelText('95% pointwise CI'))
    expect(screen.getByText(/At a terminal zero, the log-log confidence bounds are unavailable/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Previous/ })).not.toBeDisabled()
  })

  it('uses the shared risk-set trace for Nelson-Aalen and distinguishes its survival transformation', () => {
    render(<App />)
    chooseModule(/Nelson–Aalen/)
    expect(screen.getByRole('heading', { name: 'Add risk. Understand survival.' })).toBeInTheDocument()
    const trace = screen.getByRole('table', { name: /Nelson-Aalen calculation at each observation time/ })
    const time3 = within(trace).getByRole('button', { name: 'Inspect time 3' })
    fireEvent.click(time3)
    expect(screen.getByLabelText('Selected observation time')).toHaveValue('2')
    expect(within(time3.closest('tr')!).getByText('0.4583')).toBeInTheDocument()
    expect(within(trace).getByText('1.7917')).toBeInTheDocument() // 43/24, not -log(terminal KM).
    fireEvent.click(screen.getByLabelText('Compare KM with exp(−NA)'))
    expect(screen.getByRole('img', { name: 'Kaplan-Meier compared with exponential of negative Nelson-Aalen' })).toBeInTheDocument()
    expect(screen.getByText('exp(−Nelson–Aalen)')).toBeInTheDocument()
    expect(screen.getByText(/KM reaches 0 while NA remains finite/)).toBeInTheDocument()
  })

  it('shows the R-verified log-rank result and preserves it when group selections are reversed', () => {
    render(<App />)
    chooseModule(/Compare groups/)
    expect(screen.getByText('0.0318')).toBeInTheDocument() // Q=5/157.
    expect(screen.getByText('0.8584')).toBeInTheDocument()
    const first = screen.getByLabelText('Compare group')
    const second = screen.getByLabelText('With group')
    fireEvent.change(first, { target: { value: 'B' } })
    expect(screen.queryByText('0.8584')).not.toBeInTheDocument()
    fireEvent.change(second, { target: { value: 'A' } })
    expect(screen.getByText('0.8584')).toBeInTheDocument()
    const table = screen.getByRole('table', { name: 'Two-group log-rank calculation' })
    expect(within(table).getByRole('columnheader', { name: 'Observed A' })).toBeInTheDocument()
    expect(within(table).getByRole('columnheader', { name: 'Observed B' })).toBeInTheDocument()
    expect(within(table).getByRole('columnheader', { name: 'Expected A' })).toBeInTheDocument()
    expect(within(table).getByRole('columnheader', { name: 'Expected B' })).toBeInTheDocument()
    fireEvent.click(within(table).getByRole('button', { name: '7' }))
    expect(screen.getByText('Expected events in A:')).toBeInTheDocument()
    const terminal = within(table).getByRole('button', { name: '7' }).closest('tr')!
    expect(within(terminal).getAllByText('0')).toHaveLength(4) // A risk, A observed, A expected, zero variance.
    expect(screen.getByText(/does not establish a causal effect/)).toBeInTheDocument()
  })

  it('changes observed censoring while preserving the complete-event reference, and exposes reproducible controls', () => {
    render(<App />)
    chooseModule(/Censoring lab/)
    expect(screen.getByRole('heading', { name: 'Change what you can observe.' })).toBeInTheDocument()
    const graph = screen.getByRole('img', { name: 'Observed censored versus complete-event empirical survival' })
    const beforeComplete = getCurve(graph, 'Complete event data')
    const beforeObserved = getCurve(graph, 'Observed, with censoring')
    fireEvent.change(screen.getByLabelText(/Dropout rate γ/), { target: { value: '0' } })
    expect(getCurve(graph, 'Complete event data')).toBe(beforeComplete)
    expect(getCurve(graph, 'Observed, with censoring')).not.toBe(beforeObserved)
    expect(screen.getByLabelText(/Dropout rate γ/)).toHaveValue('0')

    fireEvent.change(screen.getByLabelText('Sample size'), { target: { value: '250' } })
    expect(screen.getByLabelText('Sample size')).toHaveValue(250)
    expect(within(screen.getByRole('region', { name: 'Simulation cohort summary' })).getByText('/ 250')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Hazard shape'), { target: { value: '0.6' } })
    expect(screen.getByText(/Instantaneous risk decreases over time/)).toBeInTheDocument()
    fireEvent.click(screen.getByLabelText('Show generating population truth'))
    expect(screen.getByText('Generating population S(t)')).toBeInTheDocument()
    expect(screen.getByText('Generating population H(t)')).toBeInTheDocument()
    const seed = screen.getByLabelText('Random seed')
    expect(seed).toHaveValue(6152026)
    fireEvent.click(screen.getByRole('button', { name: /Generate new sample/ }))
    expect(seed).toHaveValue(6152027)
  })

  it('imports renamed columns and keeps every two-of-many comparison on the selected subset', async () => {
    render(<App />)
    chooseModule(/Your own data/)
    const csv = 'subject,days,outcome,arm\np1,1,event,A\np2,4,censored,A\np3,2,event,B\np4,5,event,B\np5,0.5,event,C\np6,7,censored,C\n'
    const file = new File([csv], 'three-groups.csv', { type: 'text/csv' })
    const bytes = new TextEncoder().encode(csv)
    Object.defineProperty(file, 'arrayBuffer', { value: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) })
    fireEvent.change(screen.getByLabelText('Choose a CSV file'), { target: { files: [file] } })
    await screen.findByRole('heading', { name: '1. Preview and choose columns' })
    fireEvent.change(screen.getByLabelText('Follow-up time'), { target: { value: 'days' } })
    fireEvent.change(screen.getByLabelText('Event / censoring status'), { target: { value: 'outcome' } })
    fireEvent.change(screen.getByLabelText('Group (optional)'), { target: { value: 'arm' } })
    fireEvent.change(screen.getByLabelText('Subject ID (optional)'), { target: { value: 'subject' } })
    fireEvent.change(screen.getByLabelText('Code "event" means'), { target: { value: '1' } })
    fireEvent.change(screen.getByLabelText('Code "censored" means'), { target: { value: '0' } })
    fireEvent.change(screen.getByLabelText('Common time unit'), { target: { value: 'days' } })
    fireEvent.click(screen.getByRole('checkbox', { name: /I confirm one independent subject/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Validate mapping' }))
    fireEvent.click(screen.getByRole('button', { name: 'Explore this dataset' }))
    expect(screen.getByRole('heading', { name: 'Pooled Kaplan–Meier survival' })).toBeInTheDocument()
    expect(screen.queryByLabelText('At risk Y')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Compare two groups' }))
    expect(screen.getByLabelText('Compare group')).toHaveValue('')
    expect(screen.getByLabelText('With group')).toHaveValue('')
    expect(screen.queryByRole('table', { name: 'Two-group log-rank calculation' })).not.toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Compare group'), { target: { value: 'A' } })
    fireEvent.change(screen.getByLabelText('With group'), { target: { value: 'B' } })
    expect(screen.getByText((_text, element) => element?.tagName === 'P' && /4 included · 2 excluded/.test(element.textContent ?? ''))).toBeInTheDocument()
    // Independent hand calculation for A/B only: U=1/6, V=17/36, Q=1/17.
    // R pchisq(1/17, 1, lower.tail=FALSE) = 0.8083652.
    expect(screen.getByText('0.0588')).toBeInTheDocument()
    expect(screen.getByText('0.8084')).toBeInTheDocument()
    const logrank = screen.getByRole('table', { name: 'Two-group log-rank calculation' })
    expect(within(logrank).queryByRole('button', { name: '0.5' })).not.toBeInTheDocument()
    expect(within(logrank).queryByRole('button', { name: '7' })).not.toBeInTheDocument()
    const groupPlot = screen.getByRole('img', { name: 'Kaplan-Meier curves for the selected two groups' })
    expect(getCurve(groupPlot, 'Group A')).not.toBeNull()
    expect(getCurve(groupPlot, 'Group B')).not.toBeNull()
    expect(groupPlot.querySelector('[data-series="Group C"]')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Clear data' }))
    expect(screen.queryByRole('table', { name: 'Two-group log-rank calculation' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'three-groups.csv' })).not.toBeInTheDocument()
  })

  it('reports a p-value far below double precision instead of printing zero, and explains why', () => {
    render(<App />)
    chooseModule(/Compare groups/)
    fireEvent.click(screen.getByRole('button', { name: /Large constructed trial/ }))
    expect(screen.getByRole('button', { name: /Large constructed trial/ })).toHaveAttribute('aria-pressed', 'true')
    const summary = document.querySelector('.logrank-summary') as HTMLElement
    expect(within(summary).getByText('1553.9745')).toBeInTheDocument() // R survdiff chisq 1553.97451027872
    expect(within(summary).getByText('7.32 times 10 to the power -340')).toBeInTheDocument()
    expect(summary.textContent).not.toMatch(/0\.0000|< ?1e|Not estimable/)

    const explainer = screen.getByText('Why this p-value never prints as zero').closest('details')!
    const table = within(explainer).getByRole('table', { name: 'The same chi-square tail evaluated three ways' })
    const rows = within(table).getAllByRole('row').slice(1)
    expect(rows[0]!.textContent).toMatch(/^1 − CDF\(Q\)0 \(no digits left\)/)
    expect(rows[1]!.textContent).toMatch(/0 \(no digits left\)/)
    expect(rows[2]!.textContent).toMatch(/log p = −780\.88797/)
    // Q = 50: the textbook route still prints digits, but already wrong in the fifth.
    fireEvent.click(within(explainer).getByRole('button', { name: 'Q = 50' }))
    // R: 1 - pchisq(50, 1) = 1.53743684450092e-12, versus the true 1.53745979442803e-12.
    expect(rows[0]!.textContent).toMatch(/1\.53744 times 10 to the power -12.*relative error/)
    expect(rows[1]!.textContent).toMatch(/1\.53746 times 10 to the power -12/)
    expect(rows[1]!.textContent).not.toMatch(/relative error/)
    fireEvent.change(within(explainer).getByLabelText('Try another statistic Q'), { target: { value: '75' } })
    expect(rows[0]!.textContent).toMatch(/^1 − CDF\(Q\)0 \(no digits left\)/)
    fireEvent.click(within(explainer).getByRole('button', { name: 'Back to this comparison' }))
    expect(within(table).getByRole('columnheader', { name: /Q = 1553\.97/ })).toBeInTheDocument()
  })

  it('keeps log-log as the default band and offers R-verified alternative transforms across modules', () => {
    render(<App />)
    fireEvent.change(screen.getByLabelText('Selected observation time'), { target: { value: '1' } })
    fireEvent.click(screen.getByLabelText('95% pointwise CI'))
    const transform = screen.getByLabelText('Confidence interval transform')
    expect(transform).toHaveValue('log-log')
    const plot = screen.getByRole('img', { name: 'Kaplan-Meier survival curve for the eight-subject lesson' })
    const band = () => plot.querySelector('path[data-band="lesson"]')?.getAttribute('d')
    const logLogBand = band()
    expect(screen.getByText('Shading: 95% pointwise CI (log-log)')).toBeInTheDocument()

    const comparison = screen.getByRole('table', { name: /intervals at the selected time under each transform/ })
    const cells = (label: string) => within(within(comparison).getByRole('button', { name: label }).closest('tr')!).getAllByRole('cell').slice(1).map(cell => cell.textContent)
    // R survfit at t = 2 for the eight subjects (see tests/fixtures/r-reference.json).
    expect(cells('Log-log')).toEqual(['0.3870', '0.9814', '0.5944', 'default'])
    expect(cells('Log')).toEqual(['0.6734', '1.0000', '0.3266', 'upper capped at 1'])
    expect(cells('Plain (linear)')).toEqual(['0.6458', '1.0000', '0.3542', 'upper capped at 1'])
    expect(cells('Logit').slice(0, 2)).toEqual(['0.4627', '0.9827'])
    expect(cells('Arcsine–square root').slice(0, 2)).toEqual(['0.5772', '0.9998'])

    fireEvent.click(within(comparison).getByRole('button', { name: 'Plain (linear)' }))
    expect(transform).toHaveValue('plain')
    expect(band()).not.toBe(logLogBand)
    expect(screen.getByText('Shading: 95% pointwise CI (plain (linear))')).toBeInTheDocument()
    fireEvent.change(transform, { target: { value: 'log-log' } })
    expect(band()).toBe(logLogBand)

    // The choice carries to the group comparison.
    fireEvent.change(transform, { target: { value: 'logit' } })
    chooseModule(/Compare groups/)
    fireEvent.click(screen.getByLabelText('95% pointwise CI'))
    expect(screen.getByLabelText('Confidence interval transform')).toHaveValue('logit')
  })

  it('keeps simulator estimates readable when the generating hazard is far larger', () => {
    render(<App />)
    chooseModule(/Censoring lab/)
    fireEvent.change(screen.getByLabelText('Hazard shape'), { target: { value: '2' } })
    fireEvent.change(screen.getByLabelText(/Scale η/), { target: { value: '5' } })
    fireEvent.change(screen.getByLabelText(/Follow-up horizon τ/), { target: { value: '100' } })
    fireEvent.click(screen.getByLabelText('Show generating population truth'))
    const hazard = screen.getByRole('img', { name: 'Observed censored versus complete-event Nelson-Aalen estimates' })
    const yTicks = [...hazard.querySelectorAll('text.chart-tick[text-anchor="end"]')].map(t => Number(t.textContent))
    // The Weibull H(100) = (100/5)^2 = 400 no longer sets the axis; the empirical NA does.
    expect(Math.max(...yTicks)).toBeLessThan(20)
    expect(screen.getByText('The dashed reference curve continues above the plotted range')).toBeInTheDocument()
    const xTicks = [...hazard.querySelectorAll('text.chart-tick[text-anchor="middle"]')].map(t => t.textContent)
    expect(xTicks).toEqual(['0', '20', '40', '60', '80', '100'])
  })

  it('explains how this lab differs from other Kaplan-Meier tools', () => {
    render(<App />)
    const details = screen.getByText('How this lab differs from other Kaplan–Meier tools').closest('details')!
    expect(within(details).getByRole('link', { name: /Statistics Kingdom/ })).toHaveAttribute('href', 'https://www.statskingdom.com/kaplan-meier.html')
    expect(within(details).getByRole('link', { name: /Public Health MicroSim/ })).toHaveAttribute('href', 'https://dmccreary.github.io/public-health/sims/kaplan-meier-explorer/main.html')
    expect(within(details).getByRole('link', { name: /CTTIR/ })).toHaveAttribute('href', 'https://cttir.github.io/tutorials/shiny/11-survival-curve-builder.html')
    expect(within(details).getByText(/Exact small p-values/)).toBeInTheDocument()
  })

  it('links to numerical notices under the configured static deployment base', () => {
    render(<App />)
    const notices = screen.getByRole('link', { name: 'Numerical source notices' })
    expect(notices).toHaveAttribute('href', './NUMERICS.md')
    const deployedPage = 'https://boqian-dot.github.io/Boqian_Mao_BIOSTAT615_Survival_Project/#lesson'
    expect(new URL(notices.getAttribute('href')!, deployedPage).pathname).toBe('/Boqian_Mao_BIOSTAT615_Survival_Project/NUMERICS.md')
    chooseModule(/Your own data/)
    expect(screen.getByRole('heading', { name: 'Upload and map a CSV' })).toBeInTheDocument()
    expect(screen.getByText(/Records are not uploaded to a server/)).toBeInTheDocument()
  })
})
