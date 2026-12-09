import { useId, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

export function Lab({ children, controls }: { children: ReactNode; controls: ReactNode }) {
  return <div className="lab-layout"><div className="lab-stage">{children}</div><div className="lab-controls">{controls}</div></div>;
}

export function Range({ label, value, min, max, step = 1, onChange }: {
  label: string; value: number; min: number; max: number; step?: number; onChange: (value: number) => void;
}) {
  const id = useId();
  return <div className="range-control">
    <div className="range-heading"><label htmlFor={id}>{label}</label><output aria-hidden="true">{value}</output></div>
    <input id={id} type="range" value={value} min={min} max={max} step={step} onChange={(event) => onChange(event.target.valueAsNumber)} />
  </div>;
}

export function Reset({ onClick }: { onClick: () => void }) {
  return <button type="button" className="button secondary" onClick={onClick}><RotateCcw size={15} aria-hidden="true" /> Reset</button>;
}

export function reducedMotion() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduced';
}
