import React, { useEffect, useRef } from 'react';
import { WidgetPreviewFrame, Button, IconDesktop, IconMobile } from '@jotform/shared-components';

const origin = 'https://www.jotform.com';
const source = origin + '/website-widget-renderer/?widgetSlug=banner&iframePreview=1&landingPreview=1&landingToolPreview=1&landingSlug=banner&landingPreviewSurface=transparent&landingPreviewAlign=center&landingPreviewPadding=none';

export default function Preview({ draft, compact, changeDevice }) {
  const frame = useRef(null);
  const [load, loaded] = React.useReducer(n => n + 1, 0);
  const sequence = useRef(0);
  const mobile = compact || draft.device === 'mobile';
  const send = () => {
    const value = {
      ...draft.settings,
      button_corner_radius: draft.settings.border_radius,
      widgetID: draft.id,
      deviceView: mobile ? 'mobile' : 'desktop',
      landingUrl: origin + '/website-widgets/banner/',
      __previewSequence: ++sequence.current
    };
    frame.current?.contentWindow?.postMessage({ action: 'updateWidgetState', value }, origin);
  };
  useEffect(() => {
    // The iframe may finish loading before its asynchronous message handler is mounted.
    let ready = false;
    const timers = [150, 500, 1500, 4000, 9000].map(delay => setTimeout(() => {
      if (!ready) send();
    }, delay));
    const receive = event => {
      if (event.source !== frame.current?.contentWindow || event.origin !== origin) return;
      const data = event.data;
      if (data && typeof data === 'object' && !Array.isArray(data)
        && ['widgetPreviewReady', 'widgetPreviewStateRequest'].includes(data.action)) {
        if (!ready || data.action === 'widgetPreviewStateRequest') send();
        ready = true;
        timers.forEach(clearTimeout);
      }
    };
    window.addEventListener('message', receive);
    send();
    return () => { timers.forEach(clearTimeout); window.removeEventListener('message', receive); };
  }, [draft, mobile, load]);
  return <section className="jotform-banner-builder-preview">
    {changeDevice && !compact && <Button className="jotform-banner-builder-device" variant="ghost" colorStyle="secondary"
      startIcon={mobile ? IconDesktop : IconMobile} aria-label={mobile ? 'Desktop preview' : 'Mobile preview'}
      onClick={() => changeDevice(mobile ? 'desktop' : 'mobile')} />}
    <WidgetPreviewFrame ref={frame} title="Banner preview" src={source} onLoad={loaded} compact={compact || window.devicePixelRatio > 1}
      containerClassName={mobile && !compact ? 'jotform-banner-builder-frame phone' : 'jotform-banner-builder-frame'} />
  </section>;
}
