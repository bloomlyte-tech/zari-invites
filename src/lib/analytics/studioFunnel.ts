export type StudioFunnelEvent =
  | 'studio_preview_opened'
  | 'studio_lock_cta_tapped'
  | 'studio_upgrade_differential_tapped'
  | 'studio_dfy_whatsapp_started';

interface StudioFunnelPayload {
  templateId: string;
  currentTier: string;
  targetTier?: string;
}

/**
 * CR-44a: Minimal zero-dependency funnel analytics emitter.
 * Pushes safely to `window.dataLayer` / `window.gtag` when present and logs in dev.
 */
export function trackStudioFunnelEvent(
  event: StudioFunnelEvent,
  payload: StudioFunnelPayload
): void {
  if (typeof window === 'undefined') return;
  const detail = {
    event,
    templateId: payload.templateId,
    currentTier: payload.currentTier,
    ...(payload.targetTier ? { targetTier: payload.targetTier } : {}),
    ts: Date.now(),
  };

  try {
    const win = window as unknown as {
      dataLayer?: Array<Record<string, unknown>>;
      gtag?: (cmd: string, name: string, params: Record<string, unknown>) => void;
    };
    if (Array.isArray(win.dataLayer)) {
      win.dataLayer.push(detail);
    }
    if (typeof win.gtag === 'function') {
      win.gtag('event', event, detail);
    }
  } catch {
    // Non-blocking analytics
  }

  if (process.env.NODE_ENV !== 'production') {
    console.info('[zari-funnel]', detail);
  }
}
