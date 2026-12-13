import { describe, expect, it } from 'vitest'
import { TEACHING_DATA } from '../../src/data/teaching'
import { PRECISION_DATA } from '../../src/data/precision'
import { CONFIDENCE_TYPES, SMALLEST_NORMAL_DOUBLE, Z_975, chiSquare1Tail, estimateSurvival, formatProbability,
  logErfc, logRank, naiveChiSquare1Tail, pointwiseInterval } from '../../src/stats'

const asymptotic = (x: number) => -x * x - Math.log(x) - 0.5 * Math.log(Math.PI)
// Two further terms of erfc(x) ~ exp(-x^2)/(x sqrt(pi)) (1 - 1/(2x^2) + 3/(4x^4) - ...).
const series = (x: number) => asymptotic(x) + Math.log1p(-1 / (2 * x * x) + 3 / (4 * x ** 4))

describe('p-values that never print as zero', () => {
  it('keeps the eight-subject p in fixed notation and small p in scientific notation', () => {
    expect(formatProbability(logRank(TEACHING_DATA).logPValue!)).toMatchObject({ kind: 'fixed', text: '0.8584' })
    expect(formatProbability(Math.log(0.001))).toMatchObject({ kind: 'fixed', text: '0.0010' })
    // The old display printed 0.0000 for any p below 5e-5.
    expect(formatProbability(Math.log(3.2e-5))).toMatchObject({ kind: 'scientific', mantissa: '3.20', exponent: -5 })
  })

  it('carries a mantissa that rounds up to 10 into the exponent and never prints 10^-0', () => {
    expect(formatProbability(Math.log(9.9996e-5))).toMatchObject({ mantissa: '1.00', exponent: -4, text: '1.00 × 10^-4' })
    // p = 1 has log p = -0 (as chiSquare1Tail(0) returns); its exponent must be +0.
    const one = formatProbability(-0, { fixedAbove: Infinity })
    expect(one.text).toBe('1.00 × 10^0')
    expect(one.kind === 'scientific' && Object.is(one.exponent, -0)).toBe(false)
  })

  it('flags probabilities below the normal double range and refuses invalid log-probabilities', () => {
    expect(formatProbability(Math.log(SMALLEST_NORMAL_DOUBLE) + 1)).toMatchObject({ belowNormalRange: false })
    expect(formatProbability(-800)).toMatchObject({ belowNormalRange: true, exponent: -348 })
    for (const bad of [0.1, NaN, -Infinity]) expect(() => formatProbability(bad)).toThrow(RangeError)
  })

  it('reports the constructed 2,000-subject trial as 7.32 × 10^-340 although its double p is 0', () => {
    const result = logRank(PRECISION_DATA)
    expect(result.status).toBe('estimable')
    expect(result.pValue).toBe(0)
    expect(result.logPValue).toBeCloseTo(-780.887974535278, 8) // R pchisq(log.p = TRUE)
    expect(formatProbability(result.logPValue!).text).toBe('7.32 × 10^-340')
  })

  it('shows why: 1 - CDF loses digits by Q = 50 and is exactly 0 from Q = 71', () => {
    const at50 = chiSquare1Tail(50).pValue
    expect(Math.abs(naiveChiSquare1Tail(50) - at50) / at50).toBeGreaterThan(1e-6)
    expect(naiveChiSquare1Tail(71)).toBe(0)
    expect(chiSquare1Tail(71).pValue).toBeGreaterThan(0)
    expect(naiveChiSquare1Tail(1)).toBeCloseTo(chiSquare1Tail(1).pValue, 15)
  })
})

describe('log erfc across the whole finite range', () => {
  it('agrees with the asymptotic series where both apply, then switches to it without a jump', () => {
    // From x = 100 the omitted series terms (~105/(16 x^8)) are far below double precision.
    for (const x of [100, 1e3, 1e5, 1e7, 9.99e7]) {
      expect(Math.abs(logErfc(x) - series(x)) / Math.abs(series(x))).toBeLessThan(1e-15)
    }
    // Past 1e8 the omitted 1/(2x^2) < 5e-17 is below the resolution of x^2 itself.
    expect(logErfc(1e8)).toBe(asymptotic(1e8))
    expect(Math.abs(logErfc(9.99999e7) - asymptotic(9.99999e7)) / 1e16).toBeLessThan(1e-15)
  })

  it('returns a finite log for huge arguments, and -Infinity only when x^2 itself overflows', () => {
    for (const x of [1e60, 1e150]) expect(Number.isFinite(logErfc(x))).toBe(true)
    expect(logErfc(1e200)).toBe(-Infinity)
    expect(chiSquare1Tail(1e300).logPValue).toBeCloseTo(-5e299, -285)
    expect(Number.isNaN(chiSquare1Tail(Number.MAX_VALUE).logPValue)).toBe(false)
  })
})

describe('pointwise interval transforms', () => {
  const step = estimateSurvival(TEACHING_DATA).rows[2]! // t = 3, S = 7/12

  it('reproduces a hand-worked plain interval from the Greenwood sum 1/56 + 2/24 = 17/168', () => {
    expect(step.greenwood).toBeCloseTo(17 / 168, 15)
    const half = Z_975 * Math.sqrt(17 / 168) * (7 / 12)
    const plain = pointwiseInterval(step, 'plain')
    expect(plain.lower).toBeCloseTo(7 / 12 - half, 14)
    expect(plain.upper).toBeCloseTo(7 / 12 + half, 14)
  })

  it('keeps every transform inside [0, 1] and around the estimate, with log-log as the default', () => {
    expect(CONFIDENCE_TYPES[0]!.id).toBe('log-log')
    expect(estimateSurvival(TEACHING_DATA).rows[2]).toMatchObject(pointwiseInterval(step, 'log-log'))
    for (const fixture of [TEACHING_DATA, PRECISION_DATA]) {
      for (const { id } of CONFIDENCE_TYPES) {
        for (const row of estimateSurvival(fixture, id).rows) {
          if (row.ciStatus === 'terminal-zero') { expect([row.lower, row.upper]).toEqual([null, null]); continue }
          expect(row.lower!).toBeGreaterThanOrEqual(0)
          expect(row.upper!).toBeLessThanOrEqual(1)
          expect(row.lower!).toBeLessThanOrEqual(row.survival + 1e-15)
          expect(row.upper!).toBeGreaterThanOrEqual(row.survival - 1e-15)
        }
      }
    }
  })

  it('stays accurate when S is within 1e-12 of 1, where 1 - S would cancel', () => {
    const nearOne = { logSurvival: -1e-12, greenwood: 1e-24, ciStatus: 'available' as const }
    for (const type of ['logit', 'arcsin'] as const) {
      const { lower, upper } = pointwiseInterval(nearOne, type)
      expect(Number.isFinite(lower!) && Number.isFinite(upper!)).toBe(true)
      expect(lower!).toBeLessThan(1)
      expect(upper!).toBeLessThanOrEqual(1)
    }
    // Logit half-width z·se/(1 - S) = 1.96: computed from -expm1, not 1 - exp(log S).
    const { lower } = pointwiseInterval(nearOne, 'logit')
    const centre = -1e-12 - Math.log(-Math.expm1(-1e-12))
    expect(Math.log(lower! / (1 - lower!))).toBeCloseTo(centre - Z_975, 3)
  })
})
