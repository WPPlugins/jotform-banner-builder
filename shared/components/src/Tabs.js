import React from 'react';
import classNames from 'classnames';
import Tab from './Tab';

import '../styles/tabs.scss';

const Tabs = ({ children, className, theme, colorStyle }) => (
  <div className={classNames('jfTabs', className)}>
    {children}
  </div>
);

const TabItem = ({ children, activeTab, onClick }) => (
  <Tab
    label={children}
    isActive={activeTab}
    onClick={onClick}
    ariaSelected={activeTab}
  />
);

export { Tabs, TabItem };
