import { ImageResponse } from 'next/og';
import { StarType } from '@/lib/types';
import { results } from '@/lib/results';
import { loadOgFonts, ogStars, OG_SIZE } from '@/lib/og';

const STAR_TYPES: StarType[] = ['meteor', 'nebula', 'planet', 'sun'];

export const alt = 'WhichStar - ผลลัพธ์ของคุณ';
export const size = OG_SIZE;
export const contentType = 'image/png';

export function generateStaticParams() {
  return STAR_TYPES.map((type) => ({ type }));
}

type Props = { params: Promise<{ type: string }> };

export default async function Image({ params }: Props) {
  const { type } = await params;
  const result = results[type as StarType];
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
          backgroundImage: `linear-gradient(160deg, #000000 0%, ${result.color}33 100%)`,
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
        <div style={{ fontSize: 150, display: 'flex' }}>{result.icon}</div>
        <div style={{ fontSize: 64, fontWeight: 700, color: '#ffffff', marginTop: 20, display: 'flex' }}>
          {result.name}
        </div>
        <div style={{ fontSize: 32, color: result.color, marginTop: 10, display: 'flex' }}>
          {result.subtitle}
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 44,
            fontSize: 26,
            color: 'rgba(255,255,255,0.5)',
            display: 'flex',
          }}
        >
          whichstar.vercel.app
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts }
  );
}
