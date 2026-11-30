(() => {
  const key = 'sherlock-hayes-theme';
  const root = document.documentElement;
  try {
    if (localStorage.getItem(key) === 'light') root.dataset.theme = 'light';
  } catch { /* The toggle still works for this page when storage is blocked. */ }

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('[data-theme-toggle]');
    const label = toggle.querySelector('[data-theme-label]');
    const updateLabel = () => {
      label.textContent = root.dataset.theme === 'light' ? 'Dark mode' : 'Light mode';
    };
    updateLabel();
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      updateLabel();
      try { localStorage.setItem(key, root.dataset.theme); } catch { /* Optional persistence. */ }
    });
  });
})();
