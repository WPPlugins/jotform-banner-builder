import React, { useContext } from 'react';
import { bool, node, string } from 'prop-types';

import '../styles/form.scss';

import { FormControlContext } from './contexts';

const FormLabel = ({
  children,
  description,
  className,
  required,
  compact,
  htmlFor: htmlForProp,
  ...rest
}) => {
  const formControlContext = useContext(FormControlContext);
  const htmlFor = htmlForProp ?? formControlContext?.id;

  return (
    <label className={`jfFormLabel ${className || ''}`} htmlFor={htmlFor} {...rest}>
      <strong className="jfFormLabel--text">
        {children}
        {required && <span className="jfFormLabel--required"> *</span>}
      </strong>
      {description && (
        <span
          className={`jfFormLabel--description${compact ? ' jfFormLabel--description-compact' : ''}`}
        >
          {description}
        </span>
      )}
    </label>
  );
};

FormLabel.propTypes = {
  children: node,
  description: string,
  className: string,
  size: string,
  htmlFor: string,
  required: bool,
  compact: bool,
  theme: string
};

export default FormLabel;
