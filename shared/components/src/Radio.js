import React, { forwardRef } from 'react';
import classnames from 'classnames';
import { bool, func, oneOf, string } from 'prop-types';

import '../styles/radio.scss';

import ChoiceLabel from './ChoiceLabel';
import { useFormControl } from './contexts';

const Radio = forwardRef((props, ref) => {
  const {
    checked,
    label,
    description,
    onChange,
    size = 'medium',
    theme = 'light',
    error,
    compact,
    variant = 'ghost',
    id,
    value,
    truncate,
    ...rest
  } = useFormControl(props, { disabled: false }, ['disabled']);

  const hasLabel = label && label.length > 0;
  const hasDescription = description && description.length > 0;

  const checkmarkClass = classnames(
    'jfRadio--checkmark',
    `jfRadio--${size}`,
    { 'jfRadio--error': error }
  );

  const radioIcon = (
    <span className={checkmarkClass}>
      <input
        type="radio"
        id={id}
        checked={!!checked}
        value={value}
        ref={ref}
        onChange={onChange}
        disabled={rest.disabled}
        {...rest}
      />
      {!!checked && <span className="jfRadio--checkmark-inner" />}
    </span>
  );

  if (hasLabel || hasDescription) {
    return (
      <ChoiceLabel
        id={id}
        input={radioIcon}
        description={description}
        label={label}
        size={size}
        disabled={rest.disabled}
        theme={theme}
        truncate={truncate}
        compact={compact}
        variant={variant}
      />
    );
  }

  return radioIcon;
});

Radio.displayName = 'Radio';

Radio.propTypes = {
  checked: bool.isRequired,
  label: string,
  description: string,
  onChange: func.isRequired,
  size: oneOf(['small', 'medium', 'large']),
  theme: oneOf(['light', 'dark']),
  error: bool,
  compact: bool,
  variant: oneOf(['ghost', 'filled']),
  id: string,
  value: string,
  truncate: oneOf(['both', 'description', 'label'])
};

export default Radio;
