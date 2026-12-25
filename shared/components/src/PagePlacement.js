import React, { useEffect, useRef, useState } from 'react';
import Button from './Button';
import Checkbox from './Checkbox';
import InputText from './InputText';
import Loader from './Loader';
import Modal from './Modal';
import ModalHeader from './ModalHeader';
import ModalBody from './ModalBody';
import ModalActions from './ModalActions';
import { Menu, MenuList, MenuItem, MenuItemButton, MenuItemTitle } from './Menu';
import {
  IconAngleDown, IconAngleLeft, IconAnglesSelectorSlashHorizontal, IconArrowUpRightFromSquareSm,
  IconCheck, IconInfoCircleFilled, IconMagnifyingGlass, IconPlus
} from './Icon';
import '../styles/pagePlacement.scss';

const filters = t => ({ all: t('All'), page: t('Pages'), post: t('Posts') });
const statuses = {
  publish: 'Published', draft: 'Draft', pending: 'Pending review',
  future: 'Scheduled', private: 'Private'
};
const outcomes = {
  added: 'Added', exists: 'Already added', unavailable: 'No longer available',
  changed: 'Content changed', locked: 'Being edited', failed: 'Could not save',
  unknown: 'Check placement'
};

const WordPressIcon = () => <span aria-hidden="true" className="dashicons dashicons-wordpress" />;

const ItemTitle = ({ item, t }) => (
  <>
    <span className={`placement-icon placement-icon--${item.type}`} aria-hidden="true">
      <span className={`dashicons dashicons-admin-${item.type}`} />
    </span>
    <span className="placement-title">
      <strong title={item.title}>{item.title || t('Untitled')}</strong>
      <small>{item.type === 'page' ? t('Page') : t('Post')} · #{item.id}</small>
    </span>
  </>
);

const ItemStatus = ({ item, t }) => (
  <span className={`placement-status placement-status--${item.added ? 'exists' : item.status}`}>
    {t(item.added ? outcomes.exists : statuses[item.status])}
  </span>
);

const defaultFilter = { search: '', type: 'all', page: 1 };
const PlacementPicker = ({ t, endpoint, widgetId, selected, setSelected, openEditor, filter, setFilter }) => {
  const { search, type, page } = filter;
  const [listing, setListing] = useState(null);
  const [retry, setRetry] = useState(0);
  const [creatable, setCreatable] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    setListing(null);
    const timer = setTimeout(async () => {
      const params = new URLSearchParams({ widgetId, type, search: search.trim(), page });
      try {
        const data = await window.wp.apiFetch({ path: `${endpoint}?${params}`, signal: controller.signal });
        if (controller.signal.aborted) return;
        setListing(data);
        setCreatable(data.creatable || []);
      } catch {
        if (!controller.signal.aborted) setListing({ error: true });
      }
    }, search ? 250 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [endpoint, widgetId, type, page, search, retry]);

  const items = listing?.items || [];
  const available = items.filter(item => !item.added);
  const checked = available.filter(item => selected.has(item.id)).length;
  const toggle = (targets, include) => {
    setSelected(current => {
      const next = new Map(current);
      targets.forEach(item => {
        if (include) next.set(item.id, item);
        else next.delete(item.id);
      });
      return next;
    });
  };

  return (
    <>
      <div className="placement-tools">
        <InputText
          type="search"
          theme="light"
          prefix={{ as: 'span', icon: IconMagnifyingGlass }}
          aria-label={t('Search pages and posts')}
          placeholder={t('Search content')}
          value={search}
          onChange={event => setFilter({ ...filter, search: event.target.value, page: 1 })}
        />
        {creatable.length > 0 && (
          <Menu
            placement="bottom end"
            panelClassName="jf-placement-new-content"
            triggerElement={() => (
              <Button variant="outline" colorStyle="secondary" startIcon={IconPlus} endIcon={IconAngleDown}>
                {t('Add to new')}
              </Button>
            )}
          >
            <MenuList>
              {creatable.map(postType => (
                <MenuItem key={postType}>
                  <MenuItemButton onClick={() => openEditor({ id: 'new', type: postType })}>
                    <MenuItemTitle>
                      {postType === 'page' ? t('Add widget to a new page') : t('Add widget to a new post')}
                    </MenuItemTitle>
                  </MenuItemButton>
                </MenuItem>
              ))}
            </MenuList>
          </Menu>
        )}
      </div>
      <div className="placement-filters">
        <div role="group" aria-label={t('Content type')}>
          {Object.entries(filters(t)).map(([key, label]) => (
            <button key={key} type="button" aria-pressed={type === key} onClick={() => setFilter({ ...filter, type: key, page: 1 })}>
              {label}
            </button>
          ))}
        </div>
        <span role="status">{t('{count} selected').replace('{count}', selected.size)}</span>
        {selected.size > 0 && (
          <button type="button" className="placement-link" onClick={() => setSelected(new Map())}>{t('Clear')}</button>
        )}
      </div>
      <div className="placement-list" aria-busy={!listing}>
        {!listing && <div className="placement-empty" role="status"><Loader size="small" />{t('Loading content...')}</div>}
        {listing?.error && (
          <div className="placement-empty" role="alert">
            {t('Could not load pages and posts.')}
            <Button size="small" variant="outline" onClick={() => setRetry(retry + 1)}>{t('Try again')}</Button>
          </div>
        )}
        {listing?.items && !items.length && (
          <div className="placement-empty" role="status">
            {search ? t('No matches. Try another search.') : t('No editable items found.')}
          </div>
        )}
        {items.length > 0 && (
          <label className="placement-row placement-row--head">
            <Checkbox
              checked={checked > 0 && checked === available.length}
              indeterminate={checked > 0 && checked < available.length}
              disabled={!available.length}
              onChange={event => toggle(available, event.target.checked)}
            />
            <span>{listing.pages > 1 ? t('Select all shown') : t('Select all')}</span>
            <span aria-hidden="true">{t('Status')}</span>
          </label>
        )}
        {items.map(item => (
          <label key={item.id} className="placement-row" data-selected={selected.has(item.id)} aria-disabled={item.added}>
            <Checkbox
              checked={item.added || selected.has(item.id)}
              disabled={item.added}
              onChange={event => toggle([item], event.target.checked)}
            />
            <ItemTitle item={item} t={t} />
            <ItemStatus item={item} t={t} />
          </label>
        ))}
      </div>
      {listing?.pages > 1 && (
        <div className="placement-pagination">
          <Button size="small" colorStyle="secondary" variant="outline" disabled={page === 1} onClick={() => setFilter({ ...filter, page: page - 1 })}>{t('Previous')}</Button>
          <span>{page} / {listing.pages}</span>
          <Button size="small" colorStyle="secondary" variant="outline" disabled={page >= listing.pages} onClick={() => setFilter({ ...filter, page: page + 1 })}>{t('Next')}</Button>
        </div>
      )}
    </>
  );
};

