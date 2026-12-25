import React from 'react';
import classnames from 'classnames';
import { bool, node, oneOf, string } from 'prop-types';

import '../styles/choice-label.scss';

const ChoiceLabel = ({
  style = {},
  className,
  description,
  disabled,
  id,
  input,
  label,
  size = 'medium',
  theme = 'light',
  truncate,
  compact = false,
  variant = 'ghost'
}) => {
  const hasDescription = description?.length > 0;
  const hasLabel = label?.length > 0;

  const labelClass = classnames(
    'magnet-choice-label',
    `magnet-choice-label--${size}`,
    `magnet-choice-label--${theme}`,
    `magnet-choice-label--${variant}`,
    { 'magnet-choice-label--compact': compact },
    { 'magnet-choice-label--disabled': disabled },
    truncate && `magnet-choice-label--truncate-${truncate}`,
    className
  );

  return (
    <label className={labelClass} htmlFor={id} style={style}>
      {input}
      <span className="magnet-choice-label__container">
        {hasLabel && (
          <span className="magnet-choice-label__text">
            {label}
          </span>
        )}
        {hasDescription && (
          <span className="magnet-choice-label__description">
            {description}
          </span>
        )}
      </span>
    </label>
  );
};

ChoiceLabel.propTypes = {
  className: string,
  description: string,
  disabled: bool,
  id: string,
  input: node.isRequired,
  label: string,
  size: oneOf(['small', 'medium', 'large']),
  theme: oneOf(['light', 'dark']),
  truncate: oneOf(['both', 'description', 'label']),
  compact: bool,
  variant: oneOf(['ghost', 'filled'])
};

ChoiceLabel.defaultProps = {
  description: '',
  label: '',
  disabled: false,
  size: 'medium',
  theme: 'light',
  compact: false,
  variant: 'ghost'
};

export default ChoiceLabel;
