'use client';

import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import {
  CadenceLogo,
  CadenceMark,
  getCadenceSvgMarkup,
  type CadenceMarkVariant,
} from '@/components/brand/CadenceLogo';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { LANDING_I18N } from '@/lib/behavior-engine/i18n-landing';

type StageMode = 'light' | 'dark' | 'badge';

export function BrandIdentityShowcase() {
  const { language } = useLanguage();
  const bText = LANDING_I18N[language].brand;

  const [stageMode, setStageMode] = useState<StageMode>('light');
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [copiedSvg, setCopiedSvg] = useState<boolean>(false);

  const exportVariant: CadenceMarkVariant =
    stageMode === 'dark' ? 'inverted' : stageMode === 'badge' ? 'badge' : 'default';

  const handleDownloadSvg = () => {
    const svg = getCadenceSvgMarkup(exportVariant);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `cadence-logo-${stageMode}.svg`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handleCopySvg = async () => {
    try {
      await navigator.clipboard.writeText(getCadenceSvgMarkup(exportVariant));
      setCopiedSvg(true);
      setTimeout(() => setCopiedSvg(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const isDarkStage = stageMode === 'dark';

  return (
    <div className="bg-white border border-[#E4E7EC] rounded-2xl overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Interactive Logo Stage */}
        <div
          className={`lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between min-h-[300px] transition-colors duration-200 ${
            isDarkStage
              ? 'bg-slate-950 text-white'
              : 'bg-[#FAFBFC] text-slate-950 border-b lg:border-b-0 lg:border-r border-[#E4E7EC]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Logo surface preview"
              className={`inline-flex items-center p-0.5 rounded-lg border text-xs font-medium ${
                isDarkStage
                  ? 'border-slate-800 bg-slate-900'
                  : 'border-[#E4E7EC] bg-white'
              }`}
            >
              {(
                [
                  { id: 'light', label: bText.lightTab },
                  { id: 'dark', label: bText.darkTab },
                  { id: 'badge', label: bText.badgeTab },
                ] as const
              ).map((tab) => {
                const active = stageMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStageMode(tab.id)}
                    className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? isDarkStage
                          ? 'bg-white text-slate-950'
                          : 'bg-slate-950 text-white'
                        : isDarkStage
                          ? 'text-slate-500 hover:text-white'
                          : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {stageMode !== 'badge' && (
              <button
                type="button"
                onClick={() => setShowGrid((prev) => !prev)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  showGrid
                    ? isDarkStage
                      ? 'border-blue-500/60 text-blue-300 bg-blue-950/40'
                      : 'border-blue-200 text-blue-700 bg-blue-50'
                    : isDarkStage
                      ? 'border-slate-800 text-slate-500 hover:text-white'
                      : 'border-[#E4E7EC] text-slate-600 hover:text-slate-950 bg-white'
                }`}
              >
                {showGrid ? bText.hideGrid : bText.showGrid}
              </button>
            )}
          </div>

          {/* Center Specimen */}
          <div className="my-10 flex flex-wrap items-center justify-center gap-8 sm:gap-12" dir="ltr">
            {stageMode === 'badge' ? (
              <div className="flex items-center gap-8">
                <CadenceMark size={96} variant="badge" />
                <CadenceMark size={52} variant="badge" />
                <CadenceMark size={28} variant="badge" />
              </div>
            ) : (
              <>
                <CadenceMark
                  size={84}
                  variant={isDarkStage ? 'inverted' : 'default'}
                  showGrid={showGrid}
                />
                <div
                  className={`h-14 w-px hidden sm:block ${
                    isDarkStage ? 'bg-slate-800' : 'bg-[#E4E7EC]'
                  }`}
                />
                <CadenceLogo
                  size="lg"
                  variant={isDarkStage ? 'inverted' : 'default'}
                />
              </>
            )}
          </div>

          {/* Specimen Footer */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-current/10">
            <div
              dir="ltr"
              className={`text-xs font-mono tabular-nums ${
                isDarkStage ? 'text-slate-500' : 'text-slate-600'
              }`}
            >
              {bText.specLine}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopySvg}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isDarkStage
                    ? 'border-slate-700 text-slate-200 hover:bg-slate-900'
                    : 'border-[#E4E7EC] text-slate-700 bg-white hover:bg-slate-50'
                }`}
              >
                {copiedSvg ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{bText.copiedSvg}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{bText.copySvg}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadSvg}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isDarkStage
                    ? 'bg-white text-slate-950 hover:bg-slate-200'
                    : 'bg-slate-950 text-white hover:bg-slate-800'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>{bText.downloadSvg}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Geometry Spec */}
        <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-600">
              {bText.eyebrow}
            </p>
            <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.025em] text-slate-950">
              {bText.title}
            </h3>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              {bText.body}
            </p>
          </div>

          <div className="mt-7 space-y-3.5 text-xs border-t border-[#F1F3F6] pt-6">
            <div className="flex items-start justify-between gap-4">
              <span className="font-medium text-slate-950">{bText.row1}</span>
              <span dir="ltr" className="font-mono text-slate-600 text-right tabular-nums">
                r 12.75 · 318° → 130° · #0F172A
              </span>
            </div>
            <div className="flex items-start justify-between gap-4">
              <span className="font-medium text-slate-950">{bText.row2}</span>
              <span dir="ltr" className="font-mono text-slate-600 text-right tabular-nums">
                r 7.00 · 230° → 42° · #2563EB
              </span>
            </div>
            <div className="flex items-start justify-between gap-4">
              <span className="font-medium text-slate-950">{bText.row3}</span>
              <span dir="ltr" className="font-mono text-slate-600 text-right tabular-nums">
                {bText.row3Val}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