const PagePlacement = ({
  plugin, shortcodeTag, widgetId, widgetName, onClose, onCopy, children,
  t = value => value, hiddenNotice
}) => {
  const endpoint = `/${plugin}/v1/placements`;
  const [step, setStep] = useState(hiddenNotice ? 'code' : 'choose');
  const [selected, setSelected] = useState(() => new Map());
  const [filter, setFilter] = useState(defaultFilter);
  const [position, setPosition] = useState('end');
  const [results, setResults] = useState({});
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const focusRef = useRef(null);
  const busy = useRef(false);
  const items = Array.from(selected.values());
  const live = items.filter(item => item.status === 'publish' || item.status === 'private').length;
  const hasSchedule = items.some(item => item.status === 'future');
  const notice = [
    live ? t('Published and private items will update immediately for readers.') : t('Changes will be saved without publishing.'),
    live > 0 && items.some(item => ['draft', 'pending'].includes(item.status)) && t('Drafts and pending items will stay unpublished.'),
    hasSchedule && t('Scheduled items will keep their publication dates.')
  ].filter(Boolean).join(' ');
  const addLabel = items.length === 1
    ? (items[0].type === 'page' ? t('Add to page') : t('Add to post'))
    : t('Add to {count} items').replace('{count}', items.length);
  const saving = step === 'saving';
  const finished = step === 'done';
  const failed = items.filter(item => !['added', 'exists'].includes(results[item.id]));
  const shortcode = `[${shortcodeTag} id="${widgetId}"]`;
  const titles = {
    choose: t('Add to WordPress'), review: t('Review placement'), saving: t('Adding widget...'),
    done: failed.length ? t('Some items need attention') : t('Widget added'), code: t('Use a shortcode')
  };

  const changeStep = next => {
    setError('');
    setCopied(false);
    setStep(next);
  };

  useEffect(() => {
    focusRef.current?.focus({ preventScroll: true });
  }, [step]);

  const openEditor = ({ id, type }) => {
    if (!widgetId) return;
    const path = id === 'new' ? `post-new.php?post_type=${type}` : `post.php?post=${id}&action=edit`;
    const url = new URL(path, window.location.href);
    try {
      const key = Array.from(window.crypto.getRandomValues(new Uint32Array(4))).join('-');
      window.sessionStorage.setItem(`${plugin}-placement`, JSON.stringify({
        key, target: id, postType: type, widgetId, position, created: Date.now()
      }));
      url.hash = `${plugin}-add=${key}`;
      window.location.assign(url.href);
    } catch {
      setError(t('Could not open the editor. Use the shortcode instead.'));
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shortcode);
    } catch {
      setError(t('Select and copy the shortcode manually.'));
      return;
    }
    setError('');
    setCopied(true);
    onCopy?.(widgetId);
  };

  const apply = async () => {
    if (busy.current || !items.length || !widgetId) return;
    busy.current = true;
    changeStep('saving');
    const outcomesById = {};
    // Bound the number of WordPress saves and hooks per request.
    for (let offset = 0; offset < items.length; offset += 10) {
      const targets = items.slice(offset, offset + 10).map(({ id, version }) => ({ id, version }));
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 45000);
      try {
        const response = await window.wp.apiFetch({
          path: endpoint, method: 'POST', signal: controller.signal, data: { widgetId, position, targets }
        });
        targets.forEach(({ id }) => { outcomesById[id] = response[id] || 'unknown'; });
      } catch {
        // A lost response may follow a successful write. Never replay it blindly.
        targets.forEach(({ id }) => { outcomesById[id] = 'unknown'; });
        break;
      } finally {
        clearTimeout(timeout);
      }
      setResults({ ...outcomesById });
    }
    setResults(outcomesById);
    busy.current = false;
    changeStep('done');
  };

  return (
    <Modal open onClose={() => { if (!busy.current) onClose(); }} ariaLabel={titles[step]} size="large" className={`jf-placement jf-placement--${step}`}>
      <ModalHeader title={<span ref={focusRef} tabIndex={-1}>{titles[step]}</span>} icon={WordPressIcon} description={widgetName} />
      <ModalBody key={step}>
        {step === 'choose' && (
          <>
            <p>{t('Select one or more pages and posts for this widget.')}</p>
            <PlacementPicker
              endpoint={endpoint}
              t={t}
              widgetId={widgetId}
              selected={selected}
              setSelected={setSelected}
              openEditor={openEditor}
              filter={filter}
              setFilter={setFilter}
            />
          </>
        )}
        {step === 'code' && (
          <>
            <p>{hiddenNotice || t('Paste this shortcode into a Shortcode block or the Classic Editor, then update or publish your content.')}</p>
            <code>{shortcode}</code>
          </>
        )}
        {step === 'review' && (
          <>
            <label className="placement-position">
              {t('Widget position')}
              <select value={position} onChange={event => setPosition(event.target.value)}>
                <option value="end">{t('After content')}</option>
                <option value="start">{t('Before content')}</option>
              </select>
            </label>
            <p className="placement-tip">
              <IconInfoCircleFilled />
              <span>{notice}</span>
            </p>
          </>
        )}
        {saving && <p role="status">{t('Keep this window open while WordPress saves your changes.')}</p>}
        {finished && (
          <p role="status">{failed.length
            ? t('Check the results below. Reopen the list to review any items that still need the widget.')
            : t('Your widget is in place. You can move or remove it in the WordPress editor.')}</p>
        )}
        {(step === 'review' || saving || finished) && (
          <div className="placement-list">
            {items.map(item => {
              const result = results[item.id];
              const ok = ['added', 'exists'].includes(result);
              return (
                <div key={item.id} className="placement-row">
                  <ItemTitle item={item} t={t} />
                  {step === 'review' ? <ItemStatus item={item} t={t} /> : (
                    <span className={`placement-outcome ${ok ? 'success' : finished ? 'failure' : ''}`}>
                      {ok && <IconCheck />}
                      {t(outcomes[result] || (saving ? 'Waiting' : 'Not attempted'))}
                    </span>
                  )}
                  {finished && ok && (
                    <a href={item.url || `post.php?post=${item.id}&action=edit`} target="_blank" rel="noopener noreferrer"
                      aria-label={t('Open {title} in a new tab').replace('{title}', item.title || String(item.id))}>
                      <IconArrowUpRightFromSquareSm />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {error && <p role="alert">{error}</p>}
        {finished && !failed.length && children}
      </ModalBody>
      <ModalActions>
        {step === 'choose' && (
          <>
            <Button variant="ghost" colorStyle="secondary" startIcon={IconAnglesSelectorSlashHorizontal} onClick={() => changeStep('code')}>
              {t('Shortcode')}
            </Button>
            <Button disabled={!items.length || !widgetId} onClick={() => changeStep('review')}>{t('Continue')}</Button>
          </>
        )}
        {!hiddenNotice && (step === 'review' || step === 'code') && (
          <Button colorStyle="secondary" variant="ghost" startIcon={IconAngleLeft} onClick={() => changeStep('choose')}>{t('Back')}</Button>
        )}
        {step === 'code' && <Button onClick={copy} disabled={!widgetId}>{copied ? t('Copied!') : t('Copy Shortcode')}</Button>}
        {step === 'review' && (
          <>
            {items.length === 1 && items[0].editor && (
              <Button colorStyle="secondary" variant="outline" onClick={() => openEditor(items[0])}>{t('Open in editor')}</Button>
            )}
            <Button onClick={apply}>{addLabel}</Button>
          </>
        )}
        {saving && <Button loader loaderText={t('Saving {count} of {total}').replace('{count}', Object.keys(results).length).replace('{total}', items.length)} />}
        {finished && failed.length > 0 && (
          <Button variant="outline" colorStyle="secondary" onClick={() => {
            setSelected(new Map());
            setFilter(defaultFilter);
            setResults({});
            changeStep('choose');
          }}>{t('Review items')}</Button>
        )}
        {finished && <Button onClick={onClose}>{t('Done')}</Button>}
      </ModalActions>
    </Modal>
  );
};

export default PagePlacement;
