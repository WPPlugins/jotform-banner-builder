import React from 'react';

const UnstyledButton = ({ children, className, onClick, disabled, ...props }) => (
  <button
    type="button"
    className={className}
    onClick={onClick}
    disabled={disabled}
    {...props}
  >
    {children}
  </button>
);

export default UnstyledButton;
