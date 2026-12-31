import type { Metadata } from 'next';
import {
  Cormorant_Garamond,
  Montserrat,
  Noto_Nastaliq_Urdu,
  Noto_Serif_Devanagari,
  Noto_Serif_Kannada,
  Noto_Serif_Tamil,
  Noto_Serif_Telugu,
} from 'next/font/google';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { LanguageProvider } from '@/components/providers/LanguageProvider';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-montserrat',
  display: 'swap',
});

const notoDevanagari = Noto_Serif_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '600'],
  variable: '--font-noto-devanagari',
  display: 'swap',
  preload: false,
});

const notoUrdu = Noto_Nastaliq_Urdu({
  subsets: ['arabic'],
  weight: ['400', '600'],
  variable: '--font-noto-urdu',
  display: 'swap',
  preload: false,
});

const notoKannada = Noto_Serif_Kannada({
  subsets: ['kannada'],
  weight: ['400', '600'],
  variable: '--font-noto-kannada',
  display: 'swap',
  preload: false,
});

const notoTamil = Noto_Serif_Tamil({
  subsets: ['tamil'],
  weight: ['400', '600'],
  variable: '--font-noto-tamil',
  display: 'swap',
  preload: false,
});

const notoTelugu = Noto_Serif_Telugu({
  subsets: ['telugu'],
  weight: ['400', '600'],
  variable: '--font-noto-telugu',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  title: 'Zari — Interactive Digital Invitations',
  description:
    'Interactive multicultural digital invitations crafted by Bloomlite Technologies for every tradition, timezone, and celebration.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://zari.bloomlite.com'),
  icons: {
    icon: '/brand/zari-favicon.png',
    apple: '/brand/zari-favicon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const fontVars = [
    cormorant.variable,
    montserrat.variable,
    notoDevanagari.variable,
    notoUrdu.variable,
    notoKannada.variable,
    notoTamil.variable,
    notoTelugu.variable,
  ].join(' ');

  return (
    <html lang="en" dir="ltr" data-script="latin" data-portal-theme="dark" className={fontVars} suppressHydrationWarning>
      <body className="min-h-[100dvh] font-sans antialiased">
        <ThemeProvider>
          <LanguageProvider>{children}</LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
