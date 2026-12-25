import React, { useRef } from 'react';
import InputText from './InputText';
import Button from './Button';
import '../styles/collection-controls.scss';

/** Reusable search input and suggestions; callers own lookup and result adaptation. */
export default function PlaceSearch({ id, value, disabled, readOnly, onChange, onSelect, onFocus, theme = 'light',
  results = [], message = '', attribution, label = 'City, ZIP, or coordinates' }) {
  const locked = useRef(false);
  locked.current = disabled || readOnly;
  return (
    <div className={`jfPlaceSearch jfPlaceSearch--${theme}`}>
      <InputText id={id} aria-label={label} value={value} maxLength={256} disabled={disabled} readOnly={readOnly}
        onFocus={onFocus} onChange={event => {
          if (!locked.current) { onChange(event.target.value.slice(0, 256)); }
        }} />
      <div className="jfPlaceSearch__status" aria-live="polite">{message}</div>
      {!!results.length && !(disabled || readOnly) && (
        <div className="jfPlaceSearch__results" role="group" aria-label="Location suggestions">
          {results.map(result => (
            <Button key={result.id} theme={theme} variant="ghost" colorStyle="secondary" onClick={() => {
              if (locked.current) return;
              onSelect(result.value);
            }}>{result.label}</Button>
          ))}
        </div>
      )}
      {attribution && <small>{attribution}</small>}
    </div>
  );
}
