import React, { forwardRef } from 'react';
import classnames from 'classnames';
import { bool, func, node, string } from 'prop-types';

import '../styles/dropdown.scss';

import { IconLockFilled } from './Icon';
import { useFormControl } from './contexts';

const Select = forwardRef((props, ref) => {
  const {
    children,
    value,
    onChange,
    size = 'medium',
    disabled,
    readOnly,
    required,
    rounded,
    colorStyle,
    showLockIconInReadOnly = false,
    id,
    theme,
    className,
    ...rest
  } = useFormControl(props, {
    size: 'medium',
    theme: 'light',
    rounded: 'both'
  });

  const isReadOnly = !!readOnly;
  const isDisabled = !!disabled || isReadOnly;
  const showLockIcon = isReadOnly && showLockIconInReadOnly;

  const selectClass = classnames(
    'jfSelect',
    `jfSelect--${size}`,
    `jfSelect--${theme}`,
    { 'jfSelect--readonly': isReadOnly },
    { 'jfSelect--with-lock': showLockIcon },
    className
  );

  return (
    <div className={selectClass}>
      <select
        ref={ref}
        id={id}
        value={value ?? ''}
        onChange={onChange}
        disabled={isDisabled}
        required={required}
        {...rest}
      >
        {children}
      </select>
      {showLockIcon && (
        <span className="jfSelect--lock" aria-hidden>
          <IconLockFilled />
        </span>
      )}
    </div>
  );
});

Select.displayName = 'Select';

Select.propTypes = {
  children: node,
  value: string,
  onChange: func,
  size: string,
  disabled: bool,
  readOnly: bool,
  required: bool,
  rounded: string,
  colorStyle: string,
  showLockIconInReadOnly: bool,
  id: string,
  theme: string
};

export default Select;

export const SelectGroup = (props) => <optgroup {...props} />;
