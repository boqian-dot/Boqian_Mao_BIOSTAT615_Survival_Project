/**
 * Compact label for an observed time. Keeps at least four significant digits
 * and every integer digit plus two decimals, so 10000.3 and 10001.7 do not
 * both collapse to "10000" in selectors and trace tables.
 */
export function readable(value: number): string {
  if (!Number.isFinite(value) || Number.isInteger(value)) return String(value)
  const integerDigits = Math.floor(Math.log10(Math.abs(value))) + 1
  const significant = Math.min(15, Math.max(4, integerDigits + 2))
  return Number(value.toPrecision(significant)).toString()
}
