import { ImageResponse } from 'next/og';
import { getThemeConfig } from '@/lib/themes/registry';
import { resolveDemoEntry } from '@/lib/demos/showcase-demos';

export const runtime = 'nodejs';
export const alt = 'Zari Interactive Live Demo';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

function extractMonogram(names: string): string {
  const tokens = names
    .split(/[\s&,+]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0 && /^[A-Za-z]/.test(t));
  if (tokens.length >= 2) return `${tokens[0][0].toUpperCase()} & ${tokens[1][0].toUpperCase()}`;
  return (names.trim()[0] ?? 'Z').toUpperCase();
}

export default async function DemoOpenGraphImage({
  params,
}: {
  params: Promise<{ themeId: string }>;
}) {
  const { themeId } = await params;
  const resolved = resolveDemoEntry(themeId);
  const invitation = resolved?.bundle.invitation;
  const theme = getThemeConfig(resolved?.templateId ?? 'minimal-editorial');
  const { palette } = theme;
  const names = invitation?.hostNames ?? 'Zari Live Demo';
  const kicker = invitation?.eventCategory ?? 'Interactive Invitation';
  const city = resolved?.city ?? invitation?.greetingLine ?? 'zari.bloomlite.com';
  const firstEvent = invitation?.subEvents[0];
  const dateLabel = firstEvent?.dateIso ?? '';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: palette.surface,
          color: palette.ink,
          padding: '34px',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            border: `3px solid ${palette.accent}`,
            borderRadius: '18px',
            padding: '12px',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              border: `1px solid ${palette.accentSoft}`,
              borderRadius: '12px',
              padding: '44px 72px',
              position: 'relative',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                display: 'flex',
                fontSize: '18px',
                fontWeight: 600,
                letterSpacing: '6px',
                textTransform: 'uppercase',
                color: palette.accent,
                marginBottom: '20px',
              }}
            >
              {kicker}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '86px',
                height: '86px',
                borderRadius: '999px',
                border: `2px solid ${palette.accent}`,
                backgroundColor: palette.surfaceAlt,
                color: palette.accent,
                fontSize: '26px',
                fontWeight: 700,
                marginBottom: '20px',
              }}
            >
              {extractMonogram(names)}
            </div>

            <div
              style={{
                display: 'flex',
                fontSize: '68px',
                fontWeight: 700,
                lineHeight: 1.08,
                color: palette.ink,
                marginBottom: '16px',
              }}
            >
              {names}
            </div>

            <div
              style={{
                display: 'flex',
                width: '120px',
                height: '2px',
                backgroundColor: palette.accent,
                marginBottom: '20px',
              }}
            />

            <div
              style={{
                display: 'flex',
                gap: '14px',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {city && (
                <div
                  style={{
                    display: 'flex',
                    padding: '10px 22px',
                    borderRadius: '999px',
                    border: `1.5px solid ${palette.accent}`,
                    backgroundColor: palette.surfaceAlt,
                    color: palette.ink,
                    fontSize: '18px',
                    fontWeight: 600,
                  }}
                >
                  {city}
                </div>
              )}
              {dateLabel && (
                <div
                  style={{
                    display: 'flex',
                    padding: '10px 22px',
                    borderRadius: '999px',
                    border: `1px solid ${palette.accentSoft}`,
                    color: palette.inkMuted,
                    fontSize: '18px',
                  }}
                >
                  {dateLabel}
                </div>
              )}
            </div>

            <div
              style={{
                position: 'absolute',
                bottom: '22px',
                right: '30px',
                display: 'flex',
                fontSize: '14px',
                letterSpacing: '4px',
                textTransform: 'uppercase',
                color: palette.accent,
              }}
            >
              ZARI INVITES · LIVE DEMO
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
