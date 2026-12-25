import React, { forwardRef } from 'react';
import { bool, func, number, string } from 'prop-types';
import { IconLockFilled } from './Icon';

import '../styles/textarea.scss';

const Textarea = forwardRef(({
  maxLength,
  onChange = f => f,
  value,
  resize = 'none',
  autoSize,
  ghost,
  readOnly,
  disabled,
  ...props
}, ref) => {
  const setRef = (el) => {
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
    if (el && autoSize) {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
  };

  return (
    <div className={`jfTextarea-container ${ghost ? 'jfTextarea-container--ghost' : ''} ${readOnly ? 'jfTextarea-container--readonly' : ''}`}>
      <textarea
        ref={setRef}
        {...props}
        value={value}
        maxLength={maxLength}
        onChange={onChange}
        readOnly={readOnly}
        disabled={disabled}
        style={{ resize: resize === 'none' ? 'none' : resize }}
      />
      {readOnly && <IconLockFilled className="jfTextarea-container--lock" width={16} height={16} />}
    </div>
  );
});

Textarea.propTypes = {
  maxLength: number,
  onChange: func,
  value: string,
  resize: string,
  autoSize: bool,
  ghost: bool,
  readOnly: bool,
  disabled: bool
};

export default Textarea;
