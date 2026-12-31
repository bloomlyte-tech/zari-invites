'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { addDoc, collection } from 'firebase/firestore';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { ConciergeOrderSchema } from '@/types/invitation';
import { getFirebaseAuth, getFirebaseDb } from '@/lib/firebase/client';
import { THEME_REGISTRY } from '@/lib/themes/registry';
import { PortalThemeToggle } from '@/components/providers/ThemeProvider';

export default function ConciergePage() {
  const [clientName, setClientName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [religion, setReligion] = useState('Hindu');
  const [eventType, setEventType] = useState('Wedding Celebration');
  const [targetDate, setTargetDate] = useState('');
  const [assignedTheme, setAssignedTheme] = useState('rajputana-jharokha');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg('');

    const eventDetails = [
      `Culture: ${religion}`,
      `Event: ${eventType}`,
      targetDate ? `Target Date: ${targetDate}` : '',
      notes.trim() ? `Notes: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const candidate = {
      clientName: clientName.trim(),
      whatsapp: whatsapp.trim(),
      eventDetails,
      referenceImages: [],
      assignedTheme,
      status: 'new' as const,
      ownerUid: getFirebaseAuth()?.currentUser?.uid,
      createdAt: new Date().toISOString(),
    };

    const parsed = ConciergeOrderSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Please complete all required fields.');
      return;
    }

    const db = getFirebaseDb();
    if (!db) {
      setErrorMsg('Firebase is not configured yet in this environment.');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'concierge_orders'), parsed.data);
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not submit request.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main
      className="min-h-[100dvh] px-5 py-8 sm:px-8"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <div className="mx-auto max-w-xl">
        <header className="mb-8 flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--portal-border)' }}>
          <Link
            href="/plans"
            className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium uppercase tracking-[0.16em]"
            style={{ color: 'var(--portal-accent-strong)' }}
          >
            <ArrowLeft className="h-4 w-4" /> Plans
          </Link>
          <PortalThemeToggle />
        </header>

        {submitted ? (
          <div
            className="flex flex-col items-center gap-4 rounded-2xl border p-8 text-center"
            style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-accent)' }}
          >
            <CheckCircle2 className="h-10 w-10" style={{ color: 'var(--portal-accent)' }} />
            <h1 className="font-serif text-3xl font-medium">Request Received</h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
              Our Zari concierge team will reach out on WhatsApp shortly to finalize styling, music, and captions.
            </p>
            <Link
              href="/demo"
              className="zari-btn-primary mt-2 inline-flex min-h-[44px] items-center justify-center rounded-full border px-6 text-xs font-medium uppercase tracking-[0.16em]"
            >
              Explore Live Demos
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-5 rounded-2xl border p-6 sm:p-8"
            style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
          >
            <div className="text-center">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em]" style={{ color: 'var(--portal-accent)' }}>
                Done-For-You Studio
              </p>
              <h1 className="mt-1 font-serif text-3xl font-medium">Concierge Bundle Intake</h1>
              <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
                Share your event details and our team crafts, styles, and tests your complete interactive invitation.
              </p>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>Client Name *</span>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="min-h-[44px] rounded-lg border px-3 text-sm"
                style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>WhatsApp Number *</span>
              <input
                type="tel"
                required
                placeholder="+91 98XXXXXXXX"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="min-h-[44px] rounded-lg border px-3 text-sm"
                style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>Culture / Religion</span>
                <input
                  type="text"
                  value={religion}
                  onChange={(e) => setReligion(e.target.value)}
                  className="min-h-[44px] rounded-lg border px-3 text-sm"
                  style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>Event Type</span>
                <input
                  type="text"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="min-h-[44px] rounded-lg border px-3 text-sm"
                  style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>Target Date</span>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="min-h-[44px] rounded-lg border px-3 text-sm"
                  style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>Preferred Theme</span>
                <select
                  value={assignedTheme}
                  onChange={(e) => setAssignedTheme(e.target.value)}
                  className="min-h-[44px] rounded-lg border px-3 text-sm"
                  style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                >
                  {THEME_REGISTRY.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>Additional Notes</span>
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share functions, language preference, music, or styling ideas..."
                className="rounded-lg border px-3 py-2 text-sm"
                style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
              />
            </label>

            {errorMsg && <p className="text-xs text-red-500">{errorMsg}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="zari-btn-primary min-h-[48px] rounded-full border text-xs font-medium uppercase tracking-[0.18em] disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Concierge Request'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
