(function ({ blocks, element: { createElement: h }, blockEditor, components, i18n: { __ } }) {
  blocks.registerBlockType('jotform-banner-builder/banner', {
    apiVersion: 3,
    title: __('Jotform Banner Builder', 'jotform-banner-builder'),
    icon: 'cover-image',
    category: 'widgets',
    attributes: { widgetId: { type: 'string', default: '' } },
    edit({ attributes, setAttributes }) {
      return h('div', blockEditor.useBlockProps(), h(components.SelectControl, {
        label: __('Jotform Banner Builder', 'jotform-banner-builder'),
        options: [{ label: __('Select a published banner', 'jotform-banner-builder'), value: '' }, ...window.jotformBannerBuilderOptions],
        value: attributes.widgetId,
        onChange: widgetId => setAttributes({ widgetId })
      }));
    },
    save: () => null
  });
})(window.wp);
