import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const OG_SIZE = { width: 1200, height: 630 };

export async function loadOgFonts() {
  const dir = join(process.cwd(), 'assets/fonts');
  const [regular, bold] = await Promise.all([
    readFile(join(dir, 'NotoSansThai-Regular.ttf')),
    readFile(join(dir, 'NotoSansThai-Bold.ttf')),
  ]);
  return [
    { name: 'Noto Sans Thai', data: regular, weight: 400 as const, style: 'normal' as const },
    { name: 'Noto Sans Thai', data: bold, weight: 700 as const, style: 'normal' as const },
  ];
}

// Fixed star field for static OG renders — deterministic so the image stays
// stable across requests/builds instead of looking like random noise each time.
export const ogStars = Array.from({ length: 50 }, (_, i) => ({
  left: `${(i * 53) % 100}%`,
  top: `${(i * 31) % 100}%`,
  size: 1 + (i % 3),
  opacity: 0.25 + ((i * 7) % 60) / 100,
}));
