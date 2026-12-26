import type { Metadata } from 'next';
import { MotionProvider } from '@/components/motion/MotionProvider';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'KIRANI | Pramuka SMKN 1 Soreang: Ambalan Ki Hajar Dewantara & R.A Kartini',
    template: '%s | Pramuka SMKN 1 Soreang',
  },
  description:
    'Portal informasi resmi Gerakan Pramuka Pangkalan SMKN 1 Soreang, Gudep 04.105 - 04.106, Ambalan Ki Hajar Dewantara & R.A Kartini: profil ambalan, struktur pengurus, buletin berita, galeri, dan jadwal kegiatan.',
  icons: {
    icon: '/images/kirani-color.png',
    shortcut: '/images/kirani-color.png',
    apple: '/images/kirani-color.png',
  },
};

const themeInitScript = `
(function() {
  try {
    if (localStorage.getItem('kirani-theme') === 'light') {
      document.documentElement.dataset.theme = 'light';
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[var(--page)] text-[var(--page-ink)] font-sans transition-colors duration-300">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
