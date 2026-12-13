import { createContext, useContext, useState, type ReactNode } from 'react';
import { CONFIDENCE_TYPES, pointwiseInterval, type ConfidenceType, type SurvivalRow } from '../stats';

interface ConfidenceChoice { type: ConfidenceType; setType: (type: ConfidenceType) => void }
const ConfidenceContext = createContext<ConfidenceChoice>({ type: 'log-log', setType: () => undefined });

/** One transform choice for the whole app, so it carries across modules. */
export function ConfidenceTypeProvider({ children }: { children: ReactNode }) {
  const [type, setType] = useState<ConfidenceType>('log-log');
  return <ConfidenceContext.Provider value={{ type, setType }}>{children}</ConfidenceContext.Provider>;
}
export const useConfidenceType = () => useContext(ConfidenceContext);
export const confidenceInfo = (type: ConfidenceType) => CONFIDENCE_TYPES.find(item => item.id === type) ?? CONFIDENCE_TYPES[0]!;

export function ConfidenceToggle({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  const { type, setType } = useConfidenceType();
  return <div className="ci-controls">
    <label className="checkbox-label"><input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} /><span>95% pointwise CI</span></label>
    {checked && <label className="ci-type"><span>Transform</span><select aria-label="Confidence interval transform" value={type} onChange={e => setType(e.target.value as ConfidenceType)}>
      {CONFIDENCE_TYPES.map(item => <option key={item.id} value={item.id}>{item.label}{item.id === 'log-log' ? ' (default)' : ''}</option>)}
    </select></label>}
  </div>;
}

const four = (value: number | null) => value === null ? '—' : value.toFixed(4);

/** The selected KM step's interval under every transform, side by side. */
export function IntervalComparison({ row, timeLabel }: { row: SurvivalRow; timeLabel: string }) {
  const { type, setType } = useConfidenceType();
  if (row.ciStatus !== 'available') return null;
  const info = confidenceInfo(type);
  return <details className="interval-compare">
    <summary>Compare all five transforms at t = {timeLabel}</summary>
    <p className="helper">Same estimate Ŝ = {row.survival.toFixed(4)}, same Greenwood variance of log Ŝ ({row.greenwood.toFixed(4)}). Only the scale on which ±1.96 standard errors is applied changes. Select a transform to redraw the band.</p>
    <div className="table-scroll"><table className="data-table interval-table">
      <caption className="sr-only">95% pointwise intervals at the selected time under each transform</caption>
      <thead><tr><th>Transform</th><th>Lower</th><th>Upper</th><th>Width</th><th>Note</th></tr></thead>
      <tbody>{CONFIDENCE_TYPES.map(item => {
        const bounds = pointwiseInterval(row, item.id);
        const notes = [bounds.lower === 0 && 'lower truncated at 0', bounds.upper === 1 && 'upper capped at 1'].filter(Boolean).join('; ');
        return <tr key={item.id} className={item.id === type ? 'row-selected' : ''}>
          <td><button type="button" className="table-time" aria-pressed={item.id === type} onClick={() => setType(item.id)}>{item.label}</button></td>
          <td>{four(bounds.lower)}</td><td>{four(bounds.upper)}</td>
          <td>{bounds.lower === null || bounds.upper === null ? '—' : (bounds.upper - bounds.lower).toFixed(4)}</td>
          <td>{notes || (item.id === 'log-log' ? 'default' : item.id === 'log' ? 'R default' : '')}</td>
        </tr>;
      })}</tbody>
    </table></div>
    <p className="helper">{info.label}: {info.note} Each row matches R <code>survfit(conf.type = "{info.rName}")</code> in the reference tests.</p>
  </details>;
}
