import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy } from '@/proxy';
import { LOCALES, languageAlternates, localePath, splitLocale } from '@/lib/site';
import { sitemapEntries, sitemapXml } from '@/lib/sitemap';
import manifest from '@/app/manifest';

describe('language paths', () => {
  it('serves English at the root and other languages under their code', () => {
    expect(localePath('en', '/')).toBe('/');
    expect(localePath('en', '/workbench')).toBe('/workbench');
    expect(localePath('ja', '/')).toBe('/ja');
    expect(localePath('ar', '/workbench')).toBe('/ar/workbench');
  });

  it('splits a public path back into language and remainder', () => {
    expect(splitLocale('/')).toEqual({ lang: 'en', rest: '/' });
    expect(splitLocale('/workbench')).toEqual({ lang: 'en', rest: '/workbench' });
    expect(splitLocale('/ko')).toEqual({ lang: 'ko', rest: '/' });
    expect(splitLocale('/zh/workbench')).toEqual({ lang: 'zh', rest: '/workbench' });
    for (const lang of LOCALES) expect(splitLocale(localePath(lang, '/workbench'))).toEqual({ lang, rest: '/workbench' });
  });

  it('lists every language plus x-default as alternates', () => {
    const alts = languageAlternates('/workbench');
    expect(Object.keys(alts)).toHaveLength(LOCALES.length + 1);
    expect(alts['x-default']).toBe('/workbench');
    expect(alts['zh-Hans']).toBe('/zh/workbench');
  });
});

describe('proxy', () => {
  const run = (path: string) => proxy(new NextRequest(new URL(path, 'https://cadence.example')));

  it('rewrites English pages to the internal /en tree', () => {
    const res = run('/workbench');
    expect(res.headers.get('x-middleware-rewrite')).toBe('https://cadence.example/en/workbench');
    expect(run('/').headers.get('x-middleware-rewrite')).toBe('https://cadence.example/en');
  });

  it('redirects /en URLs to their single public form', () => {
    const res = run('/en/workbench?x=1');
    expect(res.status).toBe(308);
    expect(res.headers.get('location')).toBe('https://cadence.example/workbench?x=1');
  });

  it('passes other languages through untouched', () => {
    const res = run('/fr/workbench');
    expect(res.headers.get('x-middleware-rewrite')).toBeNull();
    expect(res.headers.get('location')).toBeNull();
  });
});

describe('search and install metadata', () => {
  it('sitemap has every language of every page with hreflang alternates', () => {
    const entries = sitemapEntries();
    expect(entries.filter((e) => e.alternates)).toHaveLength(LOCALES.length * 2);
    expect(entries.some((e) => e.url.endsWith('/privacy'))).toBe(true);
    const xml = sitemapXml();
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset')).toBe(true);
    expect(xml.match(/<url>/g)).toHaveLength(entries.length);
    expect(xml).toContain('hreflang="zh-Hans"');
  });

  it('manifest is installable: name, start URL, standalone display, 192 and 512 icons, maskable icon', () => {
    const m = manifest();
    expect(m.name && m.short_name && m.start_url).toBeTruthy();
    expect(m.display).toBe('standalone');
    const sizes = (m.icons ?? []).map((i) => i.sizes);
    expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
    expect((m.icons ?? []).some((i) => i.purpose === 'maskable')).toBe(true);
  });
});
