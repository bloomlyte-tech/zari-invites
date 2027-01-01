'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { getFirebaseAuth } from '@/lib/firebase/client';

const LIKED_KEY = 'zari_liked_templates';
const DEVICE_KEY = 'zari_device_id';

function readLikedLocal(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LIKED_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeLikedLocal(ids: string[]) {
  try {
    window.localStorage.setItem(LIKED_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return '';
  try {
    const existing = window.localStorage.getItem(DEVICE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) return existing;
    const generated =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID().replace(/-/g, '')
        : `dev_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(DEVICE_KEY, generated);
    return generated;
  } catch {
    return '';
  }
}

interface TemplateLikeContextValue {
  likedIds: Set<string>;
  counts: Record<string, number>;
  toggleLike: (templateId: string) => void;
  isLiked: (templateId: string) => boolean;
}

const TemplateLikeContext = createContext<TemplateLikeContextValue>({
  likedIds: new Set(),
  counts: {},
  toggleLike: () => {},
  isLiked: () => false,
});

export function TemplateLikeProvider({ children }: { children: ReactNode }) {
  const [likedIds, setLikedIds] = useState<Set<string>>(() => new Set());
  const [counts, setCounts] = useState<Record<string, number>>({});
  const mergedUidRef = useRef<string | null>(null);

  // Hydrate guest liked IDs from localStorage + bulk fetch aggregate counts once
  useEffect(() => {
    const localIds = readLikedLocal();
    const rafId = window.requestAnimationFrame(() => {
      if (localIds.length > 0) setLikedIds(new Set(localIds));
    });

    fetch('/api/templates/likes')
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { counts?: Record<string, number> } | null) => {
        if (json?.counts) setCounts(json.counts);
      })
      .catch(() => {});

    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Automatic guest -> account merge on Google Sign-In (CR-42C)
  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u || u.isAnonymous) {
        mergedUidRef.current = null;
        return;
      }
      if (mergedUidRef.current === u.uid) return;
      mergedUidRef.current = u.uid;

      try {
        const token = await u.getIdToken();
        const deviceId = getOrCreateDeviceId();
        const guestIds = readLikedLocal();
        const res = await fetch('/api/templates/likes/merge', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ deviceId: deviceId || undefined, templateIds: guestIds }),
        });
        if (res.ok) {
          const json = (await res.json()) as { likedIds?: string[] };
          if (Array.isArray(json.likedIds)) {
            setLikedIds(new Set(json.likedIds));
            writeLikedLocal(json.likedIds);
          }
        }
      } catch {
        // Non-blocking merge
      }
    });
    return () => unsub();
  }, []);

  const toggleLike = useCallback(
    (templateId: string) => {
      const wasLiked = likedIds.has(templateId);
      const nextLiked = !wasLiked;

      // Optimistic local state + localStorage update
      setLikedIds((prev) => {
        const next = new Set(prev);
        if (nextLiked) next.add(templateId);
        else next.delete(templateId);
        writeLikedLocal(Array.from(next));
        return next;
      });
      setCounts((prev) => ({
        ...prev,
        [templateId]: Math.max(0, (prev[templateId] ?? 0) + (nextLiked ? 1 : -1)),
      }));

      // Sync asynchronously to Firestore via server route (actor-deduplicated)
      void (async () => {
        try {
          const deviceId = getOrCreateDeviceId();
          const current = getFirebaseAuth()?.currentUser;
          const headers: Record<string, string> = { 'Content-Type': 'application/json' };
          if (current && !current.isAnonymous) {
            try {
              headers.Authorization = `Bearer ${await current.getIdToken()}`;
            } catch {
              // continue with deviceId
            }
          }
          const res = await fetch(`/api/templates/${encodeURIComponent(templateId)}/like`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              action: nextLiked ? 'like' : 'unlike',
              deviceId: deviceId || undefined,
            }),
          });
          if (res.ok) {
            const json = (await res.json()) as { count?: number | null };
            if (typeof json.count === 'number') {
              setCounts((prev) => ({ ...prev, [templateId]: json.count as number }));
            }
          }
        } catch {
          // Keep optimistic local like safely persisted on device
        }
      })();
    },
    [likedIds]
  );

  const isLiked = useCallback((templateId: string) => likedIds.has(templateId), [likedIds]);

  return (
    <TemplateLikeContext.Provider value={{ likedIds, counts, toggleLike, isLiked }}>
      {children}
    </TemplateLikeContext.Provider>
  );
}

export function useTemplateLikes(): TemplateLikeContextValue {
  return useContext(TemplateLikeContext);
}
