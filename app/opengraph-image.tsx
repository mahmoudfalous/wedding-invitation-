import { ImageResponse } from 'next/og';

export const alt = 'ForeverInvites | Romantic Digital Wedding Invitations';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function Image() {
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
          backgroundColor: '#2b0b14',
          backgroundImage:
            'radial-gradient(circle at 50% 18%, rgba(227, 185, 116, 0.22) 0%, rgba(43, 11, 20, 0) 65%)',
          color: '#fbf4f1',
          position: 'relative',
          padding: '48px',
        }}
      >
        {/* Outer Double Gilded Frame */}
        <div
          style={{
            position: 'absolute',
            top: '24px',
            left: '24px',
            right: '24px',
            bottom: '24px',
            border: '1.5px solid rgba(227, 185, 116, 0.45)',
            borderRadius: '28px',
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '34px',
            left: '34px',
            right: '34px',
            bottom: '34px',
            border: '1px solid rgba(227, 185, 116, 0.2)',
            borderRadius: '22px',
            display: 'flex',
          }}
        />

        {/* Corner Ornaments */}
        <div style={{ position: 'absolute', top: '46px', left: '50px', fontSize: 18, color: '#e3b974', display: 'flex' }}>✦</div>
        <div style={{ position: 'absolute', top: '46px', right: '50px', fontSize: 18, color: '#e3b974', display: 'flex' }}>✦</div>
        <div style={{ position: 'absolute', bottom: '46px', left: '50px', fontSize: 18, color: '#e3b974', display: 'flex' }}>✦</div>
        <div style={{ position: 'absolute', bottom: '46px', right: '50px', fontSize: 18, color: '#e3b974', display: 'flex' }}>✦</div>

        {/* Eyebrow */}
        <div
          style={{
            fontSize: 16,
            letterSpacing: '0.38em',
            textTransform: 'uppercase',
            color: '#e3b974',
            marginBottom: '18px',
            display: 'flex',
          }}
        >
          COUTURE DIGITAL STATIONERY
        </div>

        {/* Brand Title */}
        <div
          style={{
            fontSize: 88,
            fontFamily: 'Georgia, serif',
            fontWeight: 400,
            color: '#fbf4f1',
            lineHeight: 1.05,
            marginBottom: '14px',
            display: 'flex',
          }}
        >
          ForeverInvites
        </div>

        {/* Poetic Subtitle */}
        <div
          style={{
            fontSize: 34,
            fontFamily: 'Georgia, serif',
            fontStyle: 'italic',
            color: '#e3b974',
            marginBottom: '34px',
            display: 'flex',
          }}
        >
          Tell Your Love Story
        </div>

        {/* Divider */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            marginBottom: '32px',
          }}
        >
          <div style={{ width: '90px', height: '1px', backgroundColor: 'rgba(227, 185, 116, 0.5)', display: 'flex' }} />
          <div style={{ fontSize: 18, color: '#e3b974', display: 'flex' }}>❦</div>
          <div style={{ width: '90px', height: '1px', backgroundColor: 'rgba(227, 185, 116, 0.5)', display: 'flex' }} />
        </div>

        {/* Feature Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '12px 30px',
            borderRadius: '9999px',
            border: '1px solid rgba(227, 185, 116, 0.4)',
            backgroundColor: 'rgba(61, 17, 30, 0.65)',
            fontSize: 18,
            color: '#f7e6df',
            letterSpacing: '0.06em',
          }}
        >
          26 Curated Themes  •  14 Opening Reveals  •  English & العربية
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
