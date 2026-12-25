export async function request(op, params = {}) {
  const response = await fetch(window.jotformBannerBuilder.endpoint, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': window.jotformBannerBuilder.nonce },
    body: JSON.stringify({ op, ...params })
  });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.message || 'Could not reach Jotform.');
    error.expired = response.status === 401 && result.code === 'jotform_banner_builder_request';
    throw error;
  }
  return result;
}

export function localDate(settings) {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  const pad = n => String(n).padStart(2, '0');
  const fallback = [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
  return { ...settings, timer_end_date: settings.timer_end_date || fallback };
}

export function newDraft(style) {
  return {
    name: 'Banner', id: '', device: 'desktop', step: 0,
    gallery: style.id, settings: localDate(style.settings)
  };
}
