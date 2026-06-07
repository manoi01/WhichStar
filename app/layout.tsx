import type { Metadata, Viewport } from 'next';
import { Noto_Sans_Thai, Noto_Serif_Thai } from 'next/font/google';
import './globals.css';

const notoSansThai = Noto_Sans_Thai({
  variable: '--font-noto-sans-thai',
  subsets: ['thai'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const notoSerifThai = Noto_Serif_Thai({
  variable: '--font-noto-serif-thai',
  subsets: ['thai'],
  weight: ['400', '600', '700'],
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0a0a1f',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://whichstar.vercel.app'),
  title: 'WhichStar - คุณคือดาวดวงไหน?',
  description: 'ค้นพบจุดแข็งที่ซ่อนอยู่ในตัวคุณผ่านการเดินทางในจักรวาล',
  openGraph: {
    title: 'WhichStar - คุณคือดาวดวงไหน?',
    description: 'ค้นพบดาวที่ซ่อนอยู่ในตัวคุณ ✨',
    type: 'website',
    locale: 'th_TH',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WhichStar - คุณคือดาวดวงไหน?',
    description: 'ค้นพบดาวที่ซ่อนอยู่ในตัวคุณ',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${notoSansThai.variable} ${notoSerifThai.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
