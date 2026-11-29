'use client';

import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, FileText, FolderTree } from 'lucide-react';
import { useComplexityMode } from '@/components/behavior-engine/ComplexityModeContext';
import { InfoTooltip } from '@/components/behavior-engine/InfoTooltip';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { PYTHON_REPO_FILES } from '@/lib/python-repo';

export function RepoExplorerView() {
  const { isSimple } = useComplexityMode();
  const { full } = useLanguage();
  const [selectedPath, setSelectedPath] = useState<string>('src/behavior_engine/engine/state.py');
  const [filter, setFilter] = useState('');
  const [copied, setCopied] = useState(false);

  const filteredFiles = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return PYTHON_REPO_FILES;
    return PYTHON_REPO_FILES.filter(
      (f) => f.path.toLowerCase().includes(q) || f.summary.toLowerCase().includes(q)
    );
  }, [filter]);

  const activeFile = useMemo(
    () =>
      PYTHON_REPO_FILES.find((f) => f.path === selectedPath) ??
      filteredFiles[0] ??
      PYTHON_REPO_FILES[0],
    [selectedPath, filteredFiles]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold tracking-[-0.01em] text-slate-950 inline-flex items-center gap-2">
            <span>
              {isSimple
                ? 'Downloadable Python Codebase'
                : 'Python 3.11+ Repository: behavior-engine'}
            </span>
            {isSimple && (
              <InfoTooltip text={full.tooltips.codeAndMath} label="About Codebase" />
            )}
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            {isSimple
              ? `Browse or download all ${PYTHON_REPO_FILES.length} source files to run Cadence privately on your own computer.`
              : `${PYTHON_REPO_FILES.length} complete files · FastAPI + SQLAlchemy 2.0 + Pydantic v2 + Rich CLI + Pytest suite`}
          </p>
        </div>

        <a
          href="/api/export-repo"
          download="behavior-engine.zip"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-950 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          Download behavior-engine.zip
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* File Tree */}
        <div className="lg:col-span-4 bg-white border border-[#E4E7EC] rounded-xl overflow-hidden">
          <div className="p-3.5 border-b border-[#E4E7EC] flex items-center gap-2">
            <FolderTree className="w-4 h-4 text-slate-600 shrink-0" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter repository files..."
              className="w-full text-xs bg-[#F6F7F9] border border-[#E4E7EC] rounded-lg px-2.5 py-1.5 text-slate-900 focus:outline-none focus:border-blue-600"
            />
          </div>
          <div className="max-h-[600px] overflow-y-auto divide-y divide-[#F1F3F6]">
            {filteredFiles.map((file) => {
              const isSelected = file.path === activeFile.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`w-full text-left px-4 py-2.5 flex items-start gap-2.5 transition-colors cursor-pointer ${
                    isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  {file.language === 'python' ? (
                    <FileCode2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        isSelected ? 'text-blue-600' : 'text-slate-500'
                      }`}
                    />
                  ) : (
                    <FileText
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        isSelected ? 'text-blue-600' : 'text-slate-500'
                      }`}
                    />
                  )}
                  <div className="min-w-0">
                    <div
                      className={`font-mono text-xs truncate ${
                        isSelected ? 'text-blue-800 font-semibold' : 'text-slate-800'
                      }`}
                    >
                      {file.path}
                    </div>
                    <div className="text-[11px] text-slate-600 truncate mt-0.5">
                      {file.summary}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Code Viewer */}
        <div className="lg:col-span-8 bg-white border border-[#E4E7EC] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E4E7EC] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="font-mono text-xs font-semibold text-slate-950 truncate">
                behavior-engine/{activeFile.path}
              </div>
              <div className="text-xs text-slate-600 truncate mt-0.5">
                {activeFile.summary}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E4E7EC] rounded-lg text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-700" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copied ? 'Copied' : 'Copy File'}
            </button>
          </div>
          <pre tabIndex={0} className="p-5 text-xs font-mono leading-relaxed text-slate-800 bg-[#F6F7F9] overflow-x-auto max-h-[600px] overflow-y-auto">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
