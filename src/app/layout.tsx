import type { Metadata } from 'next';
import { Cormorant_Garamond, Montserrat } from 'next/font/google';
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
  return (
    <html lang="en" className={`${cormorant.variable} ${montserrat.variable}`}>
      <body className="min-h-dvh bg-[#0B0B0C] text-[#FAF6F0] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
