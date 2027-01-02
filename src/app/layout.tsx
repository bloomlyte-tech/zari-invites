import type { Metadata, Viewport } from 'next';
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
import { TemplateLikeProvider } from '@/components/themes/TemplateLikeContext';
import { PwaRegister } from '@/components/pwa/PwaRegister';
import { InstallAppBanner } from '@/components/pwa/InstallAppBanner';
import { BackNavigationGuard } from '@/components/pwa/BackNavigationGuard';
import { AppLaunchSplash } from '@/components/brand/AppLaunchSplash';
import { getSiteUrl } from '@/lib/siteUrl';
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

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF7F2' },
    { media: '(prefers-color-scheme: dark)', color: '#0B0B0C' },
  ],
};

export const metadata: Metadata = {
  title: 'Zari — Every Celebration, Woven in Gold.',
  description:
    'Every Celebration, Woven in Gold. Interactive multicultural digital invitations crafted by Bloomlite Technologies for every tradition, timezone, and celebration.',
  metadataBase: new URL(getSiteUrl()),
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Zari',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png?v=2', sizes: '192x192', type: 'image/png' },
      { url: '/brand/zari-favicon.png?v=2', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png?v=2',
  },
};

/**
 * Synchronous pre-paint theme resolver (CR-42A):
 * First visit defaults by local system clock (08:00–17:59 light, 18:00–07:59 dark);
 * explicit user toggle stored in localStorage('zari_theme_mode') always wins.
 */
const THEME_BOOT_SCRIPT = `(function(){try{var k=localStorage.getItem('zari_theme_mode');var h=new Date().getHours();var m=(k==='light'||k==='dark')?k:(h>=8&&h<18?'light':'dark');var d=document.documentElement;d.dataset.theme=m;d.dataset.portalTheme=m;d.classList.toggle('dark',m==='dark');}catch(e){}})();`;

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
    <html
      lang="en"
      dir="ltr"
      data-script="latin"
      data-portal-theme="dark"
      data-theme="dark"
      className={`dark ${fontVars}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-[100dvh] bg-[var(--bg-canvas)] font-sans text-[var(--text-primary)] antialiased">
        <ThemeProvider>
          <LanguageProvider>
            <TemplateLikeProvider>
              <PwaRegister />
              <AppLaunchSplash />
              {children}
              <InstallAppBanner />
              <BackNavigationGuard />
            </TemplateLikeProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
