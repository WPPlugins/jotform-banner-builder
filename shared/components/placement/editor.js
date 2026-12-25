// Both block editors may be loaded. Only consume a handoff for the matching plugin.
window.jotformPlaceWidgetInEditor = function (plugin, blockName, messages) {
  const key = new URLSearchParams(window.location.hash.slice(1)).get(`${plugin}-add`);
  if (!key) return;
  const storageKey = `${plugin}-placement`;

  window.wp.domReady(() => {
    let selection;
    try {
      selection = JSON.parse(window.sessionStorage.getItem(storageKey));
      if (!selection || selection.key !== key) return;
      window.sessionStorage.removeItem(storageKey);
    } catch {
      return;
    }
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    const { target, postType, widgetId, created, position } = selection;
    if (!widgetId || !Number.isFinite(created) || Date.now() - created > 5 * 60 * 1000) return;

    const data = window.wp.data;
    const notify = (type, message) => data.dispatch('core/notices').createNotice(type, message, { isDismissible: true });
    const failure = () => notify('warning', messages.failure);
    const unsubscribe = data.subscribe(tryInsert);
    const timeout = window.setTimeout(function () {
      unsubscribe();
      failure();
    }, 30000);

    function tryInsert() {
      const editor = data.select('core/editor');
      const canvas = data.select('core/block-editor');
      if (!editor || !canvas || !editor.getCurrentPostId() || !editor.getCurrentPost()?.id) return;
      // The post is available before Gutenberg replaces the initial block list.
      const settings = canvas.getSettings();
      if (!settings.__internalIsInitialized && !settings.bodyPlaceholder) return;
      unsubscribe();
      window.clearTimeout(timeout);
      window.requestAnimationFrame(() => insert(editor, canvas));
    }

    function insert(editor, canvas) {
      if (!['page', 'post'].includes(postType) || editor.getCurrentPostType() !== postType || (target === 'new'
        ? !editor.isEditedPostNew()
        : Number(editor.getCurrentPostId()) !== target)) {
        failure();
        return;
      }

      const actions = data.dispatch('core/block-editor');
      const existing = canvas.getClientIdsWithDescendants().find(id =>
        canvas.getBlockName(id) === blockName && canvas.getBlockAttributes(id)?.widgetId === widgetId
      );
      if (existing) {
        actions.selectBlock(existing);
        notify('info', messages.exists);
        return;
      }
      if (!canvas.canInsertBlockType(blockName)) {
        failure();
        return;
      }
      const block = window.wp.blocks.createBlock(blockName, { widgetId });
      actions.insertBlock(block, position === 'start' ? 0 : canvas.getBlockCount());
      if (!canvas.getBlock(block.clientId)) {
        failure();
        return;
      }
      notify('success', messages.added);
    }

    tryInsert();
  });
};
