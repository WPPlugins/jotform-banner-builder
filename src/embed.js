(() => {
  const queues = new Map();
  (window.jotformBannerBuilderMounts || []).forEach(({ id, source, mount: instance }) => {
    const mount = document.getElementById(instance);
    if (!mount) return;
    const previous = queues.get(id) || Promise.resolve();
    // Each script captures the canonical ID when it executes. Restore the unique ID before the next load.
    queues.set(id, previous.then(() => new Promise(resolve => {
      const script = document.createElement('script');
      script.src = source;
      script.onload = script.onerror = () => {
        mount.id = instance;
        resolve();
      };
      mount.id = 'JFWebsiteWidget-' + id;
      document.head.appendChild(script);
    })));
  });
})();
