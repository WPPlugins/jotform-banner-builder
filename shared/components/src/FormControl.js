import React from 'react';
import classnames from 'classnames';
import { bool, node, string } from 'prop-types';

import '../styles/form.scss';

import { FormControlContext } from './contexts';

const FormControl = ({
  id,
  children,
  className,
  size = 'medium',
  theme = 'light',
  compact: compactProp,
  colorStyle,
  disabled,
  required,
  rounded,
  readOnly,
  themeClasses,
  ...props
}) => {
  const compact = compactProp;

  const formControlClass = classnames(
    'jfFormControl',
    'magnet-form-control',
    { 'jfFormControl--compact': compact },
    className
  );

  const contextValue = {
    id,
    colorStyle,
    size,
    disabled,
    required,
    readOnly,
    theme,
    compact,
    rounded
  };

  return (
    <FormControlContext.Provider value={contextValue}>
      <div
        id={id}
        className={formControlClass}
        data-size={size}
        data-theme={theme}
        {...props}
      >
        {children}
      </div>
    </FormControlContext.Provider>
  );
};

FormControl.propTypes = {
  id: string,
  children: node,
  className: string,
  size: string,
  theme: string,
  compact: bool,
  colorStyle: string,
  disabled: bool,
  required: bool,
  rounded: string,
  readOnly: bool,
  themeClasses: string
};

FormControl.defaultProps = {
  size: 'medium',
  theme: 'light'
};

export default FormControl;
