import React, { useEffect, useRef, useState } from 'react';
import Button from './Button';
import Modal from './Modal';
import ModalActions from './ModalActions';
import ModalBody from './ModalBody';
import ModalHeader from './ModalHeader';
import { requestJotformConsent } from './jotformConsent';

export default function useJotformLogin(appName, { usOnly = false } = {}) {
  const pending = useRef(null);
  const attempt = useRef(null);
  const [open, setOpen] = useState(false);
  const [company, setCompany] = useState('');
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => () => {
    attempt.current?.abort();
    pending.current?.reject(new Error('Sign-in was closed.'));
    pending.current = null;
  }, []);

  const login = () => new Promise((resolve, reject) => {
    if (pending.current) { reject(new Error('Sign-in is already open.')); return; }
    pending.current = { resolve, reject };
    setOpen(true);
    setWaiting(false);
    setCompany('');
    setError('');
  });
  const close = () => {
    attempt.current?.abort();
    pending.current?.reject(new Error('Sign-in was cancelled. Your draft is available.'));
    pending.current = null;
    setOpen(false);
  };
  const submit = async event => {
    event.preventDefault();
    if (attempt.current) return;
    const controller = new AbortController();
    attempt.current = controller;
    setWaiting(true);
    setError('');
    try {
      const result = await requestJotformConsent(appName, company.trim(), usOnly, controller.signal);
      pending.current?.resolve(result);
      pending.current = null;
      setOpen(false);
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message);
    } finally {
      attempt.current = null;
      if (!controller.signal.aborted) setWaiting(false);
    }
  };
  const dialog = open && (
    <Modal open as="form" size="small" zIndex={100010} ariaLabel="Connect with Jotform" onClose={close} onSubmit={submit}>
      <ModalHeader title="Connect with Jotform" />
      <ModalBody>
        {waiting ? <p role="status">Finish signing in and approve access in the Jotform window.</p> : <>
          <p>Sign in to Jotform to publish this widget.</p>
          {!usOnly && <details><summary>Use a Jotform Enterprise account</summary>
            <label>Enterprise subdomain <input value={company} autoComplete="off" onChange={event => setCompany(event.target.value)} /></label>
          </details>}
        </>}
        {error && <p role="alert">{error}</p>}
      </ModalBody>
      <ModalActions>
        <Button variant="outline" colorStyle="secondary" onClick={close}>Cancel</Button>
        <Button type="submit" disabled={waiting}>Sign in with Jotform</Button>
      </ModalActions>
    </Modal>
  );
  return [login, dialog];
}
