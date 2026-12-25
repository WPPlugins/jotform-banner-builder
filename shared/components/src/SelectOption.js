import React from 'react';

const SelectOption = ({ children, value }) => (
  <option value={value}>{children}</option>
);

export default SelectOption;
