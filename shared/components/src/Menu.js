import React from 'react';
import { Menu as HeadlessMenu, MenuButton, MenuItems, MenuItem as HeadlessMenuItem } from '@headlessui/react';

import '../styles/menu.scss';

const Menu = ({
  children,
  placement = 'bottom-end',
  theme,
  open,
  setOpen,
  triggerElement,
  panelClassName
}) => (
  <HeadlessMenu as="div" className="relative">
    <MenuButton as={React.Fragment}>
      {triggerElement ? triggerElement() : <button type="button">Menu</button>}
    </MenuButton>
    <MenuItems
      anchor={placement}
      className={panelClassName ? `jfMenu-panel ${panelClassName}` : 'jfMenu-panel'}
    >
      {children}
    </MenuItems>
  </HeadlessMenu>
);

const MenuList = ({ children }) => <div className="jfMenu-list">{children}</div>;

const MenuItem = ({ children }) => <div className="jfMenu-item">{children}</div>;

const MenuDivider = () => <div className="jfMenu-divider" />;

const MenuItemButton = ({ children, onClick, colorStyle }) => (
  <HeadlessMenuItem>
    {({ focus }) => (
      <button
        type="button"
        className={`jfMenu-item-button ${colorStyle === 'error' ? 'jfMenu-item-button--error' : ''} ${focus ? 'jfMenu-item-button--focus' : ''}`}
        onClick={onClick}
      >
        {children}
      </button>
    )}
  </HeadlessMenuItem>
);

const MenuItemIcon = ({ icon: Icon }) => (
  Icon ? <span className="jfMenu-item-icon"><Icon /></span> : null
);

const MenuItemTitle = ({ children }) => <span className="jfMenu-item-title">{children}</span>;

export {
  Menu,
  MenuList,
  MenuItem,
  MenuItemButton,
  MenuItemIcon,
  MenuItemTitle,
  MenuDivider
};
