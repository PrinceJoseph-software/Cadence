import { IntroSplash } from '@/components/landing/IntroSplash';
import { LandingPage } from '@/components/landing/LandingPage';
import { SITE_I18N } from '@/lib/behavior-engine/i18n-site';
import { HREFLANG, LOCALES, REPO_URL, isLocale, localePath, siteUrl } from '@/lib/site';

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang = isLocale(raw) ? raw : 'en';
  const seo = SITE_I18N[lang].seo;
  const origin = siteUrl();
  // Structured data: lets search engines show Cadence as a free web application.
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Cadence',
      url: origin + localePath(lang, '/'),
      description: seo.description,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any (web browser)',
      browserRequirements: 'Requires JavaScript',
      inLanguage: LOCALES.map((l) => HREFLANG[l]),
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      license: 'https://www.apache.org/licenses/LICENSE-2.0',
      codeRepository: REPO_URL,
      image: origin + '/og.png',
      author: { '@type': 'Person', name: 'PrinceJoseph', url: 'https://github.com/PrinceJoseph-software' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Cadence',
      url: origin + '/',
      inLanguage: HREFLANG[lang],
    },
  ];
  return (
    <>
      <script
        type="application/ld+json"
        // JSON.stringify output with "<" escaped cannot break out of the script element.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <IntroSplash />
      <LandingPage />
    </>
  );
}
