import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import { AppProviders } from '@/components/providers/AppProviders';
import { ServiceWorkerRegistration } from '@/components/pwa/ServiceWorkerRegistration';
import { SITE_I18N } from '@/lib/behavior-engine/i18n-site';
import { HREFLANG, LOCALES, OG_LOCALE, isLocale, languageAlternates, localePath, siteUrl } from '@/lib/site';
import { loadLocaleBundle } from '@/lib/i18n/load';
import '../globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
  // Headlines: preloaded so the large hero text does not shift when the font arrives.
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
  // Body text: preloaded so paragraphs do not re-wrap (layout shift) when the font arrives.
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
  // Code and numbers only: loaded on use, so it does not compete with the first paint.
  preload: false,
});

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const seo = SITE_I18N[lang].seo;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: seo.title, template: '%s · Cadence' },
    description: seo.description,
    applicationName: 'Cadence',
    authors: [{ name: 'PrinceJoseph-software', url: 'https://github.com/PrinceJoseph-software' }],
    keywords: [
      'Cadence',
      'conversation analysis',
      'chat analyzer',
      'emotion detection',
      'sentiment analysis',
      'WhatsApp chat analyzer',
      'group chat analysis',
      'reply suggestions',
    ],
    alternates: { canonical: localePath(lang, '/'), languages: languageAlternates('/') },
    openGraph: {
      type: 'website',
      siteName: 'Cadence',
      title: seo.title,
      description: seo.description,
      url: localePath(lang, '/'),
      locale: OG_LOCALE[lang],
      alternateLocale: LOCALES.filter((l) => l !== lang).map((l) => OG_LOCALE[l]),
      images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Cadence' }],
    },
    twitter: { card: 'summary_large_image', title: seo.title, description: seo.description, images: ['/og.png'] },
    appleWebApp: { capable: true, title: 'Cadence', statusBarStyle: 'default' },
    formatDetection: { telephone: false },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: '#0F172A',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  // Only this language's text is sent to the browser (see lib/i18n/bundle.ts).
  const bundle = await loadLocaleBundle(lang);
  return (
    <html
      suppressHydrationWarning
      lang={HREFLANG[lang]}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#F6F7F9] text-slate-950 font-sans antialiased selection:bg-blue-100 selection:text-blue-950"
      >
        <AppProviders language={lang} bundle={bundle}>{children}</AppProviders>
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
