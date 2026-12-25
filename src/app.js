import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from '@wordpress/element';
import {
  Button, WidgetPanelToggle, RenameWidgetModal, useCompactPreview, useJotformLogin,
  IconAngleLeft, IconArrowsFromCenter, IconArrowsToCenter, IconPencilLineFilled
} from '@jotform/shared-components';
import { localDate, newDraft, request } from './api';
import Preview from './preview';
import Fields from './fields';
import steps from './fields.json';
import { Widgets, Embed, DeleteDialog } from './widgets';
import './style.scss';

function BannerApp() {
  const [login, dialog] = useJotformLogin('Jotform Banner Builder');
  const compact = useCompactPreview();
  const [screen, setScreen] = useState('start');
  const [base, setBase] = useState(null);
  const [styles, setStyles] = useState([]);
  const [galleryFailed, setGalleryFailed] = useState(false);
  const [draft, setDraft] = useState(null);
  const [rows, setRows] = useState([]);
  const [collapsed, collapse] = useState(false);
  const [full, fullscreen] = useState(false);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const toggle = useRef(null);
  const fullButton = useRef(null);
  const pane = useRef(null);
  const connected = useRef(false);
  const locked = useRef(false);
  const saves = useRef(Promise.resolve());
  const editing = screen === 'builder';
  const step = draft?.step;
  const patch = changes => setDraft(previous => ({ ...previous, ...changes }));
  const show = (kind, row) => setModal({ kind, row });
  const close = () => setModal(null);
  const update = changes => patch({ settings: { ...draft.settings, ...changes } });

  async function run(action) {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError('');
    try { await action(); }
    catch (err) { setError(err.message); }
    finally { locked.current = false; setBusy(false); }
  }

  async function gallery() {
    setGalleryFailed(false);
    try {
      const result = await request('gallery');
      setStyles(result.styles);
    } catch { setGalleryFailed(true); }
  }

  async function refresh() {
    const { widgets } = await request('list');
    setRows(widgets);
    return widgets;
  }

  async function load() {
    const data = await request('load');
    connected.current = data.connected;
    const initial = newDraft({ id: data.template, settings: data.base });
    setBase(initial);
    setDraft(data.draft || initial);
    if (data.draft && !data.draft.id) setScreen('builder');
    gallery();
    if (data.connected) {
      if (data.draft?.id) setScreen('builder');
      if ((await refresh()).length && !data.draft) setScreen('list');
    }
  }

  useEffect(() => { run(load); }, []);
  useEffect(() => {
    if (busy || !editing || !draft.name.trim()) return undefined;
    const timer = setTimeout(() => {
      saves.current = saves.current.then(() => request('draft', { draft })).catch(err => setError(err.message));
    }, 350);
    return () => clearTimeout(timer);
  }, [draft, editing, busy]);

  function panel(hidden) {
    collapse(hidden);
    requestAnimationFrame(() => toggle.current?.focus());
  }

  useEffect(() => {
    const escape = event => {
      if (event.key !== 'Escape' || event.defaultPrevented || modal || dialog || document.querySelector('.media-modal')) return;
      if (full) {
        fullscreen(false);
        fullButton.current?.focus();
      }
      else if (editing && !collapsed) panel(true);
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [full, editing, collapsed, modal, dialog]);

  useEffect(() => {
    if (!pane.current) return;
    pane.current.scrollTop = 0;
    if (step === 0) {
      const selected = pane.current.querySelector('[aria-pressed="true"]');
      if (selected) pane.current.scrollTop = selected.offsetTop - pane.current.offsetTop - 16;
    }
  }, [step, screen, styles]);

  function create() {
    setDraft(newDraft(styles.find(style => style.id === base.gallery) || { id: base.gallery, settings: base.settings }));
    setForm(null);
    collapse(false);
    setScreen('builder');
  }

  function back() {
    setError('');
    if (editing && step > 1) {
      patch({ step: step - 1 });
      collapse(false);
    } else if (editing && !draft.id && step) {
      patch({ step: 0 });
      collapse(false);
    } else {
      setScreen(editing && rows.length ? 'list' : 'start');
    }
  }

  async function publish() {
    await saves.current;
    await request('draft', { draft });
    const authorize = async () => {
      const { state } = await request('auth');
      const consent = await login();
      await request('completeauth', { ...consent, state });
      // Match Google Reviews: restore the saved draft after connecting.
      window.location.reload();
    };
    const reconnect = connected.current;
    if (!reconnect) {
      await authorize();
      return;
    }
    let result;
    try { result = await request('publish', { draft }); }
    catch (err) {
      if (!reconnect || !err.expired) throw err;
      await authorize();
      return;
    }
    patch({ id: result.id });
    setScreen('list');
    setRows(previous => [{ ...result, published: true }, ...previous.filter(row => row.id !== result.id)]);
    if (result.status === 'ACTIVE') show('embed', result);
    await refresh();
  }

  function edit(row) {
    run(async () => {
      const record = await request('open', { id: row.id });
      setDraft({ ...base, id: row.id, gallery: record.gallery, name: record.name, settings: localDate(record.settings), step: 1 });
      setForm(null);
      collapse(false);
      setScreen('builder');
    });
  }

  function status(row, next) {
    close();
    run(async () => {
      await request('status', { id: row.id, status: next });
      if (next === 'DELETED' && draft.id === row.id) setDraft(base);
      if (!(await refresh()).length) setScreen('start');
    });
  }

  async function rename(name) {
    if (modal.row) {
      await request('rename', { id: modal.row.id, name });
      if (draft.id === modal.row.id) patch({ name });
      await refresh();
    } else patch({ name });
  }

  useEffect(() => {
    if (!editing || !draft?.id || !draft.settings.show_form) return undefined;
    let alive = true;
    request('checkForm', { id: draft.id }).then(result => {
      if (alive) setForm(result.tables);
    }).catch(err => { if (alive) setError(err.message); });
    return () => { alive = false; };
  }, [editing, draft?.id, draft?.settings.show_form]);

  function emailAction() {
    run(async () => {
      const result = await request(form === '' ? 'createForm' : 'checkForm', { id: draft.id });
      setForm(result.tables);
      if (result.tables && form !== '') window.open(result.tables, '_blank', 'noopener,noreferrer');
    });
  }

  if (!base) return error ? <p role="alert">{error} <Button onClick={() => run(load)}>Retry</Button></p> : <p>Loading Banner…</p>;
  const email = !draft.id ? <small>Publish to create your email collection form.</small>
    : <Button onClick={emailAction}>{form === '' ? 'Create form' : 'Open in Tables'}</Button>;

  return <div className={'jotform-banner-builder-shell' + (full ? ' jotform-banner-builder-full' : '')}>
    <header className="jotform-banner-builder-header">
      {screen !== 'start' && <Button className="jotform-banner-builder-back" startIcon={IconAngleLeft} colorStyle="secondary"
        variant="outline" rounded disabled={busy} onClick={back}>Back</Button>}
      <div className="jotform-banner-builder-name">{editing && !!step && <><h2>{draft.name}</h2>
        <Button aria-label="Rename widget" startIcon={IconPencilLineFilled} size="small"
          colorStyle="secondary" variant="ghost" onClick={() => show('rename')} /></>}</div>
      <Button ref={fullButton} className="jotform-banner-builder-fullscreen" aria-label={full ? 'Exit fullscreen' : 'Enter fullscreen'}
        variant="ghost" colorStyle="secondary" startIcon={full ? IconArrowsToCenter : IconArrowsFromCenter}
        onClick={() => fullscreen(!full)} />
    </header>
    {error && <div className="jotform-banner-builder-error" role="alert">{error}</div>}
    {screen === 'start' && <section className="jotform-banner-builder-hero">
      <div><h2>Create a banner for your website</h2>
        <p>Promote an offer, announce an event, or collect email signups. Choose a style and customize your banner without writing code.</p>
        <div><Button onClick={create}>Create new widget</Button>
          {!!rows.length && <Button colorStyle="secondary" variant="outline" onClick={() => setScreen('list')}>Show my widgets</Button>}</div>
      </div>
      <Preview draft={base} compact={compact} />
    </section>}
    {screen === 'list' && <Widgets rows={rows} create={create} edit={edit} modal={show} status={status} />}
    {editing && <div className="jotform-banner-builder-body">
      <aside hidden={collapsed} className={'jotform-banner-builder-panel' + (!step ? ' jotform-banner-builder-styles' : '')}>
        <header><div><h2>{step ? steps[step - 1].title : 'Styles'}</h2>
          {!!step && <p aria-live="polite">Step {step} of {steps.length}</p>}</div>
          <WidgetPanelToggle ref={collapsed ? null : toggle} expanded aria-label="Close panel" onClick={() => panel(true)} />
        </header>
        <div className="jotform-banner-builder-scroll" ref={pane} onScroll={() => {
          pane.current?.querySelector('.jfInputColor--picker button[aria-expanded="true"]')?.click();
        }}>
          {!step && (galleryFailed ? <div className="jotform-banner-builder-retry">Could not load styles.
            <Button onClick={gallery}>Retry</Button>
            <Button onClick={() => setDraft({ ...base, step: 1 })}>Start from default</Button>
          </div> : styles.length ? <div className="jotform-banner-builder-grid">
            {styles.map(style => <button type="button" key={style.id} aria-pressed={style.id === draft.gallery}
              onClick={() => patch({ gallery: style.id, settings: localDate(style.settings) })}>
              <span style={{ backgroundColor: style.color }}><img alt="" src={style.image} /></span>
              <strong>{style.id === base.gallery ? 'Default Banner Widget' : style.title}</strong>
              <em aria-hidden="true"><span>{style.id === draft.gallery ? 'Current' : 'Use Style'}</span></em>
            </button>)}
          </div> : 'Loading styles…')}
          {!!step && <fieldset disabled={busy} key={step}>
            <Fields fields={steps[step - 1].fields} settings={draft.settings} change={update} email={email} />
          </fieldset>}
        </div>
        <footer><div className="widget-panel-actions">
          <Button disabled={busy || (!step && !styles.length)}
            onClick={() => step === steps.length ? run(publish) : patch({ step: step + 1 })}>
            {!step ? 'Continue with this style' : step === steps.length ? 'Publish' : 'Continue'}
          </Button>
        </div></footer>
      </aside>
      {collapsed && <WidgetPanelToggle ref={toggle} aria-label="Open panel" onClick={() => panel(false)} />}
      <Preview compact={compact} draft={draft} changeDevice={device => patch({ device })} />
    </div>}
    {dialog}
    {modal?.kind === 'rename' && <RenameWidgetModal name={modal.row?.name || draft.name} onClose={close} onSave={rename} />}
    {modal?.kind === 'embed' && <Embed row={modal.row} close={close} />}
    {modal?.kind === 'delete' && <DeleteDialog row={modal.row} close={close} confirm={() => status(modal.row, 'DELETED')} />}
  </div>;
}

createRoot(document.getElementById('jotform-banner-builder-app')).render(<BannerApp />);
