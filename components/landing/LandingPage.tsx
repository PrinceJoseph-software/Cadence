'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Copy, Globe } from 'lucide-react';
import { BrandIdentityShowcase } from '@/components/brand/BrandIdentityShowcase';
import { CadenceLogo } from '@/components/brand/CadenceLogo';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { LANGUAGE_OPTIONS } from '@/lib/behavior-engine/i18n';
import { LANDING_I18N } from '@/lib/behavior-engine/i18n-landing';
import { SITE_I18N } from '@/lib/behavior-engine/i18n-site';
import { InstallButton } from '@/components/pwa/InstallButton';
import { AccuracySection, FormatsSection, PrivacyAndNoteSection } from '@/components/landing/SiteSections';
import { REPO_URL, localePath } from '@/lib/site';
import type { LanguageCode } from '@/lib/behavior-engine/types';
import dynamic from 'next/dynamic';

// The live preview runs the full engine (emotion model + lexicons, ~300 kB). Loading it after the
// hero keeps that code off the critical path; the placeholder reserves its height to avoid layout shift.
const LiveSignalPreview = dynamic(
  () => import('@/components/landing/LiveSignalPreview').then((m) => m.LiveSignalPreview),
  {
    ssr: false,
    loading: () => (
      <div aria-hidden="true" className="min-h-[676px] lg:min-h-[505px] rounded-xl border border-[#E4E7EC] bg-white" />
    ),
  }
);

