import React from 'react';
import { bool, func, string } from 'prop-types';

import '../styles/toggle.scss';

const Toggle = ({
  checked,
  onChange,
  onClick,
  ariaLabel,
  readOnly,
  error,
  loader,
  type = 'checkbox',
  size,
  disabled,
  ...props
}) => (
  <label
    className={`widgets-toggle ${error ? 'widgets-toggle--error' : ''} ${loader ? 'widgets-toggle--loader' : ''}`}
    aria-label={ariaLabel}
    aria-checked={type === 'checkbox' ? !!checked : undefined}
    aria-pressed={type === 'button' ? !!checked : undefined}
    onClick={(e) => {
      if (readOnly || loader || disabled) {
        e.preventDefault();
        return;
      }
      if (onClick) onClick(e);
    }}
  >
    {loader && <span className='widgets-toggle--loader-spinner' />}
    <input
      className='widgets-toggle--input'
      type={type}
      checked={type === 'checkbox' ? checked : undefined}
      onChange={readOnly || loader ? undefined : onChange}
      disabled={readOnly || loader || disabled}
      {...props}
    />
    <span className='widgets-toggle--slider' />
  </label>
);

Toggle.propTypes = {
  checked: bool.isRequired,
  onChange: func,
  onClick: func,
  ariaLabel: string,
  readOnly: bool,
  error: bool,
  loader: bool,
  type: string,
  size: string,
  disabled: bool
};

export default Toggle;
