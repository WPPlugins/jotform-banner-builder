import React from 'react';

const ModalBody = ({ children, tabIndex, className }) => (
  <div className={`jfModal--body ${className || ''}`} tabIndex={tabIndex}>
    {children}
  </div>
);

export default ModalBody;
