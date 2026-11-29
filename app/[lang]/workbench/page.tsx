import type { Metadata } from 'next';
import { BehaviorWorkbench } from '@/components/behavior-engine/BehaviorWorkbench';
import { SITE_I18N } from '@/lib/behavior-engine/i18n-site';
import { isLocale, languageAlternates, localePath } from '@/lib/site';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const seo = SITE_I18N[lang].seo;
  return {
    title: { absolute: seo.workbenchTitle },
    description: seo.workbenchDescription,
    alternates: { canonical: localePath(lang, '/workbench'), languages: languageAlternates('/workbench') },
    openGraph: { title: seo.workbenchTitle, description: seo.workbenchDescription, url: localePath(lang, '/workbench') },
  };
}

export default function WorkbenchPage() {
  return <BehaviorWorkbench />;
}
