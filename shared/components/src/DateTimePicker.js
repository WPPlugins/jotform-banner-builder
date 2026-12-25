import React, { useEffect, useState } from 'react';
import ReactDatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import '../styles/date-time-picker.scss';

function TimeInput({ value = '', onChange, disabled }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => { setDraft(value); }, [value]);
  return <input aria-label="Time" type="text" inputMode="numeric" placeholder="HH:mm" maxLength={5} value={draft} disabled={disabled}
    onBlur={() => { if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(draft)) setDraft(value); }}
    onChange={e => {
      const next = e.target.value.replace(/[^\d:]/g, '').slice(0, 5);
      setDraft(next);
      if (/^([01]\d|2[0-3]):[0-5]\d$/.test(next)) onChange(next);
    }} />;
}
const pad = value => String(value).padStart(2, '0');

/** Generic combined picker. Calendar and time controls use the provider's underlying library. */
export default function DateTimePicker({ id, date = '', time = '00:00', onChange, disabled, timeDisabled, minDate, isClearable = false, theme = 'light', ...props }) {
  const selected = date ? new Date(`${date}T${time || '00:00'}`) : null;
  return <div className={`jfDateTimePicker jfDateTimePicker--${theme}`}>
    <ReactDatePicker id={id} selected={selected && !Number.isNaN(selected.valueOf()) ? selected : null}
      ariaLabelledBy={props['aria-labelledby']} ariaDescribedBy={props['aria-describedby']} ariaLabel={props['aria-label'] || 'Date and time'}
      isClearable={isClearable} dateFormat="d MMMM yyyy - HH:mm" placeholderText="Select date" strictParsing showTimeInput
      showIcon toggleCalendarOnIconClick showPopperArrow={false} shouldCloseOnSelect={false}
      icon={<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v17H5zM8 1v6m8-6v6M5 9h14" /><text x="8" y="18">10</text></svg>}
      customTimeInput={<TimeInput disabled={timeDisabled} />} disabled={disabled}
      minDate={minDate ? new Date(`${minDate}T00:00:00`) : undefined}
      portalId="jf-date-time-picker-portal" popperClassName={`jfDateTimePicker__popper jfDateTimePicker__popper--${theme}`}
      onChange={next => {
        if (!next || Number.isNaN(next.valueOf())) { onChange({ date: '', time: '' }); return; }
        onChange({ date: `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())}`, time: timeDisabled ? time : `${pad(next.getHours())}:${pad(next.getMinutes())}` });
      }} />
  </div>;
}
