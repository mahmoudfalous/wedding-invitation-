import { ImageResponse } from 'next/og';

export const alt = 'ForeverInvites | Romantic Digital Wedding Invitations';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

function StarSvg({ color }: { color: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={color}>
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
    </svg>
  );
}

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

        {/* Corner SVG Stars */}
        <div style={{ position: 'absolute', top: '46px', left: '50px', display: 'flex' }}>
          <StarSvg color="#e3b974" />
        </div>
        <div style={{ position: 'absolute', top: '46px', right: '50px', display: 'flex' }}>
          <StarSvg color="#e3b974" />
        </div>
        <div style={{ position: 'absolute', bottom: '46px', left: '50px', display: 'flex' }}>
          <StarSvg color="#e3b974" />
        </div>
        <div style={{ position: 'absolute', bottom: '46px', right: '50px', display: 'flex' }}>
          <StarSvg color="#e3b974" />
        </div>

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

        {/* Divider with SVG Heart */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            marginBottom: '32px',
          }}
        >
          <div style={{ width: '90px', height: '1px', backgroundColor: 'rgba(227, 185, 116, 0.5)', display: 'flex' }} />
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#e3b974">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          <div style={{ width: '90px', height: '1px', backgroundColor: 'rgba(227, 185, 116, 0.5)', display: 'flex' }} />
        </div>

        {/* Feature Pill (pure ASCII Latin for Satori safety) */}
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
          26 Curated Themes  |  14 Opening Reveals  |  English & Arabic
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
