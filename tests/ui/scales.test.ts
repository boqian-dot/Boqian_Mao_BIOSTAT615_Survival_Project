import { describe, expect, it } from 'vitest'
import { niceCeiling, niceStep, niceTicks } from '../../src/components/chartScale'
import { readable } from '../../src/format'

describe('round-number chart axes', () => {
  it('chooses 1, 2, 2.5 or 5 x 10^k steps and never extends past the data range', () => {
    expect(niceTicks(7, 7)).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
    expect(niceTicks(24, 7)).toEqual([0, 5, 10, 15, 20])
    expect(niceTicks(100, 7)).toEqual([0, 20, 40, 60, 80, 100])
    expect(niceTicks(21976, 7)).toEqual([0, 5000, 10000, 15000, 20000])
    expect(niceTicks(1, 4)).toEqual([0, 0.25, 0.5, 0.75, 1])
    expect(niceStep(0, 4)).toBe(1)
  })

  it('rounds a cumulative-hazard ceiling up to a tick, never below 1', () => {
    expect(niceCeiling(43 / 24, 4)).toBe(2)
    expect(niceCeiling(0.3, 4)).toBe(1)
    expect(niceCeiling(5.2, 4)).toBe(6)
  })
})

describe('observation-time labels', () => {
  it('keeps distinct large times distinct and short times short', () => {
    expect(readable(10000.3)).toBe('10000.3')
    expect(readable(10001.7)).toBe('10001.7')
    expect(readable(10000.3)).not.toBe(readable(10000.1))
    expect(readable(0.04423)).toBe('0.04423')
    expect(readable(1.23456)).toBe('1.235')
    expect(readable(7)).toBe('7')
  })
})
