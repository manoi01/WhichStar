import { Result } from '@/lib/types';

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1920;

// Deterministic star field so every captured image looks the same, not noisy.
const STARS = Array.from({ length: 60 }, (_, i) => ({
  left: `${(i * 53) % 100}%`,
  top: `${(i * 31) % 100}%`,
  size: 2 + (i % 4),
  opacity: 0.2 + ((i * 7) % 60) / 100,
}));

interface Props {
  result: Result;
}

export default function DownloadableResultCard({ result }: Props) {
  return (
    <div
      style={{
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        background: `radial-gradient(circle at 50% 30%, ${result.color}33, #0a0a1f 65%)`,
      }}
      className="relative flex flex-col items-center justify-center overflow-hidden text-center px-24"
    >
      {STARS.map((star, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white"
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            opacity: star.opacity,
          }}
        />
      ))}

      <span className="relative text-[260px] mb-12 leading-none">{result.icon}</span>
      <h2 className="relative font-serif text-8xl font-bold text-white mb-6">{result.name}</h2>
      <p
        className="relative font-sans text-5xl font-semibold mb-14"
        style={{ color: result.color }}
      >
        {result.subtitle}
      </p>
      <p className="relative font-sans text-3xl text-white/70 leading-relaxed max-w-[820px]">
        {result.description}
      </p>

      <p className="absolute bottom-16 font-sans text-2xl text-white/35 tracking-[0.3em]">
        WHICHSTAR.VERCEL.APP
      </p>
    </div>
  );
}
