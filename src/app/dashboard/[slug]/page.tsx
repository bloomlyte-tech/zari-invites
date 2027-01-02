'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import { collection, doc, getDoc, getDocs, orderBy, query } from 'firebase/firestore';
import { ArrowLeft, Download, ExternalLink, Lock } from 'lucide-react';
import type { PlanTier } from '@/types/invitation';
import { getFirebaseAuth, getFirebaseDb } from '@/lib/firebase/client';
import { PortalThemeToggle } from '@/components/providers/ThemeProvider';
import { VipBatchLinksCard } from '@/components/dashboard/VipBatchLinksCard';

interface DashboardRsvp {
  id: string;
  guestName: string;
  attending: boolean;
  guestCount: number;
  dietaryNotes?: string;
  songRequest?: string;
  blessingMessage?: string;
  wishRecipient?: 'both' | 'bride' | 'groom';
  createdAt?: string;
}

function formatWishRecipient(v?: 'both' | 'bride' | 'groom'): string {
  if (v === 'bride') return "To: Bride's Family";
  if (v === 'groom') return "To: Groom's Family";
  return 'To: Both Families';
}

function escapeCsvCell(val: unknown): string {
  const s = String(val ?? '');
  return `"${s.replace(/"/g, '""')}"`;
}

export default function DashboardPage() {
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug ?? '');
  const authAvailable = useSyncExternalStore(
    () => () => {},
    () => Boolean(getFirebaseAuth()),
    () => false
  );
  const [user, setUser] = useState<User | null>(null);
  const [authResolved, setAuthResolved] = useState(false);
  const loading = authAvailable && !authResolved;
  const [rsvps, setRsvps] = useState<DashboardRsvp[]>([]);
  const [inviteMeta, setInviteMeta] = useState<{
    planTier: PlanTier | null;
    hostNames: string;
    language: string;
  }>({ planTier: null, hostNames: '', language: 'en' });
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (!u) {
        setAuthResolved(true);
        return;
      }
      const db = getFirebaseDb();
      if (!db) {
        setAuthResolved(true);
        return;
      }
      try {
        const invSnap = await getDoc(doc(db, 'invitations', slug));
        if (invSnap.exists()) {
          const invData = invSnap.data();
          const tier = String(invData.planTier ?? '');
          setInviteMeta({
            planTier: (tier === 'signature' || tier === 'royal' || tier === 'concierge' ? tier : null) as PlanTier | null,
            hostNames: String(invData.hostNames ?? ''),
            language: String(invData.language ?? 'en'),
          });
        }
        const q = query(
          collection(db, 'invitations', slug, 'rsvps'),
          orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        const rows: DashboardRsvp[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          rows.push({
            id: docSnap.id,
            guestName: String(d.guestName ?? ''),
            attending: Boolean(d.attending),
            guestCount: Number(d.guestCount ?? 1),
            dietaryNotes: d.dietaryNotes ? String(d.dietaryNotes) : undefined,
            songRequest: d.songRequest ? String(d.songRequest) : undefined,
            blessingMessage: d.blessingMessage ? String(d.blessingMessage) : undefined,
            wishRecipient:
              d.wishRecipient === 'bride' || d.wishRecipient === 'groom' || d.wishRecipient === 'both'
                ? d.wishRecipient
                : undefined,
            createdAt: d.createdAt ? String(d.createdAt) : undefined,
          });
        });
        setRsvps(rows);
      } catch {
        setErrorMsg('You do not have permission to view RSVPs for this invitation, or none exist yet.');
      } finally {
        setAuthResolved(true);
      }
    });
    return () => unsub();
  }, [slug]);

  const attendingRows = rsvps.filter((r) => r.attending);
  const declinedRows = rsvps.filter((r) => !r.attending);
  const totalGuests = attendingRows.reduce((sum, r) => sum + r.guestCount, 0);

  function exportCsv() {
    const header = ['Guest Name', 'Attending', 'Guests', 'Dietary Notes', 'Song Request', 'Blessing', 'To Family', 'Submitted At'];
    const lines = [
      header.map(escapeCsvCell).join(','),
      ...rsvps.map((r) =>
        [
          r.guestName,
          r.attending ? 'Yes' : 'No',
          r.guestCount,
          r.dietaryNotes ?? '',
          r.songRequest ?? '',
          r.blessingMessage ?? '',
          r.blessingMessage ? formatWishRecipient(r.wishRecipient) : '',
          r.createdAt ?? '',
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];
    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}-rsvps.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function signInGoogle() {
    const auth = getFirebaseAuth();
    if (!auth) return;
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch {
      // ignore cancelled popup
    }
  }

  return (
    <main
      className="min-h-[100dvh] px-5 py-8 sm:px-8"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--portal-border)' }}>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium uppercase tracking-[0.16em]"
            style={{ color: 'var(--portal-accent-strong)' }}
          >
            <ArrowLeft className="h-4 w-4" /> Home
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href={`/upgrade/${encodeURIComponent(slug)}`}
              className="zari-btn-primary inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-[10px] font-medium uppercase tracking-[0.14em]"
            >
              Upgrade
            </Link>
            <Link
              href={`/i/${slug}`}
              className="zari-btn-secondary inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-[10px] font-medium uppercase tracking-[0.14em]"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Live Invite
            </Link>
            <PortalThemeToggle />
          </div>
        </header>

        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em]" style={{ color: 'var(--portal-accent)' }}>
              Host Dashboard
            </p>
            <h1 className="font-serif text-3xl font-medium sm:text-4xl">/i/{slug}</h1>
          </div>

          {rsvps.length > 0 && (
            <button
              type="button"
              onClick={exportCsv}
              className="zari-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 text-xs font-medium uppercase tracking-[0.14em]"
            >
              <Download className="h-4 w-4" /> Export CSV
            </button>
          )}
        </div>

        {!loading && !user && (
          <div
            className="flex flex-col items-center gap-4 rounded-2xl border p-10 text-center"
            style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
          >
            <Lock className="h-8 w-8" style={{ color: 'var(--portal-accent)' }} />
            <p className="text-sm" style={{ color: 'var(--portal-ink-muted)' }}>
              Sign in as the invitation owner to view RSVPs, dietary notes, and blessings.
            </p>
            <button
              type="button"
              onClick={signInGoogle}
              className="zari-btn-primary min-h-[44px] rounded-full border px-6 text-xs font-medium uppercase tracking-[0.16em]"
            >
              Sign in with Google
            </button>
          </div>
        )}

        {user && (
          <>
            {/* KPI Summary Cards */}
            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Total Responses', val: rsvps.length },
                { label: 'Attending', val: attendingRows.length },
                { label: 'Declined', val: declinedRows.length },
                { label: 'Total Guests', val: totalGuests },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border p-4 text-center"
                  style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
                >
                  <p className="font-serif text-3xl font-medium" style={{ color: 'var(--portal-accent-strong)' }}>
                    {kpi.val}
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                    {kpi.label}
                  </p>
                </div>
              ))}
            </div>

            {errorMsg && (
              <div className="mb-4 rounded-xl border p-4 text-xs text-red-500" style={{ borderColor: 'var(--portal-border)' }}>
                {errorMsg}
              </div>
            )}

            {/* Mobile Stacked RSVP Cards (< md — prevents clipped column headers, BUG-21 #13) */}
            <div className="flex flex-col gap-3 md:hidden">
              {rsvps.length === 0 ? (
                <div
                  className="rounded-2xl border px-4 py-10 text-center text-xs"
                  style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)', color: 'var(--portal-ink-muted)' }}
                >
                  No RSVPs recorded yet. Share your link to start receiving responses.
                </div>
              ) : (
                rsvps.map((r) => (
                  <article
                    key={r.id}
                    className="flex flex-col gap-2.5 rounded-2xl border p-4 text-xs"
                    style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-serif text-lg font-medium">{r.guestName}</p>
                        <p className="text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
                          {r.attending ? `${r.guestCount} guest${r.guestCount === 1 ? '' : 's'}` : 'Sending blessings'}
                        </p>
                      </div>
                      <span
                        className="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
                        style={{
                          borderColor: r.attending ? 'rgba(52,211,153,0.45)' : 'var(--portal-border)',
                          color: r.attending ? '#10B981' : 'var(--portal-ink-muted)',
                        }}
                      >
                        {r.attending ? 'Attending' : 'Declined'}
                      </span>
                    </div>
                    {(r.dietaryNotes || r.songRequest || r.blessingMessage) && (
                      <dl className="flex flex-col gap-1.5 border-t pt-2.5" style={{ borderColor: 'var(--portal-border)' }}>
                        {r.dietaryNotes && (
                          <div>
                            <dt className="text-[10px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--portal-accent)' }}>
                              Dietary
                            </dt>
                            <dd className="mt-0.5 break-words">{r.dietaryNotes}</dd>
                          </div>
                        )}
                        {r.songRequest && (
                          <div>
                            <dt className="text-[10px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--portal-accent)' }}>
                              Song Request
                            </dt>
                            <dd className="mt-0.5 break-words">{r.songRequest}</dd>
                          </div>
                        )}
                        {r.blessingMessage && (
                          <div>
                            <dt className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--portal-accent)' }}>
                              <span>Blessing</span>
                              <span className="rounded-full border border-[#C8A24A]/45 px-1.5 py-0.5 text-[8px] normal-case tracking-[0.04em]">
                                {formatWishRecipient(r.wishRecipient)}
                              </span>
                            </dt>
                            <dd className="mt-0.5 break-words leading-relaxed">{r.blessingMessage}</dd>
                          </div>
                        )}
                      </dl>
                    )}
                  </article>
                ))
              )}
            </div>

            {/* Desktop Guest Table (md+) */}
            <div
              className="hidden overflow-x-auto rounded-2xl border md:block"
              style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
            >
              <table className="w-full min-w-[680px] text-start text-xs">
                <thead className="border-b text-[10px] uppercase tracking-[0.16em]" style={{ borderColor: 'var(--portal-border)', color: 'var(--portal-accent)' }}>
                  <tr>
                    <th className="px-4 py-3 text-start">Guest</th>
                    <th className="px-4 py-3 text-start">Status</th>
                    <th className="px-4 py-3 text-start">Count</th>
                    <th className="px-4 py-3 text-start">Dietary</th>
                    <th className="px-4 py-3 text-start">Song Request</th>
                    <th className="px-4 py-3 text-start">Blessing</th>
                  </tr>
                </thead>
                <tbody>
                  {rsvps.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center" style={{ color: 'var(--portal-ink-muted)' }}>
                        No RSVPs recorded yet. Share your link to start receiving responses.
                      </td>
                    </tr>
                  ) : (
                    rsvps.map((r) => (
                      <tr key={r.id} className="border-t" style={{ borderColor: 'var(--portal-border)' }}>
                        <td className="px-4 py-3 font-medium">{r.guestName}</td>
                        <td className="px-4 py-3">{r.attending ? 'Attending' : 'Declined'}</td>
                        <td className="px-4 py-3 tabular-nums">{r.guestCount}</td>
                        <td className="px-4 py-3">{r.dietaryNotes ?? '—'}</td>
                        <td className="px-4 py-3">{r.songRequest ?? '—'}</td>
                        <td className="px-4 py-3">
                          {r.blessingMessage ? (
                            <div className="flex flex-col gap-1">
                              <span>{r.blessingMessage}</span>
                              <span className="w-fit rounded-full border border-[#C8A24A]/45 px-1.5 py-0.5 text-[9px]" style={{ color: 'var(--portal-accent)' }}>
                                {formatWishRecipient(r.wishRecipient)}
                              </span>
                            </div>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* CR-28: VIP Batch Personalized WhatsApp Links */}
            <VipBatchLinksCard
              slug={slug}
              planTier={inviteMeta.planTier}
              hostNames={inviteMeta.hostNames}
              language={inviteMeta.language}
            />
          </>
        )}
      </div>
    </main>
  );
}
