import React, { forwardRef } from 'react';
import Input from './Input';

const InputText = forwardRef((props, ref) => <Input ref={ref} {...props} />);

InputText.displayName = 'InputText';

export default InputText;
