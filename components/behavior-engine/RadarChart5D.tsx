'use client';

import React, { useMemo, useState } from 'react';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import type { StateVector5D } from '@/lib/behavior-engine/types';

interface RadarChart5DProps {
  shortTerm: StateVector5D;
  baseline: StateVector5D;
  observation: StateVector5D;
  driftVelocity: StateVector5D;
}

export function RadarChart5D({
  shortTerm,
  baseline,
  observation,
  driftVelocity,
}: RadarChart5DProps) {
  const { language, full, bundle } = useLanguage();
  const cText = bundle.sandbox.extras.charts;
  const [hoveredAxis, setHoveredAxis] = useState<keyof StateVector5D | null>(null);
  const [showObs, setShowObs] = useState(true);

  const AXES = useMemo<Array<{ key: keyof StateVector5D; label: string; symbol: string }>>(
    () => [
      { key: 'valence', label: full.signals.positivity, symbol: 'v' },
      { key: 'arousal', label: full.signals.urgency, symbol: 'a' },
      { key: 'engagement', label: full.signals.effort, symbol: 'e' },
      { key: 'directness', label: full.signals.directness, symbol: 'd' },
      { key: 'trust', label: full.signals.sync, symbol: 'τ' },
    ],
    [full.signals]
  );

  const cx = 160;
  const cy = 152;
  const maxR = 104;

  // Map [-1, 1] -> [0.15 * maxR, maxR] so -1 sits cleanly inside inner ring and 0 is midpoint
  const mapRadius = (val: number) => ((val + 1) / 2) * (maxR * 0.85) + maxR * 0.15;

  const pointAt = (index: number, radius: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / AXES.length;
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  };

  const polygonPoints = (vec: StateVector5D) =>
    AXES.map((ax, i) => {
      const p = pointAt(i, mapRadius(vec[ax.key]));
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');

  const gridLevels = [-1, -0.5, 0, 0.5, 1];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E4E7EC]">
        <div>
          <h2 className="font-display text-sm font-semibold tracking-[-0.01em] text-slate-950">
            {cText.radarTitle}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {cText.radarSub}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowObs((prev) => !prev)}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            showObs
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : 'bg-white border-[#E4E7EC] text-slate-600 hover:text-slate-950'
          }`}
        >
          {showObs ? cText.hideVertices : cText.showVertices}
        </button>
      </div>

      <div className="grid grid-cols-1 min-[1800px]:grid-cols-12 gap-4 pt-4 items-center flex-1">
        <div className="min-[1800px]:col-span-7 flex justify-center">
          <svg
            viewBox="-140 0 600 304"
            className="w-full max-w-[480px] h-auto select-none"
            role="img"
            aria-label="5-dimensional behavioral state vector radar chart"
          >
            {/* Concentric grid polygons */}
            {gridLevels.map((lvl) => {
              const r = mapRadius(lvl);
              const pts = AXES.map((_, i) => {
                const p = pointAt(i, r);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              }).join(' ');
              const isZero = lvl === 0;
              return (
                <polygon
                  key={lvl}
                  points={pts}
                  fill="none"
                  stroke={isZero ? '#94A3B8' : '#E2E8F0'}
                  strokeWidth={isZero ? 1.2 : 1}
                  strokeDasharray={isZero ? '3 3' : undefined}
                />
              );
            })}

            {/* Radial axis spokes */}
            {AXES.map((ax, i) => {
              const outer = pointAt(i, maxR);
              const labelPos = pointAt(i, maxR + 22);
              const isActive = hoveredAxis === ax.key;
              return (
                <g key={ax.key}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={outer.x}
                    y2={outer.y}
                    stroke={isActive ? '#2563EB' : '#CBD5E1'}
                    strokeWidth={isActive ? 1.5 : 1}
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    // Side labels grow away from the chart so long names are never clipped.
                    textAnchor={labelPos.x > cx + 5 ? 'start' : labelPos.x < cx - 5 ? 'end' : 'middle'}
                    dominantBaseline="middle"
                    className={`text-[11px] font-mono ${
                      isActive ? 'fill-blue-700 font-semibold' : 'fill-slate-600'
                    }`}
                  >
                    {ax.symbol} · {ax.label}
                  </text>
                </g>
              );
            })}

            {/* Zero-ring numeric annotation */}
            <text
              x={cx + 4}
              y={cy - mapRadius(0) + 10}
              className="text-[9px] font-mono fill-slate-400"
            >
              0.0
            </text>

            {/* Long-term baseline S_base */}
            <polygon
              points={polygonPoints(baseline)}
              fill="rgba(100, 116, 139, 0.10)"
              stroke="#475569"
              strokeWidth={1.75}
              strokeDasharray="5 3"
            />

            {/* Short-term mood S_short */}
            <polygon
              points={polygonPoints(shortTerm)}
              fill="rgba(37, 99, 235, 0.16)"
              stroke="#2563EB"
              strokeWidth={2.25}
            />

            {/* Instantaneous O_t polygon & vertices */}
            {showObs && (
              <>
                <polygon
                  points={polygonPoints(observation)}
                  fill="none"
                  stroke="#D97706"
                  strokeWidth={1.25}
                  strokeOpacity={0.75}
                />
                {AXES.map((ax, i) => {
                  const p = pointAt(i, mapRadius(observation[ax.key]));
                  return (
                    <circle
                      key={`obs-${ax.key}`}
                      cx={p.x}
                      cy={p.y}
                      r={3}
                      fill="#D97706"
                      stroke="#FFFFFF"
                      strokeWidth={1}
                    />
                  );
                })}
              </>
            )}

            {/* Interactive vertices for S_short */}
            {AXES.map((ax, i) => {
              const p = pointAt(i, mapRadius(shortTerm[ax.key]));
              const isActive = hoveredAxis === ax.key;
              return (
                <circle
                  key={`short-${ax.key}`}
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? 5 : 3.5}
                  fill="#2563EB"
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredAxis(ax.key)}
                  onMouseLeave={() => setHoveredAxis(null)}
                />
              );
            })}
          </svg>
        </div>

        {/* Tabular coordinate comparison table */}
        <div className="min-[1800px]:col-span-5">
          <div className="flex items-center gap-4 text-[11px] text-slate-600 pb-2.5 border-b border-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-blue-600 inline-block" />
              S_short
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-600 inline-block" />
              S_base
            </span>
            {showObs && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-600 inline-block" />
                O_t
              </span>
            )}
          </div>

          <table className="w-full text-xs mt-1">
            <thead>
              <tr className="text-slate-500 font-mono text-[11px] border-b border-slate-100">
                <th className="py-1.5 text-left font-medium">Axis</th>
                <th className="py-1.5 ps-3 text-right font-medium">Short</th>
                <th className="py-1.5 ps-3 text-right font-medium">Base</th>
                <th className="py-1.5 ps-3 text-right font-medium">dS/dt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {AXES.map((ax) => {
                const s = shortTerm[ax.key];
                const b = baseline[ax.key];
                const d = driftVelocity[ax.key];
                const isActive = hoveredAxis === ax.key;
                return (
                  <tr
                    key={ax.key}
                    onMouseEnter={() => setHoveredAxis(ax.key)}
                    onMouseLeave={() => setHoveredAxis(null)}
                    className={`transition-colors ${
                      isActive ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2 font-sans font-medium text-slate-700">
                      <span className="font-mono text-slate-500 mr-1.5">{ax.symbol}</span>
                      {ax.label}
                    </td>
                    <td
                      className={`py-2 ps-3 text-right font-medium whitespace-nowrap ${
                        s >= 0.15
                          ? 'text-emerald-700'
                          : s <= -0.15
                            ? 'text-rose-700'
                            : 'text-slate-700'
                      }`}
                    >
                      {s >= 0 ? '+' : ''}
                      {s.toFixed(2)}
                    </td>
                    <td className="py-2 ps-3 text-right text-slate-600 whitespace-nowrap">
                      {b >= 0 ? '+' : ''}
                      {b.toFixed(2)}
                    </td>
                    <td
                      className={`py-2 ps-3 text-right whitespace-nowrap ${
                        d > 0.05
                          ? 'text-emerald-600'
                          : d < -0.05
                            ? 'text-amber-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {d >= 0 ? '+' : ''}
                      {d.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
