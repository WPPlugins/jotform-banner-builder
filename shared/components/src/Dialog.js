import React from 'react';
import { Dialog as HeadlessDialog, DialogPanel } from '@headlessui/react';
import Button from './Button';
import { IconXmark } from './Icon';

import '../styles/dialog.scss';

const Dialog = ({ open, onClose, children, ariaLabel }) => (
  <HeadlessDialog open={open} onClose={onClose} className="jfDialog" aria-label={ariaLabel}>
    <div className="jfDialog-backdrop" aria-hidden="true" />
    <DialogPanel className="jfDialog-panel">
      {children}
    </DialogPanel>
  </HeadlessDialog>
);

const DialogBody = ({ children, className }) => (
  <div className={`jfDialog-body ${className || ''}`}>{children}</div>
);

const DialogIcon = ({ icon: Icon, colorStyle }) => (
  <div className={`jfDialog-icon jfDialog-icon--${colorStyle || 'default'}`}>
    {Icon && <Icon />}
  </div>
);

const DialogTitle = ({ children }) => <h2 className="jfDialog-title">{children}</h2>;

const DialogDescription = ({ children, className }) => (
  <p className={`jfDialog-description ${className || ''}`}>{children}</p>
);

const DialogActions = ({ children }) => (
  <div className="jfDialog-actions">{children}</div>
);

const DialogCloseButton = ({ onClick, ariaLabel = 'Close dialog' }) => (
  <Button
    onClick={onClick}
    startIcon={<IconXmark />}
    colorStyle="secondary"
    rounded
    className="jfDialog-close"
    aria-label={ariaLabel}
  />
);

export {
  Dialog,
  DialogBody,
  DialogIcon,
  DialogTitle,
  DialogDescription,
  DialogActions,
  DialogCloseButton
};
