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

export default async function Image({ params }: Props) {
  const { slug } = await params;

  const { data: wedding } = await supabase
    .from('weddings')
    .select('partner_one, partner_two, wedding_date, location, theme, type')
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

  const isAr = hasArabic(`${wedding.partner_one || ''} ${wedding.partner_two || ''} ${wedding.location || ''}`);
  const isEngagement = wedding.type === 'engagement';
  const formattedDate = formatLocalizedDate(wedding.wedding_date, isAr ? 'ar' : 'en');
  const connector = isAr ? 'و' : '&';

  const headerLabel = isAr
    ? isEngagement
      ? 'دعوة حفل خطوبة'
      : 'دعوة حفل زفاف'
    : isEngagement
    ? 'THE ENGAGEMENT CELEBRATION OF'
    : 'THE WEDDING CELEBRATION OF';

  const footerLabel = isAr ? 'فورايفر إنفايتس • احفظوا الموعد' : 'FOREVERINVITES • SAVE THE DATE';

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

        {/* Corner Stars */}
        <div style={{ position: 'absolute', top: '44px', left: '48px', fontSize: 16, color: theme.accentHex, display: 'flex' }}>✦</div>
        <div style={{ position: 'absolute', top: '44px', right: '48px', fontSize: 16, color: theme.accentHex, display: 'flex' }}>✦</div>
        <div style={{ position: 'absolute', bottom: '44px', left: '48px', fontSize: 16, color: theme.accentHex, display: 'flex' }}>✦</div>
        <div style={{ position: 'absolute', bottom: '44px', right: '48px', fontSize: 16, color: theme.accentHex, display: 'flex' }}>✦</div>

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
              fontSize: isAr ? 22 : 15,
              letterSpacing: isAr ? '0px' : '0.32em',
              color: theme.accentHex,
              display: 'flex',
            }}
          >
            {headerLabel}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '64px', height: '1px', backgroundColor: `${theme.accentHex}66`, display: 'flex' }} />
            <div style={{ fontSize: 15, color: theme.accentHex, display: 'flex' }}>❦</div>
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
          <div
            style={{
              fontSize: 66,
              lineHeight: 1.15,
              color: textColor,
              display: 'flex',
            }}
          >
            {wedding.partner_one}
          </div>
          <div
            style={{
              fontSize: 34,
              fontStyle: isAr ? 'normal' : 'italic',
              color: theme.accentHex,
              display: 'flex',
            }}
          >
            {connector}
          </div>
          <div
            style={{
              fontSize: 66,
              lineHeight: 1.15,
              color: textColor,
              display: 'flex',
            }}
          >
            {wedding.partner_two}
          </div>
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
          <div
            style={{
              fontSize: 22,
              color: textColor,
              display: 'flex',
            }}
          >
            {formattedDate}
          </div>

          {wedding.location && (
            <div
              style={{
                fontSize: 18,
                color: mutedColor,
                display: 'flex',
              }}
            >
              {wedding.location}
            </div>
          )}

          <div
            style={{
              fontSize: 12,
              letterSpacing: isAr ? '0px' : '0.28em',
              color: theme.accentHex,
              opacity: 0.75,
              marginTop: '4px',
              display: 'flex',
            }}
          >
            {footerLabel}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
