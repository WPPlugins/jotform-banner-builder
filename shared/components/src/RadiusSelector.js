import React from 'react';
import Button from './Button';
import '../styles/collection-controls.scss';

export default function RadiusSelector({ options = [], value = 20, disabled, readOnly, theme = 'light', onChange }) {
  const nearest = options.reduce((best, option) => (!best
    || Math.abs(Number(option.value) - Number(value)) < Math.abs(Number(best.value) - Number(value))
    ? option : best), null);
  return (
    <div role="group" aria-label="Corner radius" className={`jfRadiusSelector jfRadiusSelector--${theme}`}>
      {options.map(option => (
        <Button key={option.value} disabled={disabled || readOnly} aria-pressed={nearest === option}
          className="jfRadiusSelector__option" theme={theme} variant="ghost" colorStyle="secondary"
          onClick={() => { if (!disabled && !readOnly) onChange(Number(option.value)); }}>
          <span className="jfRadiusSelector__tile" aria-hidden="true">
            <span className="jfRadiusSelector__preview" style={{ borderRadius: { square: 0, rounded: 8, circular: 100 }[option.shape] ?? option.value }} />
          </span>
          {['Square', 'Rounded', 'Circular'].includes(option.label) ? `${option.label} Corners` : option.label}
        </Button>
      ))}
    </div>
  );
}
