import { useState } from 'react';
import { chiSquare1Tail, formatProbability, naiveChiSquare1Tail, SMALLEST_NORMAL_DOUBLE } from '../stats';

const minus = (value: number | string) => String(value).replace('-', '−');

/** m × 10^e with a real superscript, plus a spoken form for screen readers. */
function Scientific({ mantissa, exponent }: { mantissa: string; exponent: number }) {
  return <span className="p-scientific"><span aria-hidden="true">{mantissa} × 10<sup>{minus(exponent)}</sup></span><span className="sr-only">{mantissa} times 10 to the power {exponent}</span></span>;
}

/** A p-value from log p: four decimals when p ≥ 0.001, otherwise m × 10^e. Never prints 0. */
export function PValue({ logPValue }: { logPValue: number }) {
  const shown = formatProbability(logPValue);
  return shown.kind === 'fixed' ? <>{shown.text}</> : <Scientific mantissa={shown.mantissa} exponent={shown.exponent} />;
}

function Exponential({ value, digits }: { value: number; digits: number }) {
  const [mantissa = '', exponent = '0'] = value.toExponential(digits).split('e');
  return <Scientific mantissa={mantissa} exponent={Number(exponent)} />;
}

/** A double for the comparison table: six significant digits, or what went wrong. */
function DoubleValue({ value, truth }: { value: number; truth: number }) {
  if (value === 0) return <>0 <small>(no digits left)</small></>;
  const relative = truth > 0 ? Math.abs(value - truth) / truth : 0;
  return <><Exponential value={value} digits={5} />{relative > 1e-12 && <small> (relative error <Exponential value={relative} digits={1} />)</small>}{value < SMALLEST_NORMAL_DOUBLE && <small> (subnormal: fewer than 53 significant bits)</small>}</>;
}

const PRESETS = [50, 75, 1500, 10000];

/**
 * Why the reported p-value never rounds to zero: the same tail evaluated three
 * ways in IEEE-754 double precision, for the current statistic or a typed one.
 */
export function PrecisionExplainer({ statistic }: { statistic: number }) {
  const [custom, setCustom] = useState<number | null>(null);
  const [draft, setDraft] = useState('');
  const q = custom ?? statistic;
  const tail = chiSquare1Tail(q);
  const naive = naiveChiSquare1Tail(q);
  const shown = formatProbability(tail.logPValue, { fixedAbove: Infinity, significant: 6 });
  const truth = tail.pValue;
  return <details className="precision-note">
    <summary><span className="methods-icon">p</span> Why this p-value never prints as zero</summary>
    <div className="precision-body">
      <p>The log-rank p-value is the χ²₁ upper tail, p = P(χ²₁ ≥ Q) = erfc(√(Q/2)). In double precision the order of operations decides whether any digits survive:</p>
      <div className="table-scroll"><table className="data-table precision-table">
        <caption className="sr-only">The same chi-square tail evaluated three ways</caption>
        <thead><tr><th>Route</th><th>Result for Q = {q.toPrecision(6)}</th><th>What limits it</th></tr></thead>
        <tbody>
          <tr><td>1 − CDF(Q)</td><td><DoubleValue value={naive} truth={truth} /></td><td>Cancellation: the CDF is rounded to a double near 1 (spacing 2⁻⁵³ ≈ 1.1 × 10⁻¹⁶), so the subtraction loses digits and returns exactly 0 once p &lt; 5.6 × 10⁻¹⁷ (Q &gt; 70.1).</td></tr>
          <tr><td>erfc(√(Q/2)) as a double</td><td><DoubleValue value={truth} truth={truth} /></td><td>Underflow: no cancellation, but a double cannot hold p below 2.2 × 10⁻³⁰⁸ at full precision (Q &gt; 1409) or at all below 4.9 × 10⁻³²⁴ (Q &gt; 1481).</td></tr>
          <tr className="row-selected"><td><strong>log p, then base 10 (reported)</strong></td><td>log p = {minus(tail.logPValue.toPrecision(8))}<br />log₁₀ p = {minus(shown.log10.toPrecision(8))}<br />p = {shown.kind === 'scientific' && <Scientific mantissa={shown.mantissa} exponent={shown.exponent} />}</td><td>Only the relative accuracy of log p, which stays near machine precision for every finite Q.</td></tr>
        </tbody>
      </table></div>
      <p className="helper">The app evaluates log erfc(x) = −x² + log R(x) with Cephes rational approximations and never exponentiates the tail. It then splits log₁₀ p into an integer exponent and a mantissa between 1 and 10. Reference tests compare log p with R’s <code>pchisq(Q, 1, lower.tail = FALSE, log.p = TRUE)</code> up to Q = 10⁶, where R’s own double result is 0.</p>
      <div className="precision-try">
        <label className="field"><span>Try another statistic Q</span><input type="number" min="0" step="any" inputMode="decimal" value={draft} placeholder={statistic.toPrecision(6)} onChange={e => {
          setDraft(e.target.value);
          const next = Number(e.target.value);
          if (e.target.value.trim() !== '' && Number.isFinite(next) && next >= 0) setCustom(next);
        }} /></label>
        <div className="precision-presets">{PRESETS.map(value => <button type="button" className="button button-secondary" key={value} onClick={() => { setCustom(value); setDraft(String(value)); }}>Q = {value.toLocaleString()}</button>)}
          {custom !== null && <button type="button" className="text-button" onClick={() => { setCustom(null); setDraft(''); }}>Back to this comparison</button>}</div>
      </div>
    </div>
  </details>;
}
