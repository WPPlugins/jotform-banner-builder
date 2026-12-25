const sideCardSlider = '.jf-reviews-widget[data-layout="slider"] .jf-reviews-section-split:has(> .jf-reviews-side-card-header) .jf-reviews-carousel-track';

const reviewPreviewCss = [
  // Fill the preview for inline layouts, excluding both the floating badge and its sidebar.
  '.jf-reviews-widget:where(:not(.is-badge, .jf-reviews-badge)) { min-height: 100vh; align-items: safe center; overflow-anchor: none; }',
  // The hosted review preview clips masonry shadows and side-card carousel arrows.
  ':where(.jf-reviews-main:has(.jf-reviews-masonry, .slider-arrow)) { overflow: visible; }',
  // In the two-column layout, align the slide with the rating card rather than the tallest slide.
  '.jf-reviews-widget[data-layout="slider"] .jf-reviews-container { container-name: wordpress-review-slider; }',
  `@container wordpress-review-slider (min-width: 850px) {
    ${sideCardSlider} .rec-slider { align-items: flex-start; }
    ${sideCardSlider} .rec-carousel-item { align-self: flex-start; }
  }`,
].join('\n');

export default function reviewPreviewProperties(update, current) {
  const fullUpdate = 'review_data' in update && 'layout' in update;
  if (!fullUpdate && !('custom_css' in update) && !('custom_css_enabled' in update)) return update;

  const settings = fullUpdate ? update : { ...current, ...update };
  const cssDisabled = [false, 0, '0', 'false'].includes(settings.custom_css_enabled);
  const userCss = cssDisabled ? '' : (settings.custom_css || '');
  return { ...update, custom_css_enabled: true, custom_css: `${reviewPreviewCss}\n${userCss}` };
}
