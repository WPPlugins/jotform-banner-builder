import React, { useEffect, useState } from 'react';
import {
  Button, IconAngleUp, IconAngleDown, IconAnglesSelectorVertical, Modal, ModalHeader, ModalBody, ModalActions, Menu, MenuItem, MenuList, MenuItemButton, MenuItemIcon,
  MenuItemTitle, IconPencilLineFilled, IconEllipsisVertical, IconAnglesSelectorHorizontal, IconEyeFilled,
  IconEyeSlashFilled, IconTrashFilled, IconTrashExclamationFilled, IconPlus, Dialog, DialogBody, DialogTitle,
  DialogDescription, DialogActions, DialogCloseButton, DialogIcon
} from '@jotform/shared-components';

const bannerIcon = new URL('./assets/banner.svg', import.meta.url).href;

export function Widgets({ rows, create, edit, modal, status }) {
  const [sort, setSort] = useState({ key: 'created', order: -1 });
  const header = (key, text) => <th aria-sort={sort.key !== key ? 'none' : sort.order > 0 ? 'ascending' : 'descending'}>
    <button onClick={() => setSort({ key, order: sort.key === key ? -sort.order : 1 })}>
      {text}
      {React.createElement(sort.key !== key ? IconAnglesSelectorVertical : sort.order > 0 ? IconAngleUp : IconAngleDown,
        { width: 16, height: 16 })}
    </button>
  </th>;
  return <section className="jotform-banner-builder-widgets">
    <header><h2>My widgets</h2><Button size="small" startIcon={IconPlus} onClick={create}>Create new</Button></header>
    <div><table>
      <thead><tr>{header('name', 'Widget Name')}{header('created', 'Creation Date')}
        <th>Website Visibility</th><th>Actions</th></tr></thead>
      <tbody>{[...rows].sort((a, b) => a[sort.key].localeCompare(b[sort.key]) * sort.order).map(row => {
        const active = row.status === 'ACTIVE';
        const Visibility = active ? IconEyeFilled : IconEyeSlashFilled;
        const date = new Date(row.created.replace(' ', 'T'));
        const created = Number.isNaN(date.getTime()) ? row.created
          : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        const actions = [
          ...(active && row.published ? [['Embed Code', IconAnglesSelectorHorizontal, () => modal('embed', row)]] : []),
          ['Rename widget', IconPencilLineFilled, () => modal('rename', row)],
          [active ? 'Hide from Website' : 'Show on Website', active ? IconEyeSlashFilled : IconEyeFilled,
            () => status(row, active ? 'INACTIVE' : 'ACTIVE')],
          ['Delete', IconTrashFilled, () => modal('delete', row)]
        ];
        return <tr key={row.id} className={active ? '' : 'jotform-banner-builder-inactive'}>
          <td><span className="jotform-banner-builder-cell">
            <img alt="" src={bannerIcon} />
            <span className="widget-table-text">{row.name}</span>
          </span></td>
          <td>Created on {created}</td>
          <td><span className="jotform-banner-builder-cell"><Visibility width={16} height={16} />
            {active ? 'Visible on Website' : 'Hidden from Website'}</span></td>
          <td><div className="jotform-banner-builder-row">
            <Button size="small" variant="outline" colorStyle="secondary" aria-label={'Edit ' + row.name}
              startIcon={IconPencilLineFilled} onClick={() => edit(row)} />
            <Menu triggerElement={() => <Button size="small" variant="outline" colorStyle="secondary"
              aria-label={'More actions for ' + row.name} startIcon={IconEllipsisVertical} />}>
              <MenuList>{actions.map(([text, icon, onClick]) =>
                <MenuItem key={text}><MenuItemButton onClick={onClick}>
                  <MenuItemIcon icon={icon} /><MenuItemTitle>{text}</MenuItemTitle>
                </MenuItemButton></MenuItem>)}</MenuList>
            </Menu>
          </div></td>
        </tr>;
      })}</tbody>
    </table></div>
  </section>;
}

export function DeleteDialog({ row, close, confirm }) {
  return <Dialog open ariaLabel="Delete widget" onClose={close}>
    <DialogCloseButton onClick={close} />
    <DialogBody><DialogIcon icon={IconTrashExclamationFilled} colorStyle="error" />
      <DialogTitle>Delete widget?</DialogTitle>
      <DialogDescription>Deleting {row.name} will remove it from every website where it appears.</DialogDescription>
    </DialogBody>
    <DialogActions><Button variant="outline" colorStyle="secondary" onClick={close}>Cancel</Button>
      <Button colorStyle="error" onClick={confirm}>Delete</Button></DialogActions>
  </Dialog>;
}

export function Embed({ row, close }) {
  const [feedback, setFeedback] = useState('');
  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(''), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);
  const code = '[jotform_banner_builder_widget id="' + row.id + '"]';
  const instructions = [
    <>In the block editor, add the <strong>Jotform Banner Builder</strong> block. Use <strong>Select a published banner</strong> in the block to pick this widget.</>,
    <><strong>Update</strong> or <strong>Publish</strong> the page.</>,
    <>Shortcode instead: click <strong>Copy Shortcode</strong> and paste into a Shortcode block or Classic Editor.</>,
    <>That's it!</>
  ];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setFeedback('Copied!');
    } catch { setFeedback('Select and copy the code above.'); }
  };
  return <Modal open className="jotform-banner-builder-embed-modal" size="large" ariaLabel="Embed Code" onClose={close}>
    <ModalHeader title="EMBED" description="Prefer the block editor: add the Jotform Banner Builder block and pick your published banner (no shortcode needed). Or copy the shortcode below for Classic Editor or Shortcode blocks." />
    <ModalBody tabIndex={0}>
      <div className="jotform-banner-builder-code"><code>{code}</code></div>
      <p className="jotform-banner-builder-embed-platform">WordPress</p>
      <ol className="jotform-banner-builder-embed-instructions">{instructions.map((instruction, index) =>
        <li key={index}><span aria-hidden="true">{index + 1}</span><div>{instruction}</div></li>)}
      </ol>
    </ModalBody>
    <ModalActions><Button colorStyle="success" onClick={copy}>{feedback || 'Copy Shortcode'}</Button></ModalActions>
  </Modal>;
}
