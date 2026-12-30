(() => {
  'use strict';
  const root = document.documentElement;
  const key = 'akshey-site-theme';
  const valid = value => value === 'light' || value === 'dark';
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const query = new URL(location.href).searchParams.get('theme');
  const initial = valid(query) ? query : valid(saved) ? saved :
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#171d22' : '#f8f7f1';
    for (const button of document.querySelectorAll('.theme-toggle')) {
      button.setAttribute('aria-pressed', String(theme === 'dark'));
      button.title = `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`;
    }
    // File URLs can have isolated storage. Carry the choice to sibling pages.
    if (location.protocol === 'file:') {
      for (const link of document.querySelectorAll('a[href]')) {
        const href = link.getAttribute('href');
        if (href.startsWith('#')) continue;
        const url = new URL(href, location.href);
        if (url.protocol !== 'file:' || !url.pathname.endsWith('.html')) continue;
        url.searchParams.set('theme', theme);
        link.href = url.href;
      }
    }
  }

  // Runs before CSS and page content to avoid flashing the other palette.
  applyTheme(initial);
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(root.dataset.theme);
    for (const button of document.querySelectorAll('.theme-toggle')) {
      button.hidden = false;
      button.addEventListener('click', () => {
        const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem(key, theme); } catch {}
        if (location.protocol === 'file:') {
          const url = new URL(location.href);
          url.searchParams.set('theme', theme);
          try { history.replaceState(null, '', url); } catch {}
        }
        applyTheme(theme);
      });
    }
  });
})();
