import React, { forwardRef } from 'react';
import Button from './Button';
import { IconSquaresDiamondFilled, IconXmark } from './Icon';
import '../styles/widget-panel-toggle.scss';

const WidgetPanelToggle = forwardRef(function WidgetPanelToggle({ expanded = false, ...props }, ref) {
  return (
    <Button
      {...props}
      ref={ref}
      aria-expanded={expanded}
      className={expanded ? 'jfWidgetPanelToggle' : 'jfWidgetPanelToggle jfWidgetPanelToggle--opener'}
      colorStyle={expanded ? 'secondary' : 'teams'}
      startIcon={expanded ? IconXmark : IconSquaresDiamondFilled}
      theme={expanded ? 'dark' : 'light'}
      variant={expanded ? 'ghost' : 'filled'}
      rounded
    />
  );
});

export default WidgetPanelToggle;
