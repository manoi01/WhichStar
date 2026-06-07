import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StarType } from '@/lib/types';
import { results } from '@/lib/results';
import StarsBackground from '@/components/StarsBackground';

const STAR_TYPES: StarType[] = ['meteor', 'nebula', 'planet', 'sun'];

function isStarType(value: string): value is StarType {
  return (STAR_TYPES as string[]).includes(value);
}

type Props = { params: Promise<{ type: string }> };

export function generateStaticParams() {
  return STAR_TYPES.map((type) => ({ type }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type } = await params;
  if (!isStarType(type)) return {};
  const result = results[type];
  return {
    title: `${result.name} — WhichStar`,
    description: result.description,
    openGraph: {
      title: `${result.name} — WhichStar`,
      description: result.description,
    },
  };
}

export default async function ResultPreviewPage({ params }: Props) {
  const { type } = await params;
  if (!isStarType(type)) notFound();
  const result = results[type];

  return (
    <main className="relative min-h-screen bg-cosmic overflow-hidden">
      <StarsBackground />
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="text-7xl mb-4" role="img" aria-label={result.name}>
          {result.icon}
        </div>
        <h1 className="font-serif text-3xl font-bold text-white mb-1">{result.name}</h1>
        <p
          className="font-sans text-base font-semibold mb-6"
          style={{ color: result.color }}
        >
          {result.subtitle}
        </p>
        <p className="font-sans text-sm text-white/80 leading-relaxed max-w-sm mb-10">
          {result.description}
        </p>
        <Link
          href="/"
          className="min-h-[44px] inline-flex items-center px-8 py-3 bg-white/10 border border-white/25 rounded-full text-white font-sans font-medium text-base hover:bg-white/18 active:bg-white/25 transition-colors backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a1f]"
        >
          ทำแบบทดสอบของคุณเอง ✨
        </Link>
      </div>
    </main>
  );
}
