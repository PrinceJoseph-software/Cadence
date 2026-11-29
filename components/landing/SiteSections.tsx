'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Lock, Quote } from 'lucide-react';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { SITE_I18N } from '@/lib/behavior-engine/i18n-site';
import { REPO_URL, localePath } from '@/lib/site';

const APPS = [
  'WhatsApp',
  'Telegram',
  'Discord',
  'Slack',
  'Messenger',
  'Instagram',
  'Google Chat',
  'LINE',
  'iMessage',
  'Signal',
  'SMS',
  'CSV · JSON · TXT',
];

const EYEBROW = 'text-[11px] font-mono uppercase tracking-[0.14em] text-slate-600';
const H2 = 'mt-3 font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-950 text-balance';

/** Import from any app, group chats, and the open conversation format. */
export function FormatsSection() {
  const { language } = useLanguage();
  const s = SITE_I18N[language].formats;
  return (
    <section id="any-app" className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-5">
          <p className={EYEBROW}>{s.eyebrow}</p>
          <h2 className={H2}>{s.heading}</h2>
          <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">{s.body}</p>
          <ul className="mt-6 flex flex-wrap gap-2" dir="ltr">
            {APPS.map((app) => (
              <li
                key={app}
                className="px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-[#E4E7EC] rounded-full"
              >
                {app}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 sm:col-span-2">
            <GroupGlyph />
            <h3 className="mt-4 font-display text-base font-semibold text-slate-950">{s.groupTitle}</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{s.groupBody}</p>
            <Link
              href={`${localePath(language, '/workbench')}?sample=group`}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-900"
            >
              {s.cta}
              <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
          <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 sm:col-span-2">
            <div className="font-mono text-[11px] text-slate-600" dir="ltr">
              {'{ "format": "cadence.conversation", "version": 1, … }'}
            </div>
            <h3 className="mt-3 font-display text-base font-semibold text-slate-950">{s.ccfTitle}</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{s.ccfBody}</p>
            <a
              href={`${REPO_URL}/blob/main/docs/CONVERSATION_FORMAT.md`}
              className="mt-3 inline-block text-sm font-medium text-blue-700 hover:text-blue-900"
              dir="ltr"
            >
              docs/CONVERSATION_FORMAT.md
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/** A small decorative "who replies to whom" graph for the group-chat card. */
function GroupGlyph() {
  const nodes = [
    { x: 30, y: 30, c: '#2563EB' },
    { x: 110, y: 18, c: '#DB2777' },
    { x: 170, y: 52, c: '#059669' },
    { x: 80, y: 70, c: '#D97706' },
  ];
  const edges = [
    [0, 1],
    [1, 2],
    [0, 3],
    [3, 2],
    [1, 3],
  ];
  return (
    <svg viewBox="0 0 200 88" className="w-48 h-auto" aria-hidden="true">
      {edges.map(([a, b]) => (
        <line key={`${a}-${b}`} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke="#CBD5E1" strokeWidth="2" />
      ))}
      {nodes.map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r="9" fill={n.c} />
      ))}
    </svg>
  );
}

/** Held-out accuracy in plain language, linked to the full report. */
export function AccuracySection() {
  const { language } = useLanguage();
  const s = SITE_I18N[language].accuracy;
  const stats = [
    { value: '0.74', label: s.separation },
    { value: '97%', label: s.coverage },
    { value: '15', label: s.formats },
    { value: '10', label: s.languages },
  ];
  return (
    <section id="accuracy" className="bg-slate-950 text-white py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-blue-300">{s.eyebrow}</p>
        <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-balance max-w-2xl">
          {s.heading}
        </h2>
        <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">{s.body}</p>
        <dl className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-xl overflow-hidden">
          {stats.map((st) => (
            <div key={st.label} className="bg-slate-950 p-6">
              <dt className="sr-only">{st.label}</dt>
              <dd>
                <span className="block font-display text-4xl font-bold tracking-[-0.03em]" dir="ltr">
                  {st.value}
                </span>
                <span className="mt-2 block text-xs text-slate-300 leading-relaxed">{st.label}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-xs text-slate-400 leading-relaxed max-w-2xl">
          {s.caveat}{' '}
          <a href={`${REPO_URL}/blob/main/docs/VALIDATION.md`} className="text-blue-300 underline hover:text-white">
            {s.link}
          </a>
        </p>
      </div>
    </section>
  );
}

/** Privacy promises and the maker's note. */
export function PrivacyAndNoteSection() {
  const { language } = useLanguage();
  const p = SITE_I18N[language].privacy;
  const n = SITE_I18N[language].note;
  return (
    <section className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div id="privacy" className="lg:col-span-5 bg-white border border-[#E4E7EC] rounded-2xl p-7 sm:p-9">
        <Lock className="w-5 h-5 text-blue-700" aria-hidden="true" />
        <p className={`${EYEBROW} mt-4`}>{p.eyebrow}</p>
        <h2 className="mt-3 font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] text-slate-950 text-balance">
          {p.heading}
        </h2>
        <ul className="mt-5 space-y-3">
          {p.points.map((pt) => (
            <li key={pt} className="flex gap-2.5 text-sm text-slate-700 leading-relaxed">
              <Check className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" aria-hidden="true" />
              {pt}
            </li>
          ))}
        </ul>
        <Link href="/privacy" className="mt-6 inline-block text-sm font-medium text-blue-700 hover:text-blue-900">
          {p.policy}
        </Link>
      </div>

      <figure id="note" className="lg:col-span-7 relative bg-[#FBFAF7] border border-[#E9E4D8] rounded-2xl p-7 sm:p-10">
        <Quote className="w-6 h-6 text-blue-600/70 rtl:-scale-x-100" aria-hidden="true" />
        <p className={`${EYEBROW} mt-4`}>{n.eyebrow}</p>
        <h2 className="mt-3 font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-slate-950">{n.heading}</h2>
        <blockquote className="mt-4 space-y-4 text-[15px] text-slate-700 leading-[1.75]">
          <p>{n.p1}</p>
          <p>{n.p2}</p>
          <p>{n.p3}</p>
        </blockquote>
        <figcaption className="mt-6 flex items-center gap-3">
          <span className="inline-flex w-9 h-9 rounded-full bg-slate-950 text-white items-center justify-center font-display text-sm font-semibold" aria-hidden="true">
            PJ
          </span>
          <span className="text-sm">
            <span className="block font-semibold text-slate-950">— {n.signoff}</span>
            <a href="https://github.com/PrinceJoseph-software" className="text-xs text-slate-600 hover:text-slate-950" dir="ltr">
              github.com/PrinceJoseph-software
            </a>
          </span>
        </figcaption>
      </figure>
    </section>
  );
}
