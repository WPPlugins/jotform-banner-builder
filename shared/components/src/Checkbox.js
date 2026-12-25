import React, { forwardRef } from 'react';
import classnames from 'classnames';
import { bool, func, oneOf, string } from 'prop-types';

import '../styles/checkbox.scss';

import { IconCheck, IconMinus } from './Icon';
import ChoiceLabel from './ChoiceLabel';
import { useFormControl } from './contexts';

const Checkbox = forwardRef((props, ref) => {
  const {
    checked,
    label,
    description,
    onChange,
    onClick,
    size = 'medium',
    theme = 'light',
    indeterminate,
    error,
    compact,
    variant = 'ghost',
    id,
    truncate,
    style,
    ...rest
  } = useFormControl(props, {
    size: 'medium',
    theme: 'light',
    disabled: false
  }, ['disabled', 'size', 'theme']);

  const hasLabel = label && label.length > 0;
  const hasDescription = description && description.length > 0;

  const checkmarkClass = classnames(
    'jfCheckbox--checkmark',
    `jfCheckbox--${size}`,
    { 'jfCheckbox--error': error }
  );

  const inputRef = React.useRef(null);
  const mergedRef = (node) => {
    inputRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  React.useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = !!indeterminate;
    }
  }, [indeterminate]);

  const checkIcon = (
    <span className={checkmarkClass}>
      <input
        type="checkbox"
        id={id}
        checked={checked}
        ref={mergedRef}
        onChange={onChange}
        onClick={onClick}
        disabled={rest.disabled}
        {...rest}
      />
      {checked && !indeterminate && <IconCheck className="jfCheckbox__icon" />}
      {indeterminate && <IconMinus className="jfCheckbox__icon" />}
    </span>
  );

  if (hasLabel || hasDescription) {
    return (
      <ChoiceLabel
        style={style}
        id={id}
        input={checkIcon}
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

  return checkIcon;
});

Checkbox.displayName = 'Checkbox';

Checkbox.propTypes = {
  checked: bool.isRequired,
  label: string,
  description: string,
  onChange: func,
  onClick: func,
  size: oneOf(['small', 'medium', 'large']),
  indeterminate: bool,
  error: bool,
  compact: bool,
  variant: oneOf(['ghost', 'filled']),
  id: string,
  truncate: oneOf(['both', 'description', 'label'])
};

export default Checkbox;
