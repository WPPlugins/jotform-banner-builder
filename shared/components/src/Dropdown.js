import React from 'react';
import { func, node, string } from 'prop-types';

import '../styles/dropdown.scss';

const Dropdown = ({
  children,
  value = '',
  onChange = f => f,
  size,
  required,
  rounded,
  colorStyle,
  showLockIconInReadOnly,
  ...props
}) => (
  <select
    value={value}
    onChange={(e) => onChange(e)}
    className='jfDropdown'
    {...props}
  >
    {children}
  </select>
);

Dropdown.propTypes = {
  children: node.isRequired,
  value: string,
  onChange: func
};

export default Dropdown;
