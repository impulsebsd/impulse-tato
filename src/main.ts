// ============================================================================
// src/main.ts — krunkedtato Entry Point
// ============================================================================

import { GameApp } from './app/GameApp';

function lockViewportGestures(): void {
  const blockPinch = (event: Event): void => {
    event.preventDefault();
  };
  document.addEventListener('gesturestart', blockPinch, { passive: false });
  document.addEventListener('gesturechange', blockPinch, { passive: false });
  document.addEventListener(
    'touchmove',
    (event) => {
      if (event.cancelable && event.touches.length > 1) event.preventDefault();
    },
    { passive: false },
  );
  window.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey) event.preventDefault();
    },
    { passive: false },
  );
}

function registerServiceWorker(): void {
  if (!import.meta.env.PROD) return;
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Installability is best-effort; the game still runs without the worker.
    });
  });
}

function boot(): void {
  lockViewportGestures();
  registerServiceWorker();
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
  const touchRoot = document.getElementById('touch-root');
  const uiRoot = document.getElementById('ui-root');
  const devRoot = document.getElementById('dev-root');

  if (!canvas || !touchRoot || !uiRoot || !devRoot) {
    throw new Error('krunkedtato mount nodes missing from index.html');
  }

  const app = new GameApp({
    canvas,
    touchRoot,
    uiRoot,
    devRoot,
  });
  app.start();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
