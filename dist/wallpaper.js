// Alternate the exterior and interior without interrupting desktop activity.
(() => {
  'use strict';
  const root = document.documentElement;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const control = document.querySelector('#wallpaper-cycle');
  const status = document.querySelector('#wallpaper-view');
  const sceneName = document.querySelector('#scene-name');
  const scenes = ['city', 'room'];
  const key = 'portfolio-wallpaper-cycle-v1';
  let enabled = true;
  let theme = root.dataset.theme;
  let timer;
  try { enabled = localStorage.getItem(key) !== 'off'; } catch { /* Storage is optional. */ }
  root.dataset.wallpaperScene = 'city';

  function labelScene() {
    sceneName.textContent = root.dataset.wallpaperScene === 'room' ? 'in' : 'out';
  }

  function advance(direction, manual = false) {
    const index = scenes.indexOf(root.dataset.wallpaperScene);
    root.dataset.wallpaperTransition = manual ? 'manual' : 'auto';
    root.dataset.wallpaperScene = scenes[(index + direction + scenes.length) % scenes.length];
    labelScene();
    status.textContent = manual ? (root.dataset.wallpaperScene === 'city' ? (theme === 'coda' ? 'Cavern view' : 'City view') : 'Indoor view') : '';
  }

  function schedule() {
    window.clearTimeout(timer);
    if (!enabled || motion.matches || document.hidden) return;
    timer = window.setTimeout(() => {
      advance(1);
      schedule();
    }, 30000);
  }

  document.querySelectorAll('[data-scene-step]').forEach(button => {
    button.addEventListener('click', () => {
      advance(Number(button.dataset.sceneStep), true);
      // Cancel the old deadline and give this manually selected scene a full interval.
      schedule();
    });
  });

  document.addEventListener('portfolio:enter-room', () => {
    if (root.dataset.wallpaperScene !== 'room') advance(1,true);
    schedule();
  });
  document.addEventListener('portfolio:exit-room', () => {
    if (root.dataset.wallpaperScene === 'room') advance(-1,true);
    schedule();
  });

  function syncControl() {
    control.checked = enabled && !motion.matches;
    control.disabled = motion.matches;
  }

  control.addEventListener('change', () => {
    enabled = control.checked;
    try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch { /* Keep the session choice. */ }
    schedule();
  });
  document.addEventListener('portfolio:theme', event => {
    if (event.detail.theme === theme) return;
    theme = event.detail.theme;
    labelScene();
    syncControl();
    // Theme and viewpoint are independent; keep the chevrons’ current view.
    status.textContent = root.dataset.wallpaperScene === 'city' ? (theme === 'coda' ? 'Cavern view' : 'City view') : 'Indoor view';
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => {
    root.dataset.wallpaperScene = 'city';
    labelScene();
    status.textContent = '';
    syncControl();
    schedule();
  });
  labelScene();
  syncControl();
  schedule();
})();
