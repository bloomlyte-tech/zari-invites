import { ImageResponse } from 'next/og';
import { getThemeConfig } from '@/lib/themes/registry';
import { formatPrimaryEventSummary, loadPublishedInvitation } from '@/lib/invite/loadPublished';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const alt = 'Zari Interactive Digital Invitation';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

function isSafeHttpsUrl(url?: string): url is string {
  if (!url) return false;
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
}

function extractMonogram(names: string): string {
  const tokens = names
    .split(/[\s&,+]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0 && /^[A-Za-z]/.test(t));
  if (tokens.length >= 2) {
    return `${tokens[0][0].toUpperCase()} & ${tokens[1][0].toUpperCase()}`;
  }
  return (names.trim()[0] ?? 'Z').toUpperCase();
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const loaded = await loadPublishedInvitation(slug, { includeBlessings: false });

  // Safe archival ivory + burnished gold fallback card if missing or DB unavailable
  if (!loaded) {
    return new ImageResponse(
      (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#FAF6F0',
            padding: '36px',
            color: '#1F1B16',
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
              border: '3px solid #C8A24A',
              borderRadius: '16px',
              padding: '24px',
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
                border: '1px solid rgba(200, 162, 74, 0.55)',
                borderRadius: '10px',
                gap: '16px',
              }}
            >
              <div
                style={{
                  fontSize: '20px',
                  letterSpacing: '8px',
                  textTransform: 'uppercase',
                  color: '#855E14',
                }}
              >
                ZARI INVITES
              </div>
              <div
                style={{
                  fontSize: '64px',
                  fontWeight: 700,
                  color: '#1F1B16',
                  textAlign: 'center',
                }}
              >
                You Are Warmly Invited
              </div>
              <div
                style={{
                  fontSize: '22px',
                  color: '#6A5F52',
                }}
              >
                Interactive Digital Invitations · zari.bloomlite.com
              </div>
            </div>
          </div>
        </div>
      ),
      { ...size }
    );
  }

  const { invitation } = loaded;
  const theme = getThemeConfig(invitation.themeId);
  const { palette } = theme;
  const { dateLabel, venueLabel } = formatPrimaryEventSummary(invitation);

  const showHeroPhoto =
    !invitation.photoOptionalMode && isSafeHttpsUrl(invitation.heroImageUrl);
  const monogram = extractMonogram(invitation.hostNames);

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
          padding: '32px',
          position: 'relative',
        }}
      >
        {/* Outer Antique Gold Border */}
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            border: `3px solid ${palette.accent}`,
            borderRadius: '18px',
            padding: '12px',
            backgroundColor: palette.surface,
          }}
        >
          {/* Inner Delicate Gold Frame */}
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: showHeroPhoto ? 'space-between' : 'center',
              border: `1px solid ${palette.accentSoft}`,
              borderRadius: '12px',
              padding: showHeroPhoto ? '48px 56px' : '48px 80px',
              position: 'relative',
            }}
          >
            {/* Left / Center Text Column */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: showHeroPhoto ? 'flex-start' : 'center',
                justifyContent: 'center',
                width: showHeroPhoto ? '62%' : '100%',
                textAlign: showHeroPhoto ? 'left' : 'center',
              }}
            >
              {/* Event Category Kicker */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: '18px',
                  fontWeight: 600,
                  letterSpacing: '5px',
                  textTransform: 'uppercase',
                  color: palette.accent,
                  marginBottom: '18px',
                }}
              >
                {invitation.eventCategory}
              </div>

              {/* Monogram Badge when no photo */}
              {!showHeroPhoto && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '88px',
                    height: '88px',
                    borderRadius: '999px',
                    border: `2px solid ${palette.accent}`,
                    backgroundColor: palette.surfaceAlt,
                    color: palette.accent,
                    fontSize: '26px',
                    fontWeight: 700,
                    marginBottom: '22px',
                  }}
                >
                  {monogram}
                </div>
              )}

              {/* Host / Couple Names */}
              <div
                style={{
                  display: 'flex',
                  fontSize: invitation.hostNames.length > 26 ? '54px' : '68px',
                  fontWeight: 700,
                  lineHeight: 1.08,
                  color: palette.ink,
                  marginBottom: '18px',
                }}
              >
                {invitation.hostNames}
              </div>

              {/* Decorative Divider */}
              <div
                style={{
                  display: 'flex',
                  width: '120px',
                  height: '2px',
                  backgroundColor: palette.accent,
                  marginBottom: '20px',
                }}
              />

              {/* Headline */}
              <div
                style={{
                  display: 'flex',
                  fontSize: '24px',
                  lineHeight: 1.38,
                  color: palette.inkMuted,
                  maxWidth: showHeroPhoto ? '580px' : '820px',
                  marginBottom: '26px',
                }}
              >
                {invitation.headline.slice(0, 120)}
              </div>

              {/* Date & Venue Pills */}
              {(dateLabel || venueLabel) && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: showHeroPhoto ? 'flex-start' : 'center',
                    gap: '14px',
                  }}
                >
                  {dateLabel && (
                    <div
                      style={{
                        display: 'flex',
                        padding: '10px 20px',
                        borderRadius: '999px',
                        border: `1.5px solid ${palette.accent}`,
                        backgroundColor: palette.surfaceAlt,
                        color: palette.ink,
                        fontSize: '18px',
                        fontWeight: 600,
                      }}
                    >
                      {dateLabel}
                    </div>
                  )}
                  {venueLabel && (
                    <div
                      style={{
                        display: 'flex',
                        padding: '10px 20px',
                        borderRadius: '999px',
                        border: `1px solid ${palette.accentSoft}`,
                        color: palette.inkMuted,
                        fontSize: '18px',
                      }}
                    >
                      {venueLabel.slice(0, 44)}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Optional Rounded Hero Photo */}
            {showHeroPhoto && (
              <div
                style={{
                  display: 'flex',
                  width: '320px',
                  height: '420px',
                  borderRadius: '160px 160px 18px 18px',
                  overflow: 'hidden',
                  border: `3px solid ${palette.accent}`,
                  backgroundColor: palette.surfaceAlt,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={invitation.heroImageUrl}
                  alt={invitation.hostNames}
                  width={320}
                  height={420}
                  style={{
                    width: '320px',
                    height: '420px',
                    objectFit: 'cover',
                  }}
                />
              </div>
            )}

            {/* Subtle Free-Tier Watermark Badge */}
            {invitation.watermarkEnabled && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '20px',
                  right: '28px',
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: '14px',
                  letterSpacing: '2.5px',
                  textTransform: 'uppercase',
                  color: palette.inkMuted,
                }}
              >
                Crafted with Zari
              </div>
            )}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
