import React, {
  forwardRef, useState
} from 'react';
import {
  elementType, func, node, number, shape, string
} from 'prop-types';

import '../styles/input.scss';

import { IconEyeFilled, IconLockFilled } from './Icon';

const Input = forwardRef(({
  value,
  defaultValue,
  onChange = f => f,
  maxLength,
  prefix = null,
  suffix = null,
  type = 'text',
  readOnly,
  disabled,
  showLockIconInReadOnly = false,
  useDefaultStyleInReadOnly,
  ghost,
  className = '',
  inputClassName,
  required,
  rounded,
  size,
  theme,
  ...props
}, ref) => {
  const isControlled = value != null;

  const [showPassword, setShowPassword] = useState(false);

  const isPasswordType = type === 'password';
  let inputType = type;

  if (isPasswordType) {
    inputType = showPassword ? 'text' : 'password';
  }

  const togglePasswordVisibility = () => setShowPassword(prev => !prev);

  let suffixIcon = null;
  if (isPasswordType) {
    suffixIcon = <IconEyeFilled />;
  } else if (suffix?.icon) {
    suffixIcon = suffix.icon;
  }

  const suffixClick = isPasswordType ? togglePasswordVisibility : suffix?.onClick;

  const isReadOnly = readOnly || disabled;
  const showLockIcon = isReadOnly && showLockIconInReadOnly;
  let suffixIconToShow = suffixIcon;
  if (showLockIcon) {
    suffixIconToShow = <IconLockFilled />;
  } else if (isPasswordType) {
    suffixIconToShow = <IconEyeFilled />;
  }

  const PrefixTag = prefix?.as || null;
  const SuffixTag = suffix?.as || (isPasswordType || showLockIcon ? 'button' : null);

  const prefixContent = prefix?.icon
    ? (typeof prefix.icon === 'function' ? React.createElement(prefix.icon, { className: prefix.className }) : prefix.icon)
    : null;

  return (
    <div className={`jfInput ${className}${theme === 'light' ? ' jfInput--light' : ''}${ghost ? ' jfInput--ghost' : ''} ${useDefaultStyleInReadOnly && isReadOnly ? ' jfInput--readonly-default' : ''}`}>
      {PrefixTag && (
        <PrefixTag
          className={`jfInput--prefix ${prefix?.className || ''}`}
          htmlFor={prefix?.htmlFor}
        >
          {prefixContent}
          {prefix?.text && <span className='jfInput--prefix-text'>{prefix.text}</span>}
        </PrefixTag>
      )}
      <input
        ref={ref}
        {...props}
        {...(isControlled ? { value } : { defaultValue })}
        type={inputType}
        maxLength={maxLength}
        onChange={onChange}
        readOnly={readOnly}
        disabled={disabled}
        required={required}
        className={inputClassName}
      />
      {SuffixTag && (
        <SuffixTag
          className='jfInput--suffix'
          onClick={isReadOnly ? undefined : suffixClick}
          type='button'
          {...(isPasswordType
            ? { 'aria-label': showPassword ? 'Hide password' : 'Show password' }
            : {})}
        >
          {suffixIconToShow && <span className='jfInput--suffix-icon' aria-hidden='true'>{suffixIconToShow}</span>}
        </SuffixTag>
      )}
    </div>
  );
});

Input.defaultProps = {
  prefix: null,
  suffix: null,
  defaultValue: ''
};

Input.propTypes = {
  value: string,
  defaultValue: string,
  onChange: func,
  maxLength: number,
  type: string,
  prefix: shape({
    as: elementType,
    icon: node,
    text: node,
    className: string,
    htmlFor: string
  }),
  suffix: shape({
    as: elementType,
    icon: node,
    onClick: func
  })
};

export default Input;
