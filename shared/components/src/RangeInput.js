import React from 'react';
import '../styles/range-input.scss';

export default function RangeInput({ value, min, max, step = 1, unit = '', disabled, onChange, ...props }) {
  const current = Math.min(max, Math.max(min, value));
  const progress = max > min ? (current - min) / (max - min) * 100 : 0;
  return <input {...props} className="jfRangeInput" type="range" min={min} max={max} step={step}
    disabled={disabled || max <= min} value={current} aria-valuetext={`${current}${unit}`}
    style={{ '--jf-range-progress': `${progress}%` }}
    onChange={event => onChange(event.target.valueAsNumber)} />;
}
