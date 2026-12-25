import React, { useEffect, useRef, useState } from 'react';
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import PropTypes from 'prop-types';
import { SketchPicker } from 'react-color';
import '../styles/input-color.scss';
import Input from './Input';

const InputColor = ({ defaultValue = '', value, onChange, colorStyle, size, rounded,
  pickerOptions, errorMessage, disabled = false, readOnly = false, ...props }) => {
  const [innerValue, setInnerValue] = useState(value ?? defaultValue);
  // Picker callbacks can outlive the render that created them.
  const locked = useRef(false);
  locked.current = disabled || readOnly;
  useEffect(() => {
    if (value !== undefined) setInnerValue(value);
    else setInnerValue(defaultValue);
  }, [value, defaultValue]);
  const change = next => {
    if (locked.current) return;
    setInnerValue(next);
    onChange?.({ target: { value: next } });
  };
  return (
    <div className={`jfInputColor ${colorStyle === 'error' ? 'jfInputColor--error' : ''}`}>
      <Input {...props} size={size} rounded={rounded} disabled={disabled} readOnly={readOnly}
        value={innerValue} onChange={event => change(event.target.value)} />
      {errorMessage && <span className="jfInputColor--error-text">{errorMessage}</span>}
      <Popover key={disabled || readOnly ? 'locked' : 'editable'} className="jfInputColor--picker">
        <PopoverButton type="button" disabled={disabled || readOnly}
          style={{ backgroundColor: innerValue || '#fff' }}>
          <span className="sr-only">Open color picker</span>
        </PopoverButton>
        {!(disabled || readOnly) && (
          <PopoverPanel transition anchor="top" className="jfInputColor--popover">
            <SketchPicker color={innerValue} disableAlpha={pickerOptions?.disableAlpha}
              onChange={color => {
                const { r, g, b, a } = color.rgb;
                change(pickerOptions?.preserveAlpha && a < 1 ? `rgba(${r}, ${g}, ${b}, ${a})` : color.hex);
              }} />
          </PopoverPanel>
        )}
      </Popover>
    </div>
  );
};
InputColor.propTypes = {
  defaultValue: PropTypes.string, value: PropTypes.string, onChange: PropTypes.func,
  disabled: PropTypes.bool, readOnly: PropTypes.bool
};
export default InputColor;
