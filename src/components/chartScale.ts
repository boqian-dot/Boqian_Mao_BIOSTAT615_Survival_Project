/** A 1, 2, 2.5 or 5 x 10^k step giving about `target` intervals across [0, max]. */
export function niceStep(max: number, target: number): number {
  if (!(max > 0) || !Number.isFinite(max)) return 1
  const raw = max / Math.max(1, target)
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const normalized = raw / magnitude
  const factor = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 2.5 ? 2.5 : normalized <= 5 ? 5 : 10
  return factor * magnitude
}

/** Round-number ticks from 0 up to (never beyond) max. */
export function niceTicks(max: number, target: number): number[] {
  const step = niceStep(max, target)
  const count = Math.floor(max / step + 1e-9)
  return Array.from({ length: count + 1 }, (_, index) => Number((index * step).toPrecision(12)))
}

/** An axis ceiling at least `floor`, rounded up to a nice tick above the data. */
export function niceCeiling(dataMax: number, target: number, floor = 1): number {
  const padded = Math.max(floor, dataMax * 1.05)
  const step = niceStep(padded, target)
  return Math.max(floor, Number((Math.ceil(padded / step - 1e-9) * step).toPrecision(12)))
}
