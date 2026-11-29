'use client';

import React, { useMemo } from 'react';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { analyzeGroup } from '@/lib/behavior-engine/group';
import { EMOTION_NAME_I18N, GROUP_I18N } from '@/lib/behavior-engine/i18n-group';
import type { ContextType, EngineConfig, MessageEvent } from '@/lib/behavior-engine/types';

interface GroupViewProps {
  messages: MessageEvent[];
  context: ContextType;
  config: EngineConfig;
  onLoadSample?: () => void;
}

const PALETTE = ['#2563EB', '#DB2777', '#059669', '#D97706', '#7C3AED', '#0891B2', '#DC2626', '#4B5563'];
const pct = (x: number) => `${Math.round(x * 100)}%`;

function formatSeconds(s: number | null): string {
  if (s == null) return '—';
  if (s < 90) return `${Math.round(s)}s`;
  if (s < 5400) return `${Math.round(s / 60)}m`;
  if (s < 172800) return `${(s / 3600).toFixed(1)}h`;
  return `${Math.round(s / 86400)}d`;
}

function Card({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="bg-white border border-[#E4E7EC] rounded-xl p-5">
      <h3 className="font-display text-sm font-semibold text-slate-950">{title}</h3>
      {hint && <p className="text-[11px] text-slate-600 mt-0.5">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Meter({ label, value, tone = '#0F172A' }: { label: string; value: number; tone?: string }) {
  return (
    <div>
      <div className="flex justify-between text-[11px] text-slate-600">
        <span>{label}</span>
        <span className="font-mono text-slate-900">{pct(value)}</span>
      </div>
      <div className="h-1.5 bg-[#F1F3F6] rounded-full mt-1 overflow-hidden" aria-hidden="true">
        <div className="h-full rounded-full" style={{ width: pct(Math.max(0, Math.min(1, value))), background: tone }} />
      </div>
    </div>
  );
}

export function GroupView({ messages, context, config, onLoadSample }: GroupViewProps) {
  const { language, t, isRtl } = useLanguage();
  const g = GROUP_I18N[language];
  const emo = EMOTION_NAME_I18N[language];
  const analysis = useMemo(() => analyzeGroup(messages, context, config), [messages, context, config]);
  const colour = useMemo(
    () => new Map(analysis.participants.map((p, i) => [p.name, PALETTE[i % PALETTE.length]])),
    [analysis.participants]
  );

  if (analysis.participants.length < 3) {
    return (
      <div className="max-w-3xl mx-auto px-2 py-16 text-center">
        <h2 className="font-display text-lg font-semibold text-slate-950">{g.groupTitle}</h2>
        <p className="text-sm text-slate-600 mt-2">{g.noGroup}</p>
        {onLoadSample && (
          <button
            type="button"
            onClick={onLoadSample}
            className="mt-5 px-4 py-2 text-xs font-medium text-white bg-slate-950 hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            {g.trySample}
          </button>
        )}
      </div>
    );
  }

  const { participants, coordination, balance, timeline, turningPoints, replyCounts } = analysis;
  const people = participants.map((p) => p.name);
  const strongest = [...coordination].filter((e) => e.replies >= 2).sort((a, b) => b.coordination - a.coordination);
  const maxReplies = Math.max(1, ...people.flatMap((a) => people.filter((b) => b !== a).map((b) => replyCounts[a]?.[b] ?? 0)));

  // tension chart geometry
  const W = 720;
  const H = 180;
  const PAD = 24;
  const n = timeline.length;
  const x = (i: number) => PAD + (n <= 1 ? 0 : (i / (n - 1)) * (W - 2 * PAD));
  // Scale to the data (tension rarely approaches 1), never below 0.2 so calm chats stay visibly calm.
  const yMax = Math.max(0.2, ...timeline.map((p) => p.groupTension * 1.25));
  const y = (v: number) => H - PAD - Math.max(0, Math.min(1, v / yMax)) * (H - 2 * PAD);
  const path = timeline.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.groupTension).toFixed(1)}`).join(' ');
  const area = n > 0 ? `${path} L${x(n - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z` : '';

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold tracking-[-0.01em] text-slate-950">{g.groupTitle}</h2>
        <p className="text-sm text-slate-600 mt-1">{g.groupSubtitle}</p>
      </div>

      <Card title={g.peopleTitle}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {participants.map((p) => (
            <article key={p.name} className="border border-[#E4E7EC] rounded-lg p-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: colour.get(p.name) }} aria-hidden="true" />
                <h4 className="text-sm font-semibold text-slate-950 truncate">
                  {p.name}
                  {p.isSelf && <span className="font-normal text-slate-600"> ({g.you})</span>}
                </h4>
                <span className="ms-auto text-[11px] text-slate-600 whitespace-nowrap">
                  {p.messages} {g.messages}
                </span>
              </div>
              <p className="text-xs text-slate-800 mt-2 min-h-4">
                {p.archetype ? t.archetypes[p.archetype].label : '—'}
                {p.salientEmotion && p.salientEmotion !== 'neutral' && (
                  <span className="text-slate-600"> · {emo[p.salientEmotion]}</span>
                )}
              </p>
              <div className="mt-3 space-y-2">
                <Meter label={g.share} value={p.messageShare} tone={colour.get(p.name)} />
                <Meter label={g.topicDriver} value={p.topicDriver} tone="#059669" />
                <Meter label={g.ignored} value={p.ignoredRate} tone="#D97706" />
              </div>
              <p className="text-[11px] text-slate-600 mt-2">
                {g.replyTime}: <span className="font-mono text-slate-900">{formatSeconds(p.medianReplySeconds)}</span>
              </p>
            </article>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title={g.mirrorTitle} hint={g.mirrorHint}>
          {strongest.length === 0 ? (
            <p className="text-xs text-slate-600">{g.noCoordination}</p>
          ) : (
            <ul className="space-y-2">
              {strongest.slice(0, 8).map((e) => (
                <li key={`${e.from}>${e.to}`} className="flex items-center gap-2 text-xs">
                  <span className="font-medium text-slate-900 truncate max-w-[30%]">{e.from}</span>
                  <span className="text-slate-600 whitespace-nowrap">{g.adaptsTo}</span>
                  <span className="font-medium text-slate-900 truncate max-w-[30%]">{e.to}</span>
                  <span
                    className={`ms-auto font-mono ${e.coordination >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}
                  >
                    {e.coordination >= 0 ? '+' : ''}
                    {e.coordination.toFixed(3)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {people.length <= 8 && (
            <div className="mt-5 overflow-x-auto">
              <p className="text-[11px] font-medium text-slate-700 mb-1.5">{g.repliesTo}</p>
              <table className="text-[11px] border-collapse">
                <thead>
                  <tr>
                    <td className="p-1" />
                    {people.map((b) => (
                      <th key={b} scope="col" className="p-1 font-medium text-slate-600 max-w-16 truncate">
                        {b.split(/\s+/)[0]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {people.map((a) => (
                    <tr key={a}>
                      <th scope="row" className="p-1 text-start font-medium text-slate-600 whitespace-nowrap">
                        {a.split(/\s+/)[0]}
                      </th>
                      {people.map((b) => {
                        const v = a === b ? null : (replyCounts[a]?.[b] ?? 0);
                        return (
                          <td
                            key={b}
                            className="w-9 h-7 text-center font-mono border border-white"
                            style={{
                              background: v == null ? '#F6F7F9' : `rgba(37, 99, 235, ${(0.08 + 0.72 * (v / maxReplies)).toFixed(2)})`,
                              color: v != null && v / maxReplies > 0.55 ? 'white' : '#0F172A',
                            }}
                          >
                            {v ?? ''}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title={g.balanceTitle}>
          <div className="space-y-3">
            <Meter label={g.inequality} value={balance.messageGini} tone="#DC2626" />
            <Meter label={g.turnTaking} value={balance.turnEntropy} tone="#059669" />
          </div>
          <div className="mt-5 flex h-4 rounded-full overflow-hidden" role="img" aria-label={g.share}>
            {participants.map((p) => (
              <div
                key={p.name}
                title={`${p.name}: ${pct(p.messageShare)}`}
                style={{ width: pct(p.messageShare), background: colour.get(p.name) }}
              />
            ))}
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-700">
            {participants.map((p) => (
              <li key={p.name} className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full" style={{ background: colour.get(p.name) }} aria-hidden="true" />
                {p.name} {pct(p.messageShare)}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title={g.tensionTitle}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={g.tensionTitle}>
          {[0, yMax / 2, yMax].map((v) => (
            <g key={v}>
              <line x1={PAD} x2={W - PAD} y1={y(v)} y2={y(v)} stroke="#E4E7EC" strokeDasharray={v ? '3 3' : undefined} />
              <text x={4} y={y(v) + 3} fontSize="9" fill="#64748B">
                {v.toFixed(2)}
              </text>
            </g>
          ))}
          <path d={area} fill="rgba(220, 38, 38, 0.08)" />
          <path d={path} fill="none" stroke="#DC2626" strokeWidth="1.75" />
          {timeline.map((p, i) => (
            <circle key={i} cx={x(i)} cy={y(p.tension)} r="1.6" fill={colour.get(p.sender)} opacity="0.7" />
          ))}
          {turningPoints.map((tp, k) => (
            <g key={tp.index}>
              <line x1={x(tp.index)} x2={x(tp.index)} y1={PAD - 6} y2={H - PAD} stroke={tp.direction === 'heating' ? '#DC2626' : '#059669'} strokeDasharray="2 3" />
              <circle cx={x(tp.index)} cy={PAD - 10} r="7" fill={tp.direction === 'heating' ? '#DC2626' : '#059669'} />
              <text x={x(tp.index)} y={PAD - 7} fontSize="9" fill="white" textAnchor="middle" fontWeight="600">
                {k + 1}
              </text>
            </g>
          ))}
        </svg>
        {turningPoints.length > 0 && (
          <div className="mt-4">
            <h4 className="text-xs font-semibold text-slate-900">{g.turningPoints}</h4>
            <ol className="mt-2 space-y-2">
              {turningPoints.map((tp, k) => (
                <li key={tp.index} className="flex gap-2 text-xs">
                  <span
                    className={`shrink-0 w-5 h-5 rounded-full text-white text-[10px] font-semibold flex items-center justify-center ${
                      tp.direction === 'heating' ? 'bg-rose-600' : 'bg-emerald-600'
                    }`}
                  >
                    {k + 1}
                  </span>
                  <div className="min-w-0">
                    <span className={tp.direction === 'heating' ? 'text-rose-700 font-medium' : 'text-emerald-700 font-medium'}>
                      {tp.direction === 'heating' ? g.heating : g.cooling}
                    </span>
                    <span className="text-slate-600"> · {tp.sender} · {new Date(tp.timestamp).toLocaleString(language)}</span>
                    <p dir="auto" className="text-slate-800 mt-0.5 line-clamp-2">“{tp.text}”</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </Card>
    </div>
  );
}
