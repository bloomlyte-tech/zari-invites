'use client';

import { useEffect } from 'react';

/**
 * Registers Zari's safe network-first service worker in HTTPS production or localhost.
 */
export function PwaRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    const isLocalhost =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (window.location.protocol !== 'https:' && !isLocalhost) return;

    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      // Ignore registration failures in restricted in-app webviews (e.g. WhatsApp).
    });
  }, []);

  return null;
}
