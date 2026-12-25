import React, { useRef, useState } from 'react';
import Button from './Button';
import InputText from './InputText';
import Modal from './Modal';
import ModalActions from './ModalActions';
import ModalBody from './ModalBody';
import ModalHeader from './ModalHeader';

export default function RenameWidgetModal({ name, onClose, onSave, maxLength = 120, t = value => value }) {
  const [value, setValue] = useState(name);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const input = useRef(null);
  const nextName = value.trim();

  const close = () => {
    if (!saving) onClose();
  };

  const save = async event => {
    event.preventDefault();
    if (saving || !nextName || nextName === name) return;
    setSaving(true);
    setError('');
    try {
      await onSave(nextName);
      onClose();
    } catch (err) {
      setError(err.message || t('Could not rename widget.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open as="form" onSubmit={save} onClose={close} initialFocus={input} size="small" ariaLabel={t('Rename widget')}>
      <ModalHeader title={t('Rename widget')} />
      <ModalBody>
        <InputText
          ref={input}
          theme="light"
          aria-label={t('Widget name')}
          value={value}
          maxLength={maxLength}
          disabled={saving}
          onChange={event => setValue(event.target.value)}
        />
        {error && <p role="alert">{error}</p>}
      </ModalBody>
      <ModalActions>
        <Button variant="outline" colorStyle="secondary" onClick={close} disabled={saving}>{t('Cancel')}</Button>
        <Button type="submit" disabled={saving || !nextName || nextName === name}>{t('Save')}</Button>
      </ModalActions>
    </Modal>
  );
}
