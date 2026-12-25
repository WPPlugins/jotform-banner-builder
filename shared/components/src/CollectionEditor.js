import React, { useEffect, useRef, useState } from 'react';
import Button from './Button';
import { IconAngleLeft, IconAngleUp, IconAngleDown, IconPencilLineFilled, IconPlus, IconTrashFilled } from './Icon';
import { Menu, MenuList, MenuItem, MenuItemButton, MenuItemIcon, MenuItemTitle } from './Menu';
import dragHandle from 'url:../assets/grid-dots-vertical.svg';
import '../styles/collection-controls.scss';

/** Reorderable collection with an inline detail panel and validated live updates. */
export default function CollectionEditor({ items, minItems = 0, maxItems = 10, disabled, readOnly, label,
  createItem, getLabel, getDescription, canMove, validateDraft, onChange, renderEditor,
  onDetailChange, activeItemId, itemLabel = 'item', theme = 'light' }) {
  const [draft, setDraft] = useState(() => items.find(item => item.id === activeItemId) || null);
  const [dragPreview, setDragPreview] = useState(null);
  const drag = useRef(null);
  const list = useRef(null);
  const locked = useRef(false);
  const detailPanel = useRef(null);
  const itemButtons = useRef({});
  const activeItem = useRef(activeItemId);
  const draftId = draft?.id;
  useEffect(() => {
    if (activeItemId === '') setDraft(null);
  }, [activeItemId]);
  useEffect(() => {
    if (draftId) detailPanel.current?.querySelector('button')?.focus();
    else if (activeItem.current) itemButtons.current[activeItem.current]?.focus();
  }, [draftId]);
  locked.current = disabled || readOnly;
  const open = item => {
    if (locked.current) return;
    activeItem.current = item.id;
    setDraft({ ...item }); onDetailChange?.(item.id);
  };
  const patch = values => {
    if (locked.current) return;
    const next = { ...draft, ...values };
    setDraft(next);
    const previous = items.find(item => item.id === next.id);
    const valid = validateDraft(next, previous);
    if (!valid) return;
    if (previous) onChange(items.map(item => item.id === valid.id ? valid : item));
    else if (items.length < maxItems) onChange([...items, valid]);
  };
  const canMoveTo = (from, to) => {
    if (locked.current || from === to || !items[from] || !items[to]) return false;
    const crossed = items.slice(from < to ? from + 1 : to, from < to ? to + 1 : from);
    return !canMove || crossed.every(target => canMove(items[from], target));
  };
  const move = (from, to) => {
    if (!canMoveTo(from, to)) return;
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };
  const dropIndex = event => {
    const bounds = list.current.getBoundingClientRect();
    const { clientX, clientY } = event;
    if (clientX < bounds.left || clientX > bounds.right || clientY < bounds.top || clientY > bounds.bottom
      || !list.current.contains(document.elementFromPoint(clientX, clientY))) return -1;

    // Use layout positions so rows animating out of the way do not change the drop target.
    const y = clientY - bounds.top;
    return [...list.current.children].findIndex(row => y <= row.offsetTop + row.offsetHeight);
  };
  return (
    <section className={`jfCollectionEditor jfCollectionEditor--${theme}`} aria-label={label}>
      {draft ? (
        <div ref={detailPanel} className="jfCollectionEditor__detail" role="group" aria-label={`${itemLabel} details`}>
          <Button size="small" theme={theme} colorStyle="secondary" variant="ghost" startIcon={IconAngleLeft} disabled={disabled || readOnly} onClick={() => {
            if (!locked.current) { setDraft(null); onDetailChange?.(''); }
          }}>Back to {label || 'items'}</Button>
          {renderEditor({ draft, patchDraft: patch, disabled: disabled || readOnly })}
        </div>
      ) : (
        <>
          <ol ref={list} className={dragPreview ? 'is-sorting' : undefined} style={dragPreview ? {
            '--collection-drag-y': `${dragPreview.offset}px`,
            '--collection-drag-height': `${dragPreview.height}px`,
            '--collection-slot-top': `${dragPreview.slotTop}px`
          } : undefined}>
            {items.map((item, index) => {
              const name = getLabel(item);
              const description = getDescription?.(item);
              const moveUp = canMoveTo(index, index - 1);
              const moveDown = canMoveTo(index, index + 1);
              const dragClass = !dragPreview ? '' : index === dragPreview.from ? ' is-dragging'
                : dragPreview.from < index && index <= dragPreview.to ? ' is-shifted-up'
                  : dragPreview.to <= index && index < dragPreview.from ? ' is-shifted-down' : '';
              return <li key={item.id} className={`jfCollectionEditor__row${dragClass}`}>
                <Menu placement="bottom-start" triggerElement={() => (
                  <Button size="small" className="jfCollectionEditor__handle" theme={theme} colorStyle="secondary" variant="ghost"
                    startIcon={<img src={dragHandle} alt="" draggable={false} />} aria-label={`Reorder ${name}`} title="Reorder"
                    disabled={!moveUp && !moveDown}
                    onPointerDown={event => {
                      if (!event.isPrimary || event.button !== 0) return;
                      // Let a click open the reorder menu after the pointer gesture ends.
                      event.preventDefault();
                      drag.current = { x: event.clientX, y: event.clientY, listTop: list.current.getBoundingClientRect().top, moved: false };
                      event.currentTarget.setPointerCapture(event.pointerId);
                    }}
                    onPointerMove={event => {
                      const gesture = drag.current;
                      if (!gesture || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
                      if (!gesture.moved && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 5) return;
                      gesture.moved = true;
                      const target = dropIndex(event);
                      const to = canMoveTo(index, target) ? target : index;
                      const height = list.current.children[index].offsetHeight;
                      const targetRow = list.current.children[to];
                      const slotTop = targetRow.offsetTop + (to > index ? targetRow.offsetHeight - height : 0);
                      const offset = event.clientY - gesture.y + gesture.listTop - list.current.getBoundingClientRect().top;
                      setDragPreview({ from: index, to, offset, height, slotTop });
                    }}
                    onPointerUp={event => {
                      if (drag.current?.moved && event.currentTarget.hasPointerCapture(event.pointerId)) move(index, dropIndex(event));
                      setDragPreview(null);
                    }}
                    onPointerCancel={() => { drag.current = null; setDragPreview(null); }}
                    onLostPointerCapture={() => setDragPreview(null)}
                    onClickCapture={event => {
                      if (event.detail && drag.current?.moved) event.stopPropagation();
                      drag.current = null;
                    }} />
                )}>
                  <MenuList>
                    {moveUp && <MenuItem><MenuItemButton onClick={() => move(index, index - 1)}>
                      <MenuItemIcon icon={IconAngleUp} /><MenuItemTitle>Move up</MenuItemTitle>
                    </MenuItemButton></MenuItem>}
                    {moveDown && <MenuItem><MenuItemButton onClick={() => move(index, index + 1)}>
                      <MenuItemIcon icon={IconAngleDown} /><MenuItemTitle>Move down</MenuItemTitle>
                    </MenuItemButton></MenuItem>}
                  </MenuList>
                </Menu>
                <div className="jfCollectionEditor__card">
                  <div className="jfCollectionEditor__name">
                    <span className="jfCollectionEditor__label" title={name}>{name}</span>
                    {description && <span className="jfCollectionEditor__description">{description}</span>}
                    {index === 0 && <span className="jfCollectionEditor__primary">Primary</span>}
                  </div>
                  <div className="jfCollectionEditor__actions">
                    <Button ref={node => { itemButtons.current[item.id] = node; }} size="small" theme={theme} colorStyle="secondary"
                      startIcon={IconPencilLineFilled} aria-label={`Edit ${name}`} title="Edit" disabled={disabled || readOnly} onClick={() => open(item)} />
                    <Button size="small" theme={theme} colorStyle="error" startIcon={IconTrashFilled}
                      aria-label={`Delete ${name}`} title="Delete" disabled={disabled || readOnly || items.length <= minItems}
                      onClick={() => { if (!locked.current && items.length > minItems) onChange(items.filter(row => row.id !== item.id)); }} />
                  </div>
                </div>
              </li>;
            })}
          </ol>
          <div className="jfCollectionEditor__footer">
            <span className="jfCollectionEditor__count" aria-live="polite">{items.length} / {maxItems}</span>
            <Button theme={theme} colorStyle="secondary" variant="outline" startIcon={IconPlus} disabled={disabled || readOnly || items.length >= maxItems}
              onClick={() => {
                if (locked.current || items.length >= maxItems) return;
                const item = createItem();
                if (item) open(item);
              }}>Add {itemLabel}</Button>
          </div>
        </>
      )}
    </section>
  );
}
