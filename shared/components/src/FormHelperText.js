import React from 'react';
import classNames from 'classnames';
import { IconCheck, IconExclamationCircleFilled } from './Icon';
import { bool, node, string } from 'prop-types';

const FormHelperText = ({ children, colorStyle, id, hideIcon, compact, theme }) => (
  <div className={classNames('jfFormHelperText-wrapper', compact && 'jfFormHelperText-wrapper--compact')}>
    <p
      id={id}
      className={classNames('jfFormHelperText', {
        'jfFormHelperText--error': colorStyle === 'error',
        'jfFormHelperText--success': colorStyle === 'success'
      })}
    >
      {!hideIcon && (colorStyle === 'success' ? <IconCheck className='jfFormHelperText--icon' /> : colorStyle === 'error' ? <IconExclamationCircleFilled className='jfFormHelperText--icon' /> : null)}
      {children}
    </p>
  </div>
);

FormHelperText.propTypes = {
  children: node,
  colorStyle: string,
  id: string,
  hideIcon: bool,
  compact: bool,
  theme: string
};

export default FormHelperText;