export function LandingPage() {
  const { language, setLanguage, isRtl } = useLanguage();
  const [copiedCurl, setCopiedCurl] = useState(false);

  const l = LANDING_I18N[language];
  const site = SITE_I18N[language];

  const apiSnippet = useMemo(
    () => `curl -X POST https://your-host/api/v1/recommend \\
  -H "Content-Type: application/json" \\
  -d '{
    "context": "conflict",
    "goal": "de_escalate",
    "language": "${language}",
    "messages": [
      { "sender": "other", "text": "${l.devApi.snippetLine}" }
    ],
    "customPolicyTerms": [
      { "id": "t1", "operator": "+", "coefficient": 0.45, "variable": "arousal", "targetAction": "deescalate_anchor" }
    ]
  }'`,
    [l.devApi.snippetLine, language]
  );

  const apiResponsePreview = useMemo(
    () => `{
  "language": "${language}",
  "archetype": "volatile_high_arousal",
  "topAction": "deescalate_anchor",
  "confidence": 0.86,
  "expectedUtility": 1.42,
  "plainOneLiner": "${l.devApi.responseOneLiner}",
  "lsmScore": 0.61
}`,
    [l.devApi.responseOneLiner, language]
  );

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(apiSnippet);
      setCopiedCurl(true);
      setTimeout(() => setCopiedCurl(false), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-950"
    >
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white/95 backdrop-blur-xs border-b border-[#E4E7EC] px-6 lg:px-10 h-14 flex items-center justify-between gap-8 sticky top-0 z-30">
        {/* Zone 1: Single-element Brand Lockup */}
        <Link href={localePath(language, '/')} className="whitespace-nowrap shrink-0" dir="ltr">
          <CadenceLogo size="md" />
        </Link>

        {/* Zone 2: 4 single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-slate-600">
          <a
            href="#why-cadence"
            className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
          >
            {l.nav.whyCadence}
          </a>
          <a
            href="#use-cases"
            className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
          >
            {l.nav.useCases}
          </a>
          <a
            href="#how-it-works"
            className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
          >
            {l.nav.howItWorks}
          </a>
          <a
            href="#developer-api"
            className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
          >
            {l.nav.apiSandbox}
          </a>
        </nav>

        {/* Zone 3: install + primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <InstallButton className="hidden sm:inline-flex" />
          <Link
            href={localePath(language, '/workbench')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-950 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <span>{l.nav.openWorkbench}</span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>
      </header>

      {/* Mobile Nav Strip */}
      <div className="md:hidden bg-white border-b border-[#E4E7EC] px-6 py-2.5 flex items-center gap-5 overflow-x-auto text-xs font-medium text-slate-600">
        <a href="#why-cadence" className="whitespace-nowrap shrink-0 hover:text-slate-950">
          {l.nav.whyCadence}
        </a>
        <a href="#use-cases" className="whitespace-nowrap shrink-0 hover:text-slate-950">
          {l.nav.useCases}
        </a>
        <a href="#how-it-works" className="whitespace-nowrap shrink-0 hover:text-slate-950">
          {l.nav.howItWorks}
        </a>
        <a href="#developer-api" className="whitespace-nowrap shrink-0 hover:text-slate-950">
          {l.nav.apiSandbox}
        </a>
      </div>

      <main className="flex-1">
        {/* Hero Section: Proposition + Interactive Dual-Mode Signal Preview */}
        <section className="max-w-7xl mx-auto px-6 lg:px-10 pt-10 pb-16 lg:pt-16 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-6 lg:pt-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-blue-700">
                  {l.hero.eyebrow}
                </p>

                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-white border border-[#E4E7EC] rounded-lg px-2.5 py-1">
                  <Globe className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                  <span className="sr-only">{l.hero.languageLabel}</span>
                  <select
                    aria-label={l.hero.languageLabel}
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                    className="bg-transparent text-xs font-medium text-slate-900 focus:outline-none cursor-pointer"
                  >
                    {LANGUAGE_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.nativeName}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <h1 className="mt-4 font-display font-bold tracking-[-0.03em] text-slate-950 leading-[1.08] text-balance text-[clamp(2.25rem,4vw,3.5rem)]">
                {l.hero.headline}
              </h1>

              <p className="mt-5 text-base sm:text-[17px] text-slate-600 leading-relaxed max-w-xl">
                {l.hero.subheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <Link
                  href={localePath(language, '/workbench')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-slate-950 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>{l.hero.ctaPrimary}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
                <a
                  href="#why-cadence"
                  className="text-sm font-medium text-slate-700 hover:text-slate-950 transition-colors"
                >
                  {l.hero.ctaSecondary}
                </a>
              </div>

              <div className="mt-10 pt-6 border-t border-[#E4E7EC] text-xs text-slate-600 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                {l.hero.features.map((feat, idx) => (
                  <React.Fragment key={feat}>
                    {idx > 0 && <span aria-hidden="true">·</span>}
                    <span className={idx === 0 ? 'font-medium text-slate-700' : undefined}>
                      {feat}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="fade-up lg:col-span-6" style={{ animationDelay: '50ms' }}>
              <LiveSignalPreview />
            </div>
          </div>
        </section>

        <FormatsSection />

        {/* Section 01: Why Cadence Was Built */}
        <section
          id="why-cadence"
          className="bg-white border-y border-[#E4E7EC] py-16 lg:py-24"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-600">
                  {l.why.eyebrow}
                </p>
                <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950 text-balance">
                  {l.why.heading}
                </h2>
                <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {l.why.body}
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="bg-[#F6F7F9] border border-[#E4E7EC] rounded-xl p-6">
                  <div className="text-xs font-mono text-slate-600 mb-2">01.A</div>
                  <h3 className="font-display text-base font-semibold text-slate-950">
                    {l.why.card1Title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {l.why.card1Body}
                  </p>
                </div>

                <div className="bg-[#F6F7F9] border border-[#E4E7EC] rounded-xl p-6">
                  <div className="text-xs font-mono text-slate-600 mb-2">01.B</div>
                  <h3 className="font-display text-base font-semibold text-slate-950">
                    {l.why.card2Title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {l.why.card2Body}
                  </p>
                </div>

                <div className="bg-[#F6F7F9] border border-[#E4E7EC] rounded-xl p-6 sm:col-span-2">
                  <div className="text-xs font-mono text-slate-600 mb-2">01.C</div>
                  <h3 className="font-display text-base font-semibold text-slate-950">
                    {l.why.card3Title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {l.why.card3Body}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 02: What Cadence Can Be Used For (Asymmetric Bento Grid) */}
        <section id="use-cases" className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-600">
              {l.useCases.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950 text-balance">
              {l.useCases.heading}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Marquee Card 1: AI Development */}
            <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4 text-xs font-mono text-slate-600">
                  <span>{l.useCases.c1Eyebrow}</span>
                  <span className="text-blue-700 font-medium">{l.useCases.c1Badge}</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-slate-950">
                  {l.useCases.c1Title}
                </h3>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {l.useCases.c1BodyBefore}{' '}
                  <code className="font-mono text-slate-900" dir="ltr">/api/v1/analyze</code>{' '}
                  {l.useCases.c1BodyMid}{' '}
                  <code className="font-mono text-slate-900" dir="ltr">/api/v1/recommend</code>{' '}
                  {l.useCases.c1BodyAfter}
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-[#F1F3F6] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <div className="font-semibold text-slate-950">{l.useCases.c1P1Title}</div>
                  <div className="mt-1 text-slate-600">
                    {l.useCases.c1P1Body}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-slate-950">{l.useCases.c1P2Title}</div>
                  <div className="mt-1 text-slate-600">
                    {l.useCases.c1P2Body}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-slate-950">{l.useCases.c1P3Title}</div>
                  <div className="mt-1 text-slate-600">
                    {l.useCases.c1P3Body}
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Live Conversation & Human Communication */}
            <div className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono text-slate-600">
                  {l.useCases.c2Eyebrow}
                </div>
                <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-slate-950">
                  {l.useCases.c2Title}
                </h3>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {l.useCases.c2Body}
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-[#F1F3F6] space-y-2 text-xs text-slate-600">
                <div className="flex items-center justify-between">
                  <span>{l.useCases.c2Row1}</span>
                  <span className="font-mono text-slate-900" dir="ltr">deescalate_anchor</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>{l.useCases.c2Row2}</span>
                  <span className="font-mono text-slate-900" dir="ltr">strategic_space</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>{l.useCases.c2Row3}</span>
                  <span className="font-mono text-slate-900" dir="ltr">direct_clarify</span>
                </div>
              </div>
            </div>

            {/* Card 3: Formula Sandbox & D3 Markov Graph */}
            <div className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <div className="text-xs font-mono text-slate-600">
                  {l.useCases.c3Eyebrow}
                </div>
                <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-slate-950">
                  {l.useCases.c3Title}
                </h3>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {l.useCases.c3Body}
                </p>
              </div>
              <div
                dir="ltr"
                className="mt-6 pt-5 border-t border-[#F1F3F6] text-xs font-mono text-slate-700 bg-[#F6F7F9] rounded-lg p-3.5 tabular-nums"
              >
                Score(s, a) = Q₀(s, a) + Σ wᵢ · xᵢ(s) + R_custom(s)
              </div>
            </div>

            {/* Marquee Card 4: Multilingual & Portable Configs */}
            <div className="lg:col-span-7 bg-white border border-[#E4E7EC] rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4 text-xs font-mono text-slate-600">
                  <span>{l.useCases.c4Eyebrow}</span>
                  <span>{l.useCases.c4Badge}</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-slate-950">
                  {l.useCases.c4Title}
                </h3>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {l.useCases.c4Body}
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-[#F1F3F6] grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {LANGUAGE_OPTIONS.map((langOpt) => {
                  const selected = langOpt.code === language;
                  return (
                    <button
                      key={langOpt.code}
                      type="button"
                      onClick={() => setLanguage(langOpt.code)}
                      className={`text-left border rounded-lg px-3 py-2 transition-colors cursor-pointer ${
                        selected
                          ? 'border-blue-600 bg-blue-50/70'
                          : 'border-[#E4E7EC] bg-[#FAFBFC] hover:border-slate-300'
                      }`}
                    >
                      <div className="text-[11px] font-mono uppercase text-slate-600" dir="ltr">
                        {langOpt.code.toUpperCase()}
                      </div>
                      <div className="text-xs font-medium text-slate-950 mt-0.5 truncate">
                        {langOpt.nativeName}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Section 03: How It Works (4-stage pipeline) */}
        <section
          id="how-it-works"
          className="bg-white border-y border-[#E4E7EC] py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <div className="max-w-2xl">
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-600">
                {l.howItWorks.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950">
                {l.howItWorks.heading}
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="border-t-2 border-slate-950 pt-4">
                <div className="text-xs font-mono text-slate-600">{l.howItWorks.stepPrefix} 01</div>
                <h3 className="mt-2 font-display text-base font-semibold text-slate-950">
                  {l.howItWorks.s1Title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {l.howItWorks.s1Body}
                </p>
              </div>

              <div className="border-t-2 border-[#E4E7EC] pt-4">
                <div className="text-xs font-mono text-slate-600">{l.howItWorks.stepPrefix} 02</div>
                <h3 className="mt-2 font-display text-base font-semibold text-slate-950">
                  {l.howItWorks.s2Title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {l.howItWorks.s2Body}
                </p>
              </div>

              <div className="border-t-2 border-[#E4E7EC] pt-4">
                <div className="text-xs font-mono text-slate-600">{l.howItWorks.stepPrefix} 03</div>
                <h3 className="mt-2 font-display text-base font-semibold text-slate-950">
                  {l.howItWorks.s3Title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {l.howItWorks.s3Body}
                </p>
              </div>

              <div className="border-t-2 border-blue-600 pt-4">
                <div className="text-xs font-mono text-blue-700">{l.howItWorks.stepPrefix} 04</div>
                <h3 className="mt-2 font-display text-base font-semibold text-slate-950">
                  {l.howItWorks.s4Title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {l.howItWorks.s4Body}
                </p>
              </div>
            </div>
          </div>
        </section>

        <AccuracySection />

        {/* Section 04: Developer API & Equation Sandbox */}
        <section id="developer-api" className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-600">
                {l.devApi.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950 text-balance">
                {l.devApi.heading}
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                {l.devApi.bodyBefore}{' '}
                <code className="font-mono text-slate-900" dir="ltr">/api/v1/analyze</code>{' '}
                {l.devApi.bodyMid}{' '}
                <code className="font-mono text-slate-900" dir="ltr">/api/v1/recommend</code>
                {l.devApi.bodyAfter}
              </p>

              <div className="mt-6 space-y-3 text-sm text-slate-700">
                <div className="flex items-baseline justify-between border-b border-[#E4E7EC] pb-2.5">
                  <span className="font-medium">{l.devApi.row1Label}</span>
                  <span className="font-mono text-xs text-slate-900" dir="ltr">
                    POST /api/v1/analyze · /recommend
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-b border-[#E4E7EC] pb-2.5">
                  <span className="font-medium">{l.devApi.row2Label}</span>
                  <span className="text-xs text-slate-600">
                    {l.devApi.row2Value}
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-b border-[#E4E7EC] pb-2.5">
                  <span className="font-medium">{l.devApi.row3Label}</span>
                  <span className="text-xs text-slate-600">
                    {l.devApi.row3Value}
                  </span>
                </div>
              </div>

              <div className="mt-7">
                <Link
                  href={localePath(language, '/workbench')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-950 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <span>{l.devApi.cta}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 overflow-hidden shadow-sm">
              <div className="px-5 py-3 border-b border-slate-800 flex items-center justify-between gap-4">
                <span className="text-xs font-mono text-slate-400" dir="ltr">
                  POST /api/v1/recommend
                </span>
                <button
                  type="button"
                  onClick={handleCopySnippet}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  {copiedCurl ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{l.devApi.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{l.devApi.copyCurl}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-5 overflow-x-auto border-b border-slate-800" dir="ltr" tabIndex={0} role="region" aria-label="API example request">
                <pre className="text-xs font-mono leading-relaxed text-slate-200 tabular-nums">
                  <code>{apiSnippet}</code>
                </pre>
              </div>

              <div className="px-5 py-4 bg-slate-900/70 overflow-x-auto" tabIndex={0} role="region" aria-label="API example response">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
                  {l.devApi.responsePayload}
                </div>
                <pre dir="ltr" className="text-xs font-mono leading-relaxed text-blue-200 tabular-nums">
                  <code>{apiResponsePreview}</code>
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* Brand Mark & Construction Spec */}
        <section className="max-w-7xl mx-auto px-6 lg:px-10 pb-16">
          <BrandIdentityShowcase />
        </section>

        <PrivacyAndNoteSection />

        {/* Closing Conversion Band */}
        <section className="max-w-7xl mx-auto px-6 lg:px-10 pb-20">
          <div className="bg-white border border-[#E4E7EC] rounded-2xl px-7 py-10 sm:px-10 sm:py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-slate-950">
                {l.closing.heading}
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {l.closing.body}
              </p>
            </div>
            <Link
              href={localePath(language, '/workbench')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-slate-950 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>{l.closing.cta}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-[#E4E7EC] py-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div dir="ltr">
              <CadenceLogo size="sm" />
            </div>
            <p className="mt-2 text-xs text-slate-600">
              {l.footer.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
            <a href="#why-cadence" className="hover:text-slate-950 transition-colors">
              {l.nav.whyCadence}
            </a>
            <a href="#use-cases" className="hover:text-slate-950 transition-colors">
              {l.nav.useCases}
            </a>
            <a href="#how-it-works" className="hover:text-slate-950 transition-colors">
              {l.nav.howItWorks}
            </a>
            <a href="#developer-api" className="hover:text-slate-950 transition-colors">
              {l.nav.apiSandbox}
            </a>
            <Link href={localePath(language, '/workbench')} className="text-slate-950 hover:text-blue-700 transition-colors">
              {l.nav.openWorkbench}
            </Link>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 lg:px-10 mt-8 pt-6 border-t border-[#E4E7EC] flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <nav aria-label={site.footer.source} className="flex flex-wrap items-center gap-5">
            <Link href="/privacy" className="hover:text-slate-950">
              {site.footer.privacy}
            </Link>
            <a href={REPO_URL} className="hover:text-slate-950">
              {site.footer.source}
            </a>
            <a href={`${REPO_URL}/blob/main/CONTRIBUTING.md`} className="hover:text-slate-950">
              {site.footer.contribute}
            </a>
            <a href={`${REPO_URL}/blob/main/LICENSE`} className="hover:text-slate-950">
              {site.footer.license}
            </a>
          </nav>
          <div className="flex items-center gap-4">
            <InstallButton />
            <span dir="ltr">© 2026 Cadence</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
