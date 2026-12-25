import React, { forwardRef } from 'react';
import classnames from 'classnames';
import { bool, func, node, oneOf, string } from 'prop-types';

import '../styles/button.scss';

import Loader from './Loader';
import Indicator from './Indicator';
import { useUIContext } from './contexts';

const Button = forwardRef((props, ref) => {
  const {
    children,
    className,
    colorStyle = 'primary',
    disabled = false,
    endIcon: EndIcon,
    fullWidth = false,
    href,
    srOnlyText,
    loader = false,
    loaderText,
    indicatorText,
    invert = false,
    rounded = false,
    showTextOnHover = false,
    size = 'medium',
    startIcon: StartIcon,
    showTextOnly,
    theme = 'light',
    type = 'button',
    variant = 'filled',
    onClick,
    ...rest
  } = useUIContext(props, {
    colorStyle: 'primary',
    disabled: false,
    fullWidth: false,
    invert: false,
    loader: false,
    rounded: false,
    showTextOnHover: false,
    showTextOnly: null,
    size: 'medium',
    theme: 'light',
    type: 'button',
    variant: 'filled'
  }, ['theme', 'size']);

  const hasOneIcon = !!((StartIcon && !EndIcon) || (!StartIcon && EndIcon));
  const hasDoubleIcon = !!(StartIcon && EndIcon);
  const hasIndicator = !!indicatorText;
  const hasChildren = !!children;
  const hasLoaderText = !!loaderText;
  const buttonLoader = !disabled ? loader : false;
  const buttonText = hasLoaderText && buttonLoader ? loaderText : children;
  const hasText = hasChildren || (hasLoaderText && buttonLoader);

  const Component = href ? 'a' : 'button';

  const buttonClass = classnames(
    'jfButton',
    `jfButton--${variant}`,
    `jfButton--${colorStyle}`,
    `jfButton--${size}`,
    `jfButton--${theme}`,
    {
      'jfButton--loading': buttonLoader,
      'jfButton--rounded': rounded,
      'jfButton--icon-only': hasOneIcon && !hasText && !hasIndicator,
      'jfButton--full-width': fullWidth,
      'jfButton--show-text-on-hover': showTextOnHover,
      'jfButton--invert': invert
    },
    className
  );

  const loaderComponent = <Loader className="jfButton--loader-icon" size={size} />;
  const loaderContent = hasLoaderText
    ? loaderComponent
    : <span className="jfButton--loader-overlay">{loaderComponent}</span>;

  const renderIcon = (Icon, iconProps = {}) => {
    if (typeof Icon === 'function') {
      return <Icon className="jfButton--icon" {...iconProps} />;
    }
    return <span className="jfButton--icon" aria-hidden="true">{Icon}</span>;
  };

  const content = (
    <>
      {StartIcon && !buttonLoader && renderIcon(StartIcon)}
      {buttonLoader && loaderContent}
      {hasText && (
        <span className={classnames(
          'jfButton--text',
          { 'jfButton--text-hidden': showTextOnHover && !buttonLoader },
          { 'jfButton--text-opacity-0': buttonLoader && !hasLoaderText && hasChildren }
        )}
        >
          {buttonText}
        </span>
      )}
      {hasIndicator && !hasLoaderText && !buttonLoader && (
        <Indicator
          colorStyle={['primary', 'success', 'error', 'secondary'].includes(colorStyle) ? colorStyle : undefined}
          invert={variant === 'filled'}
          size={size}
          className={classnames('jfButton--indicator', { 'jfButton--indicator-hidden': buttonLoader })}
        >
          {indicatorText}
        </Indicator>
      )}
      {EndIcon && !hasIndicator && !buttonLoader && renderIcon(EndIcon)}
      {srOnlyText && !hasText && <span className="sr-only">{srOnlyText}</span>}
    </>
  );

  return (
    <Component
      {...rest}
      href={href || undefined}
      type={!href && type ? type : undefined}
      disabled={disabled || buttonLoader}
      className={buttonClass}
      ref={ref}
      onClick={onClick}
    >
      {content}
    </Component>
  );
});

Button.displayName = 'Button';

Button.propTypes = {
  children: node,
  className: string,
  colorStyle: oneOf([
    'primary', 'secondary', 'success', 'error', 'neutral',
    'analytics', 'pages', 'teams', 'sign', 'pdf', 'apps',
    'reports', 'forms', 'tables', 'inbox', 'approvals', 'ai', 'boards'
  ]),
  disabled: bool,
  endIcon: node,
  fullWidth: bool,
  href: string,
  indicatorText: string,
  invert: bool,
  loader: bool,
  loaderText: string,
  onClick: func,
  rounded: bool,
  showTextOnHover: bool,
  showTextOnly: oneOf(['xs', 'sm', 'md', 'lg', 'xl', 'xxl']),
  size: oneOf(['small', 'medium', 'large']),
  startIcon: node,
  srOnlyText: string,
  theme: oneOf(['light', 'dark']),
  type: oneOf(['button', 'submit', 'reset']),
  variant: oneOf(['filled', 'outline', 'ghost'])
};

Button.defaultProps = {
  colorStyle: 'primary',
  disabled: false,
  fullWidth: false,
  invert: false,
  loader: false,
  rounded: false,
  showTextOnHover: false,
  showTextOnly: null,
  size: 'medium',
  theme: 'light',
  type: 'button',
  variant: 'filled'
};

export default Button;
