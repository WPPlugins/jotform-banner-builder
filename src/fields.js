import React, { useEffect, useState } from 'react';
import {
  Button, DateTimePicker, FormControl, FormLabel, InputColor, InputText, Radio, RadiusSelector, RangeInput, Select, Textarea, Toggle
} from '@jotform/shared-components';

const imageKey = JSON.stringify(['background_image_url', 'background_image_url']);
const selection = (source, value) => JSON.stringify({ [imageKey]: { source, value } });

function validUrl(text, video) {
  if (text === '') return true;
  try {
    const url = new URL(text);
    return /^https?:\/\//i.test(text) && !url.username && !url.password
      && /^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(url.hostname) && !url.hostname.endsWith('.local')
      && (!video || /^(?:youtu\.be|(?:www\.|m\.)?youtube\.com|(?:www\.|player\.)?vimeo\.com)$/.test(url.hostname));
  } catch { return false; }
}

function validColor(text) {
  if (/^#[a-f\d]{6}$/i.test(text)) return true;
  const match = text.match(/^rgba\((\d{1,3}), *(\d{1,3}), *(\d{1,3}), *(0(?:\.\d+)?|1)\)$/);
  return match && match.slice(1, 4).every(channel => Number(channel) <= 255);
}

// Invalid intermediate edits stay in the control. Only complete values reach the preview or draft.
function ValidatedInput({ color, video, value, update, ...props }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const valid = color ? validColor : entry => validUrl(entry, video);
  const Component = color ? InputColor : InputText;
  const options = color ? { pickerOptions: { preserveAlpha: true } } : { type: 'url' };
  return <>
    <Component {...props} {...options} value={text} aria-invalid={!valid(text)}
      onBlur={() => { if (!valid(text)) setText(value); }}
      onChange={event => {
        const next = event.target.value;
        setText(next);
        if (valid(next)) update(next);
      }} />
    {!valid(text) && <small role="alert">{color ? 'Enter a six-digit hex or RGBA color.' : 'Enter a valid public URL.'}</small>}
  </>;
}

function ImageField({ settings, change, input }) {
  const url = settings.background_image_url;
  const source = JSON.parse(settings.media_source_settings)[imageKey]?.source || 'upload';
  const set = (kind, value) => change({ background_image_url: value, media_source_settings: selection(kind, value) });
  const choose = () => {
    const media = window.wp.media({ title: 'Select banner image', library: { type: 'image' }, multiple: false });
    media.once('select', () => {
      const next = media.state().get('selection').first().get('url');
      if (validUrl(next)) set('upload', next);
    });
    media.open();
  };
  return <div className="jotform-banner-builder-image">
    <div className="jotform-banner-builder-choices">{['upload', 'url'].map(kind =>
      <div className="jotform-banner-builder-choice" key={kind}>
        <Radio id={'jotform-banner-builder-' + kind} name="jotform-banner-builder-source" theme="dark" checked={source === kind}
          label={kind === 'upload' ? 'Upload' : 'URL'} onChange={() => set(kind, url)} />
      </div>)}</div>
    {source === 'url' && <ValidatedInput {...input} update={value => set(source, value)} />}
    {url && <img src={url} alt="Banner background" />}
    <div className="jotform-banner-builder-row">
      {source === 'upload' && <Button onClick={choose}>{url ? 'Change image' : 'Select image'}</Button>}
      {url && <Button theme="dark" variant="outline" colorStyle="secondary" onClick={() => set(source, '')}>Remove</Button>}
    </div>
  </div>;
}

function visible(f, settings) {
  if (f.renderIfAll?.some(rule => settings[rule.field] !== rule.value)) return false;
  if (!f.renderIf) return true;
  return (f.renderIfOneOf || [f.renderIfValue ?? true]).includes(settings[f.renderIf]);
}

function Control({ field, settings, change }) {
  const { name, type, label, maxLength, options, placeholder, min, max, step, unit } = field;
  const value = settings[name];
  const id = 'jotform-banner-builder-' + name;
  const update = next => change({ [name]: next });
  const input = { id, value, placeholder, 'aria-label': label };
  switch (type) {
    case 'toggle':
      return <Toggle id={id} aria-label={label} checked={value} onChange={() => update(!value)} />;
    case 'radio':
      return <div className="jotform-banner-builder-choices">{options.map(option =>
        <div className="jotform-banner-builder-choice" key={option.value}>
          <Radio id={id + option.value} theme="dark" name={name} label={option.label}
            checked={value === option.value} value={option.value} onChange={() => update(option.value)} />
        </div>)}</div>;
    case 'select':
    case 'fontFamilySelector':
      return <Select {...input} theme="dark" onChange={event => {
        const next = options.find(o => o.value === event.target.value);
        const patch = { ...next.applyValues, [name]: next.value };
        if ('background_image_url' in patch) patch.media_source_settings = selection('url', patch.background_image_url);
        change(patch);
      }}>{options.map(o => <option key={o.value} value={o.value} style={{ fontFamily: o.fontFamily }}>{o.label}</option>)}</Select>;
    case 'color':
      return <ValidatedInput {...input} color update={update} />;
    case 'mediaSource':
      return field.mediaKind === 'image' ? <ImageField input={input} settings={settings} change={change} />
        : <ValidatedInput {...input} video update={update} />;
    case 'url':
      return <ValidatedInput {...input} update={update} />;
    case 'range':
      return <div className="jotform-banner-builder-range"><RangeInput {...input} min={min} max={max} step={step}
        unit={unit} onChange={update} /><output>{value}{unit}</output></div>;
    case 'radiusSelector':
      return <RadiusSelector theme="dark" options={options} value={value} onChange={update} />;
    default: {
      const Component = type === 'textarea' ? Textarea : InputText;
      return <>
        <Component {...input} rows={field.rows} maxLength={maxLength} onChange={e => update(e.target.value)} />
        <div className="jotform-banner-builder-counter"><small>{!value.trim() && field.emptyWarningText}</small>
          <small>{value.length}/{maxLength}</small></div>
      </>;
    }
  }
}

export default function Fields({ fields, settings, change, email }) {
  return fields.filter(f => visible(f, settings)).map(f => {
    const children = f.fields && <Fields fields={f.fields} settings={settings} change={change} email={email} />;
    if (f.name === 'timerEndFields') {
      return <FormControl theme="dark" className="jotform-banner-builder-field" key={f.name}>
        <FormLabel htmlFor="jotform-banner-builder-end">End date and time</FormLabel>
        <DateTimePicker id="jotform-banner-builder-end" theme="dark" date={settings.timer_end_date} time={settings.timer_end_time}
          onChange={({ date, time }) => date && change({ timer_end_date: date, timer_end_time: time })} />
      </FormControl>;
    }
    if (f.type === 'shrinkedGroup') return <div className="jotform-banner-builder-group" key={f.name}>{children}</div>;
    const toggle = f.type === 'toggle';
    return <div className="jotform-banner-builder-field" key={f.name}>
      <FormControl theme="dark" className={toggle ? 'jotform-banner-builder-control jotform-banner-builder-control-row' : 'jotform-banner-builder-control'}>
        {!f.hideLabel && <FormLabel htmlFor={'jotform-banner-builder-' + f.name} description={f.subLabel}>{f.label}</FormLabel>}
        <Control field={f} settings={settings} change={change} />
      </FormControl>
      {!toggle && children}
      {toggle && settings[f.name] && (f.name === 'show_form' ? email : children)}
    </div>;
  });
}
