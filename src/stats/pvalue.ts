/** Smallest positive normal double; below it a double keeps fewer significant bits. */
export const SMALLEST_NORMAL_DOUBLE = 2.2250738585072014e-308

export type FormattedProbability =
  | { kind: 'fixed'; text: string; log10: number; belowNormalRange: false }
  | { kind: 'scientific'; text: string; mantissa: string; exponent: number; log10: number; belowNormalRange: boolean }

/**
 * Format a probability from its natural logarithm, so the reported value
 * stays exact to the shown digits even when exp(logP) underflows to zero.
 * p >= fixedAbove is shown with four decimals; smaller values as
 * m.mm x 10^e with `significant` significant digits. Never prints zero.
 */
export function formatProbability(logP: number, { fixedAbove = 1e-3, significant = 3 } = {}): FormattedProbability {
  if (Number.isNaN(logP) || logP > 0) throw new RangeError('A log-probability must be a number at most zero.')
  if (logP === -Infinity) throw new RangeError('The probability is exactly zero; there is no finite log-probability to format.')
  const log10 = logP / Math.LN10
  const p = Math.exp(logP)
  if (p >= fixedAbove) return { kind: 'fixed', text: p.toFixed(4), log10, belowNormalRange: false }
  // log10(p) = exponent + log10(mantissa), with 1 <= mantissa < 10.
  // "+ 0" turns the -0 from log p = -0 (p = 1) into +0, so it never prints "10^-0".
  let exponent = Math.floor(log10) + 0
  let mantissa = (10 ** (log10 - exponent)).toFixed(significant - 1)
  // Rounding such as 9.996 -> "10.00" carries into the exponent.
  if (Number(mantissa) >= 10) {
    exponent += 1
    mantissa = (1).toFixed(significant - 1)
  }
  return { kind: 'scientific', text: `${mantissa} × 10^${exponent}`, mantissa, exponent, log10,
    belowNormalRange: logP < Math.log(SMALLEST_NORMAL_DOUBLE) }
}
