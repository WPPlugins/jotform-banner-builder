import React from 'react';
import classnames from 'classnames';
import { oneOf, string } from 'prop-types';

import '../styles/loader.scss';

const Loader = ({
  className,
  size = 'medium',
  theme = 'current',
  ...rest
}) => {
  const loaderClass = classnames(
    'magnet-loader',
    `magnet-loader--${size}`,
    `magnet-loader--${theme}`,
    className
  );

  return (
    <div className={loaderClass} {...rest}>
      <span className="magnet-loader__spinner" />
      <div className="magnet-loader__track" />
    </div>
  );
};

Loader.propTypes = {
  className: string,
  size: oneOf(['small', 'medium', 'large', 'xlarge']),
  theme: oneOf(['current', 'dark', 'light'])
};

Loader.defaultProps = {
  size: 'medium',
  theme: 'current'
};

export default Loader;
