import { ImageResponse } from 'next/og';
import { loadOgFonts, ogStars, OG_SIZE } from '@/lib/og';

export const alt = 'WhichStar - คุณคือดาวดวงไหน?';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default async function Image() {
  const fonts = await loadOgFonts();

  return new ImageResponse(
    (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundImage: 'linear-gradient(135deg, #0a0a1f 0%, #1a1535 100%)',
          fontFamily: 'Noto Sans Thai',
        }}
      >
        {ogStars.map((star, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              borderRadius: 9999,
              background: '#ffffff',
              opacity: star.opacity,
            }}
          />
        ))}
        <div style={{ fontSize: 110, display: 'flex' }}>✨</div>
        <div style={{ fontSize: 88, fontWeight: 700, color: '#ffffff', marginTop: 8, display: 'flex' }}>
          WhichStar
        </div>
        <div style={{ fontSize: 34, color: 'rgba(255,255,255,0.65)', marginTop: 14, display: 'flex' }}>
          คุณคือดาวดวงไหน?
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts }
  );
}
