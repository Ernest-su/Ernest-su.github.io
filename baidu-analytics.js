// One async Baidu script per document; route changes produce one canonical PV.
(() => {
  const tag = document.currentScript;
  const id = tag?.dataset.siteId;
  if (!/^[a-f0-9]{32}$/.test(id || '') || location.hostname !== tag.dataset.hostname) return;
  if (window.__baiduAnalyticsInstalled) return;
  window.__baiduAnalyticsInstalled = true;
  let lastPath;
  let started = false;
  window._hmt = window._hmt || [];
  function pagePath() {
    if (tag.dataset.mode === 'novel') {
      if (/^#\/admin(?:[/?#]|$)/.test(location.hash)) return null;
      const chapter = location.pathname === '/' && location.hash.match(/^#\/read\/(\d{3})(?:[/?#]|$)/);
      if (chapter) return `/read/${chapter[1]}/`;
    }
    // Query strings and excerpt/navigation hashes are not separate pages.
    return location.pathname;
  }
  function report() {
    const path = pagePath();
    if (path === null) { lastPath = null; return; }
    if (path === lastPath) return;
    lastPath = path;
    if (!started) {
      started = true;
      window._hmt.push(['_setAutoPageview', false]);
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://hm.baidu.com/hm.js?${id}`;
      script.dataset.baiduTracker = id;
      document.head.appendChild(script);
    }
    window._hmt.push(['_trackPageview', path]);
  }
  const afterRender = () => requestAnimationFrame(() => requestAnimationFrame(report));
  if (tag.dataset.mode === 'novel') window.addEventListener('hashchange', afterRender);
  else {
    let bound = false;
    const bind = () => {
      if (!bound && window.swup?.hooks) {
        bound = true;
        window.swup.hooks.on('page:view', afterRender);
      }
    };
    bind();
    document.addEventListener('swup:enable', bind);
    document.addEventListener('DOMContentLoaded', bind, { once: true });
  }
  if (document.readyState !== 'loading') afterRender();
  else document.addEventListener('DOMContentLoaded', afterRender, { once: true });
})();
