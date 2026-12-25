import React from 'react';
import classnames from 'classnames';
import { bool, node, oneOf, string } from 'prop-types';

import '../styles/indicator.scss';

const Indicator = ({
  className,
  children,
  colorStyle = 'primary',
  invert = false,
  outline = false,
  size = 'medium',
  text,
  theme = 'light',
  icon: Icon,
  ...rest
}) => {
  const hasChildren = React.Children.count(children) > 0 || !!text;

  const indicatorClass = classnames(
    'magnet-indicator',
    `magnet-indicator--${size}`,
    `magnet-indicator--${colorStyle}`,
    `magnet-indicator--${theme}`,
    { 'magnet-indicator--invert': invert },
    { 'magnet-indicator--outline': outline },
    { 'magnet-indicator--has-children': hasChildren },
    { 'magnet-indicator--has-icon': !!Icon },
    className
  );

  return (
    <span className={indicatorClass} {...rest}>
      {Icon && <Icon className="magnet-indicator__icon" />}
      {text}
      {children}
    </span>
  );
};

Indicator.propTypes = {
  className: string,
  children: node,
  colorStyle: oneOf(['primary', 'secondary', 'success', 'error', 'warning']),
  invert: bool,
  outline: bool,
  size: oneOf(['x-small', 'small', 'medium', 'large']),
  text: string,
  theme: oneOf(['light', 'dark']),
  icon: node
};

Indicator.defaultProps = {
  colorStyle: 'primary',
  invert: false,
  outline: false,
  size: 'medium',
  theme: 'light'
};

export default Indicator;
