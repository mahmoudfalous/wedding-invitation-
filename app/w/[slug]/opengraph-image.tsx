import { ImageResponse } from 'next/og';
import { supabase } from '@/app/lib/supabase';
import { WEDDING_THEMES } from '@/app/constants/themes';
import { formatLocalizedDate, hasArabic } from '@/app/lib/i18n';

export const alt = 'Wedding Invitation Card';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

interface Props {
  params: Promise<{ slug: string }>;
}

function StarSvg({ color }: { color: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={color}>
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
    </svg>
  );
}

export default async function Image({ params }: Props) {
  const { slug } = await params;

  const { data: wedding } = await supabase
    .from('weddings')
    .select('partner_one, partner_two, wedding_date, location, theme, type, card_image_url')
    .eq('slug', slug)
    .single();

  if (!wedding) {
    return new ImageResponse(
      (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#faf4ea',
            color: '#3d2f24',
            fontFamily: 'Georgia, serif',
          }}
        >
          <div style={{ fontSize: 56, marginBottom: 12, display: 'flex' }}>ForeverInvites</div>
          <div style={{ fontSize: 24, fontStyle: 'italic', color: '#b89158', display: 'flex' }}>
            Bespoke Digital Wedding Invitations
          </div>
        </div>
      ),
      { ...size }
    );
  }

  const [themeKey] = (wedding.theme || '').split(':');
  const theme = WEDDING_THEMES[themeKey] || WEDDING_THEMES.champagne;
  const textColor = theme.isDark ? '#f8f4ee' : '#261e19';
  const mutedColor = theme.isDark ? 'rgba(248, 244, 238, 0.72)' : 'rgba(38, 30, 25, 0.68)';

  const isEngagement = wedding.type === 'engagement';
  const formattedEnDate = formatLocalizedDate(wedding.wedding_date, 'en');
  const hasAnyArabic = hasArabic(
    `${wedding.partner_one || ''} ${wedding.partner_two || ''} ${wedding.location || ''}`
  );

  // If the couple has a pre-rendered keepsake PNG card (especially Arabic / Mixed),
  // showcase it inside a luxury 1200x630 theme-matched frame so Satori never hits Arabic GSUB errors.
  if (wedding.card_image_url) {
    return new ImageResponse(
      (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '56px',
            backgroundColor: theme.bgHex,
            backgroundImage: `radial-gradient(circle at 30% 20%, ${theme.accentHex}29 0%, transparent 65%)`,
            color: textColor,
            position: 'relative',
            padding: '44px 64px',
            fontFamily: 'Georgia, serif',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '20px',
              left: '20px',
              right: '20px',
              bottom: '20px',
              border: `1.5px solid ${theme.accentHex}55`,
              borderRadius: '24px',
              display: 'flex',
            }}
          />

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              justifyContent: 'center',
              maxWidth: '500px',
              gap: '16px',
            }}
          >
            <div
              style={{
                fontSize: 15,
                letterSpacing: '0.3em',
                color: theme.accentHex,
                display: 'flex',
              }}
            >
              {isEngagement ? 'ENGAGEMENT INVITATION' : 'WEDDING INVITATION'}
            </div>
            <div
              style={{
                fontSize: 48,
                lineHeight: 1.15,
                color: textColor,
                display: 'flex',
              }}
            >
              {isEngagement ? 'A Promise of Forever' : 'Forever Begins Here'}
            </div>
            <div
              style={{
                fontSize: 22,
                fontStyle: 'italic',
                color: mutedColor,
                display: 'flex',
              }}
            >
              {formattedEnDate}
            </div>
            <div
              style={{
                marginTop: '12px',
                fontSize: 13,
                letterSpacing: '0.26em',
                color: theme.accentHex,
                display: 'flex',
              }}
            >
              FOREVERINVITES | SAVE THE DATE
            </div>
          </div>

          <img
            src={wedding.card_image_url}
            alt="Invitation Card"
            style={{
              height: '510px',
              width: '390px',
              objectFit: 'contain',
              borderRadius: '22px',
              border: `2px solid ${theme.accentHex}66`,
            }}
          />
        </div>
      ),
      { ...size }
    );
  }

  const displayP1 = hasArabic(wedding.partner_one) ? 'Our Special Day' : wedding.partner_one;
  const displayP2 = hasArabic(wedding.partner_two) ? 'With Love' : wedding.partner_two;
  const displayLocation = hasArabic(wedding.location) ? '' : wedding.location;

  const headerLabel = isEngagement
    ? 'THE ENGAGEMENT CELEBRATION OF'
    : 'THE WEDDING CELEBRATION OF';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: theme.bgHex,
          backgroundImage: `radial-gradient(circle at 50% 20%, ${theme.accentHex}29 0%, transparent 65%)`,
          color: textColor,
          position: 'relative',
          padding: '54px 72px',
          fontFamily: 'Georgia, serif',
        }}
      >
        {/* Outer & Inner Double Frames */}
        <div
          style={{
            position: 'absolute',
            top: '22px',
            left: '22px',
            right: '22px',
            bottom: '22px',
            border: `1.5px solid ${theme.accentHex}66`,
            borderRadius: '26px',
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '32px',
            left: '32px',
            right: '32px',
            bottom: '32px',
            border: `1px solid ${theme.borderHex}`,
            borderRadius: '20px',
            display: 'flex',
          }}
        />

        {/* Corner SVG Stars */}
        <div style={{ position: 'absolute', top: '44px', left: '48px', display: 'flex' }}>
          <StarSvg color={theme.accentHex} />
        </div>
        <div style={{ position: 'absolute', top: '44px', right: '48px', display: 'flex' }}>
          <StarSvg color={theme.accentHex} />
        </div>
        <div style={{ position: 'absolute', bottom: '44px', left: '48px', display: 'flex' }}>
          <StarSvg color={theme.accentHex} />
        </div>
        <div style={{ position: 'absolute', bottom: '44px', right: '48px', display: 'flex' }}>
          <StarSvg color={theme.accentHex} />
        </div>

        {/* Header */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '10px',
            marginTop: '6px',
          }}
        >
          <div
            style={{
              fontSize: 15,
              letterSpacing: '0.32em',
              color: theme.accentHex,
              display: 'flex',
            }}
          >
            {headerLabel}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '64px', height: '1px', backgroundColor: `${theme.accentHex}66`, display: 'flex' }} />
            <svg width="16" height="16" viewBox="0 0 24 24" fill={theme.accentHex}>
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <div style={{ width: '64px', height: '1px', backgroundColor: `${theme.accentHex}66`, display: 'flex' }} />
          </div>
        </div>

        {/* Couple Names */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            gap: '8px',
            maxWidth: '960px',
          }}
        >
          {hasAnyArabic ? (
            <div style={{ fontSize: 56, lineHeight: 1.15, color: textColor, display: 'flex' }}>
              {isEngagement ? 'Engagement Celebration' : 'Wedding Celebration'}
            </div>
          ) : (
            <>
              <div style={{ fontSize: 66, lineHeight: 1.15, color: textColor, display: 'flex' }}>
                {displayP1}
              </div>
              <div style={{ fontSize: 34, fontStyle: 'italic', color: theme.accentHex, display: 'flex' }}>
                &
              </div>
              <div style={{ fontSize: 66, lineHeight: 1.15, color: textColor, display: 'flex' }}>
                {displayP2}
              </div>
            </>
          )}
        </div>

        {/* Date, Venue & Footer */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '10px',
            width: '100%',
            paddingTop: '18px',
            borderTop: `1px solid ${theme.accentHex}38`,
          }}
        >
          <div style={{ fontSize: 22, color: textColor, display: 'flex' }}>
            {formattedEnDate}
          </div>

          {displayLocation && (
            <div style={{ fontSize: 18, color: mutedColor, display: 'flex' }}>
              {displayLocation}
            </div>
          )}

          <div
            style={{
              fontSize: 12,
              letterSpacing: '0.28em',
              color: theme.accentHex,
              opacity: 0.75,
              marginTop: '4px',
              display: 'flex',
            }}
          >
            FOREVERINVITES | SAVE THE DATE
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
