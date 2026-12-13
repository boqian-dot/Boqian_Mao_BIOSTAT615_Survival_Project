import type { Subject } from '../stats/types'

/**
 * A constructed (not real) two-arm cohort of 2,000 subjects whose log-rank
 * p-value is about 10^-339: below the smallest double, so exp(log p) is 0.
 * Integer arithmetic only, so reference/generate_fixtures.R rebuilds the
 * identical records without sharing a random-number generator:
 *   Control   i = 1..1000: time = 1 + (37 i mod 60),   event unless i mod 8 = 0
 *   Treatment i = 1..1000: time = 25 + (53 i mod 150), event unless i mod 3 = 0
 */
export const PRECISION_DATA: Subject[] = [
  ...Array.from({ length: 1000 }, (_, k): Subject => {
    const i = k + 1
    return { id: `C${i}`, time: 1 + (37 * i) % 60, event: i % 8 === 0 ? 0 : 1, group: 'Control' }
  }),
  ...Array.from({ length: 1000 }, (_, k): Subject => {
    const i = k + 1
    return { id: `T${i}`, time: 25 + (53 * i) % 150, event: i % 3 === 0 ? 0 : 1, group: 'Treatment' }
  }),
]
