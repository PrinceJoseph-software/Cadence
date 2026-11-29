'use client';

import React, { useMemo, useState } from 'react';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { SANDBOX_I18N } from '@/lib/behavior-engine/i18n-sandbox';
import type { StateSnapshot, StateVector5D } from '@/lib/behavior-engine/types';

interface DriftTrajectoryChartProps {
  snapshots: StateSnapshot[];
}

export function DriftTrajectoryChart({ snapshots }: DriftTrajectoryChartProps) {
  const { language, t, full } = useLanguage();
  const cText = SANDBOX_I18N[language].extras.charts;

  const CHANNELS = useMemo<
    Array<{ key: keyof StateVector5D; label: string; color: string }>
  >(
    () => [
      { key: 'valence', label: `${full.signals.positivity} (v)`, color: '#2563EB' },
      { key: 'arousal', label: `${full.signals.urgency} (a)`, color: '#DC2626' },
      { key: 'engagement', label: `${full.signals.effort} (e)`, color: '#16A34A' },
      { key: 'directness', label: `${full.signals.directness} (d)`, color: '#D97706' },
      { key: 'trust', label: `${full.signals.sync} (τ)`, color: '#0891B2' },
    ],
    [full.signals]
  );

  const [activeChannels, setActiveChannels] = useState<Set<keyof StateVector5D>>(
    () => new Set(['valence', 'arousal', 'engagement', 'trust'])
  );
  const [showBaselineOverlay, setShowBaselineOverlay] = useState(true);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const toggleChannel = (key: keyof StateVector5D) => {
    setActiveChannels((prev) => {
      const next = new Set(prev);
      if (next.has(key) && next.size > 1) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  if (snapshots.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-slate-600">
        {full.plainExtra.emptyBody}
      </div>
    );
  }

  const width = 760;
  const height = 210;
  const padL = 44;
  const padR = 16;
  const padT = 14;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xFor = (i: number) =>
    snapshots.length === 1
      ? padL + plotW / 2
      : padL + (i / (snapshots.length - 1)) * plotW;

  const yFor = (val: number) => padT + ((1 - val) / 2) * plotH;

  const buildPath = (extractor: (s: StateSnapshot) => number) =>
    snapshots
      .map((s, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(extractor(s)).toFixed(1)}`)
      .join(' ');

  const activeHover =
    hoverIdx !== null && snapshots[hoverIdx] ? snapshots[hoverIdx] : snapshots[snapshots.length - 1];

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E4E7EC]">
        <div>
          <h2 className="font-display text-sm font-semibold tracking-[-0.01em] text-slate-950">
            {cText.driftTitle}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {cText.driftSub}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {CHANNELS.map((ch) => {
            const on = activeChannels.has(ch.key);
            return (
              <button
                key={ch.key}
                type="button"
                onClick={() => toggleChannel(ch.key)}
                className={`inline-flex items-center gap-2 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  on
                    ? 'bg-slate-950 text-white border-slate-950'
                    : 'bg-white text-slate-600 border-[#E4E7EC] hover:text-slate-950'
                }`}
              >
                <span
                  className="w-3 h-0.5 shrink-0"
                  style={{ backgroundColor: ch.color }}
                />
                {ch.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setShowBaselineOverlay((p) => !p)}
            className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showBaselineOverlay
                ? 'bg-[#F1F3F6] text-slate-950 border-slate-300'
                : 'bg-white text-slate-600 border-[#E4E7EC]'
            }`}
          >
            {cText.baselineOverlay}
          </button>
        </div>
      </div>

      {/* Live crosshair readout strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-2.5 text-xs font-mono tabular-nums text-slate-600 border-b border-[#F1F3F6]">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-slate-900" dir="ltr">
            t={activeHover.stepIndex}
          </span>
          <span aria-hidden="true">·</span>
          <span dir="ltr">
            {new Intl.DateTimeFormat('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
              timeZone: 'UTC',
            }).format(new Date(activeHover.timestamp))}{' '}
            UTC
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-slate-800 font-sans font-medium">
            {t.archetypes[activeHover.archetype].label}
          </span>
        </div>
        <div className="flex items-center gap-3" dir="ltr">
          <span>v={activeHover.shortTerm.valence.toFixed(2)}</span>
          <span>a={activeHover.shortTerm.arousal.toFixed(2)}</span>
          <span>e={activeHover.shortTerm.engagement.toFixed(2)}</span>
          <span>τ={activeHover.shortTerm.trust.toFixed(2)}</span>
          <span>‖Δ‖={activeHover.anomalyNorm.toFixed(2)}</span>
        </div>
      </div>

      <div className="pt-2 overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[540px] cursor-crosshair select-none"
          onMouseLeave={() => setHoverIdx(null)}
        >
          {[-1, -0.5, 0, 0.5, 1].map((tick) => {
            const y = yFor(tick);
            return (
              <g key={tick}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke={tick === 0 ? '#94A3B8' : '#E2E8F0'}
                  strokeWidth={tick === 0 ? 1.1 : 1}
                  strokeDasharray={tick === 0 ? '4 4' : undefined}
                />
                <text
                  x={padL - 8}
                  y={y}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="text-[10px] font-mono fill-slate-400"
                >
                  {tick > 0 ? `+${tick.toFixed(1)}` : tick.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Baseline valence dashed curve */}
          {showBaselineOverlay && (
            <path
              d={buildPath((s) => s.baseline.valence)}
              fill="none"
              stroke="#475569"
              strokeWidth={1.6}
              strokeDasharray="5 4"
            />
          )}

          {/* Active short-term curves */}
          {CHANNELS.filter((c) => activeChannels.has(c.key)).map((ch) => (
            <g key={ch.key}>
              <path
                d={buildPath((s) => s.shortTerm[ch.key])}
                fill="none"
                stroke={ch.color}
                strokeWidth={2}
              />
              {snapshots.map((s, i) => (
                <circle
                  key={`${ch.key}-${s.messageId}`}
                  cx={xFor(i)}
                  cy={yFor(s.shortTerm[ch.key])}
                  r={hoverIdx === i ? 4 : 2.5}
                  fill={ch.color}
                  stroke="#FFFFFF"
                  strokeWidth={1}
                />
              ))}
            </g>
          ))}

          {/* Hover vertical guide & invisible hit columns */}
          {hoverIdx !== null && snapshots[hoverIdx] && (
            <line
              x1={xFor(hoverIdx)}
              y1={padT}
              x2={xFor(hoverIdx)}
              y2={height - padB}
              stroke="#0F172A"
              strokeWidth={1}
              strokeDasharray="2 2"
            />
          )}

          {snapshots.map((s, i) => {
            const x = xFor(i);
            const colW = snapshots.length > 1 ? plotW / (snapshots.length - 1) : plotW;
            return (
              <g key={`hit-${s.messageId}`}>
                <text
                  x={x}
                  y={height - 8}
                  textAnchor="middle"
                  className="text-[10px] font-mono fill-slate-500"
                >
                  t{s.stepIndex}
                </text>
                <rect
                  x={x - colW / 2}
                  y={padT}
                  width={colW}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(i)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
