import React, { forwardRef, useEffect, useState } from 'react';

const viewportProbe = `<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>
  function reportWidth() {
    parent.postMessage({ widgetPreviewViewportWidth: innerWidth }, '*');
  }
  addEventListener('resize', reportWidth);
  requestAnimationFrame(reportWidth);
</script>`;

const WidgetPreviewFrame = forwardRef(function WidgetPreviewFrame({
  compact, containerClassName, ...frameProps
}, ref) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!compact) {
      setScale(1);
      return undefined;
    }

    // Chrome DevTools can pass a smaller viewport to an isolated frame when emulating a different screen DPR.
    const probe = document.createElement('iframe');
    probe.setAttribute('sandbox', 'allow-scripts');
    probe.setAttribute('aria-hidden', 'true');
    probe.tabIndex = -1;
    probe.style.cssText = 'position:fixed;inset:0 auto auto 0;width:min(480px,100vw);height:96px;border:0;opacity:0;pointer-events:none';
    probe.srcdoc = viewportProbe;

    const measure = event => {
      if (event.source !== probe.contentWindow || event.origin !== 'null') return;
      const width = event.data?.widgetPreviewViewportWidth;
      const available = probe.clientWidth;
      if (!Number.isFinite(width) || width <= 0 || available <= 0) return;

      const dpr = window.devicePixelRatio;
      const screenDpr = Math.round(100 * dpr * width / available) / 100;
      setScale(available - width > 1 && screenDpr >= 0.5 ? dpr / screenDpr : 1);
    };

    window.addEventListener('message', measure);
    document.body.appendChild(probe);
    return () => {
      window.removeEventListener('message', measure);
      probe.remove();
    };
  }, [compact]);

  const expanded = compact && scale > 1;
  return (
    <div
      className={containerClassName}
      style={expanded ? { position: 'relative', overflow: 'clip', '--widget-frame-scale': scale } : undefined}
    >
      <iframe
        {...frameProps}
        ref={ref}
        style={expanded ? {
          position: 'absolute',
          inset: '0 auto auto 0',
          width: `${scale * 100}%`,
          height: `${scale * 100}%`,
          maxWidth: 'none',
          maxHeight: 'none'
        } : undefined}
      />
    </div>
  );
});

export default WidgetPreviewFrame;
