import type { ConfidenceStatus, ConfidenceType, Subject, SurvivalEstimate, SurvivalRow } from './types'
import { assertValidSubjects } from './validation'

/** qnorm(0.975), as used by R survfit for 95% intervals. */
export const Z_975 = 1.959963984540054

export interface ConfidenceTypeInfo {
  id: ConfidenceType
  label: string
  /** The value R accepts in survfit(conf.type = ...). */
  rName: string
  note: string
}

/** Log-log is the default; every alternative uses the same Greenwood variance. */
export const CONFIDENCE_TYPES: readonly ConfidenceTypeInfo[] = [
  { id: 'log-log', label: 'Log-log', rName: 'log-log',
    note: 'Default. Built on log(−log S); bounds always stay inside (0, 1).' },
  { id: 'log', label: 'Log', rName: 'log',
    note: 'R survfit default. Built on log S; the upper bound is capped at 1.' },
  { id: 'plain', label: 'Plain (linear)', rName: 'plain',
    note: 'Ŝ ± z·SE on the probability scale; truncated to [0, 1] when it overshoots.' },
  { id: 'logit', label: 'Logit', rName: 'logit',
    note: 'Built on log(S / (1 − S)); bounds stay inside (0, 1).' },
  { id: 'arcsin', label: 'Arcsine–square root', rName: 'arcsin',
    note: 'Built on arcsin(√S), a variance-stabilizing scale.' },
]

export interface IntervalInput {
  logSurvival: number | null
  greenwood: number
  ciStatus: ConfidenceStatus
}

function logistic(x: number): number {
  if (x >= 0) return 1 / (1 + Math.exp(-x))
  const e = Math.exp(x)
  return e / (1 + e)
}

/**
 * Pointwise interval for one KM step. Formulas follow R survival's
 * survfit_confint with the Greenwood standard error of log S.
 * 1 - S is computed as -expm1(log S), which keeps its relative accuracy
 * when S is close to 1 (where 1 - exp(log S) would cancel).
 */
export function pointwiseInterval(row: IntervalInput, type: ConfidenceType = 'log-log',
  z = Z_975): { lower: number | null; upper: number | null } {
  if (row.ciStatus === 'terminal-zero' || row.logSurvival === null) return { lower: null, upper: null }
  // No events yet: a degenerate [1, 1] for every transform. (R's arcsin returns
  // NaN here because 0 * sqrt(1/0) is NaN; the interval itself is still [1, 1].)
  if (row.ciStatus === 'no-events' || row.greenwood === 0) return { lower: 1, upper: 1 }
  const logS = row.logSurvival
  const se = Math.sqrt(row.greenwood)
  const survival = Math.exp(logS)
  switch (type) {
    case 'log-log': {
      // logS is retained directly to avoid recomputing log(exp(logS)).
      const centre = Math.log(-logS)
      const half = z * se / Math.abs(logS)
      return { lower: Math.exp(-Math.exp(centre + half)), upper: Math.exp(-Math.exp(centre - half)) }
    }
    case 'log':
      return { lower: Math.exp(logS - z * se), upper: Math.min(Math.exp(logS + z * se), 1) }
    case 'plain': {
      const half = z * se * survival
      return { lower: Math.max(survival - half, 0), upper: Math.min(survival + half, 1) }
    }
    case 'logit': {
      const complement = -Math.expm1(logS)
      const centre = logS - Math.log(complement)
      const half = z * se / complement
      return { lower: logistic(centre - half), upper: logistic(centre + half) }
    }
    case 'arcsin': {
      const complement = -Math.expm1(logS)
      const centre = Math.asin(Math.sqrt(survival))
      const half = 0.5 * z * se * Math.sqrt(survival / complement)
      return { lower: Math.sin(Math.max(0, centre - half)) ** 2,
        upper: Math.sin(Math.min(Math.PI / 2, centre + half)) ** 2 }
    }
  }
}

/**
 * KM and ordinary Nelson-Aalen share one exact-time sweep. Both events and
 * censorings at t are in the risk set at t-. No risk-membership matrix is kept.
 * Reference: R survival survfit.formula, stype=1, ctype=1, robust=FALSE.
 */
export function estimateSurvival(subjects: readonly Subject[], confidenceType: ConfidenceType = 'log-log'): SurvivalEstimate {
  assertValidSubjects(subjects)
  const sorted = [...subjects].sort((a, b) => a.time - b.time)
  const rows: SurvivalRow[] = []
  let logSurvival = 0
  let greenwood = 0
  let cumulativeHazard = 0
  let totalEvents = 0
  let terminal = false
  let index = 0

  while (index < sorted.length) {
    const time = sorted[index]!.time
    const risk = sorted.length - index
    let end = index
    let events = 0
    let censored = 0
    while (end < sorted.length && sorted[end]!.time === time) {
      if (sorted[end]!.event === 1) events += 1
      else censored += 1
      end += 1
    }
    totalEvents += events
    const factor = (risk - events) / risk
    const naIncrement = events / risk
    cumulativeHazard += naIncrement
    if (events === risk) {
      terminal = true
    } else if (events > 0 && !terminal) {
      logSurvival += Math.log1p(-events / risk)
      greenwood += events / (risk * (risk - events))
    }

    const ciStatus: ConfidenceStatus = terminal ? 'terminal-zero' : greenwood === 0 ? 'no-events' : 'available'
    const step = { logSurvival: terminal ? null : logSurvival, greenwood, ciStatus }
    const { lower, upper } = pointwiseInterval(step, confidenceType)
    rows.push({ time, risk, events, censored, factor, survival: terminal ? 0 : Math.exp(logSurvival),
      na: cumulativeHazard, naIncrement, ...step, lower, upper })
    index = end
  }

  return { rows, n: sorted.length, events: totalEvents,
    censored: sorted.length - totalEvents, lastTime: rows.at(-1)?.time ?? null }
}

/** The subjects at risk immediately BEFORE the selected time (including ties). */
export function riskSetAt(subjects: readonly Subject[], time: number): Subject[] {
  if (!Number.isFinite(time) || time < 0) throw new RangeError('Selected time must be finite and at least zero.')
  return subjects.filter((subject) => subject.time >= time)
}
