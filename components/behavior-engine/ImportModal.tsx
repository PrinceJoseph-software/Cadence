'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { useComplexityMode } from '@/components/behavior-engine/ComplexityModeContext';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { IMPORT_EXTRA_I18N } from '@/lib/behavior-engine/i18n-import-extra';
import { SANDBOX_I18N } from '@/lib/behavior-engine/i18n-sandbox';
import {
  detectParticipantsFromWhatsApp,
  parseJsonChatExport,
  parseWhatsAppExport,
} from '@/lib/behavior-engine/parsers';
import type { DateOrder } from '@/lib/behavior-engine/parsers';
import type { ContextType, MessageEvent } from '@/lib/behavior-engine/types';

const MAX_IMPORT_MB = 5;

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (messages: MessageEvent[], context: ContextType, participantLabel: string) => void;
}

const SAMPLE_WHATSAPP_SNIPPET = `[11/28/26, 10:12:00 AM] Jordan: Hey! Just checking in on whether Saturday still works for the studio walkthrough?
[11/28/26, 10:15:30 AM] Alex: Yes! 2pm works great for me. Did you want me to bring the lighting specs?
[11/28/26, 10:18:45 AM] Jordan: That would be super helpful, thank you!! Also feel free to bring rough sketches if you have them.
[11/28/26, 4:40:00 PM] Alex: Ran into a delay with the vendor quote—might have to push Saturday to next week.
[11/28/26, 9:15:00 PM] Jordan: Oh okay, I guess we can figure out another time maybe.`;

export function ImportModal({ isOpen, onClose, onImport }: ImportModalProps) {
  const { isSimple } = useComplexityMode();
  const { language, t, full, isRtl } = useLanguage();
  const imp = SANDBOX_I18N[language].extras.importExtra;
  const ix = IMPORT_EXTRA_I18N[language];

  const [format, setFormat] = useState<'whatsapp' | 'json'>('whatsapp');
  const [rawText, setRawText] = useState(SAMPLE_WHATSAPP_SNIPPET);
  const [selfName, setSelfName] = useState('Alex');
  const [context, setContext] = useState<ContextType>('work');
  const [error, setError] = useState<string | null>(null);
  const [dateOrder, setDateOrder] = useState<DateOrder | 'auto'>('auto');
  const [otherName, setOtherName] = useState('');

  const detectedNames = useMemo(() => {
    if (format !== 'whatsapp') return [];
    return detectParticipantsFromWhatsApp(rawText);
  }, [rawText, format]);

  // Dialog behaviour: focus moves into the dialog on open, Escape closes it, and focus returns to
  // the element that opened it.
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    dialogRef.current?.querySelector<HTMLElement>('input, select, textarea, button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  const normalizedSelf = selfName.trim().toLowerCase();
  const otherCandidates = detectedNames.filter((n) => n.toLowerCase() !== normalizedSelf);
  const isGroupChat = otherCandidates.length > 1;
  const effectiveOther = isGroupChat
    ? otherCandidates.includes(otherName)
      ? otherName
      : otherCandidates[0]
    : undefined;
  const selfMissing =
    format === 'whatsapp' &&
    detectedNames.length > 0 &&
    !detectedNames.some((n) => n.toLowerCase() === normalizedSelf);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_IMPORT_MB * 1024 * 1024) {
      setError(ix.fileTooLarge.replace('{mb}', String(MAX_IMPORT_MB)));
      e.target.value = '';
      return;
    }
    const text = await file.text();
    setRawText(text);
    if (file.name.endsWith('.json')) {
      setFormat('json');
    } else {
      setFormat('whatsapp');
      const names = detectParticipantsFromWhatsApp(text);
      if (names.length > 0 && !names.includes(selfName)) {
        setSelfName(names[0]);
      }
    }
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const parsed =
        format === 'whatsapp'
          ? parseWhatsAppExport(rawText, selfName, context, { dateOrder, otherName: effectiveOther })
          : parseJsonChatExport(rawText, selfName, context);

      if (parsed.length === 0) {
        setError(full.importModal.emptyError);
        return;
      }

      const otherMsg = parsed.find((m) => m.sender === 'other');
      if (!otherMsg) {
        setError(ix.noOtherMessages);
        return;
      }
      const label = otherMsg ? otherMsg.senderName : full.workbench.importedPrefix;
      onImport(parsed, context, label);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : full.importModal.emptyError);
    }
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
    >
      <div
        ref={dialogRef}
        className="bg-white border border-[#E4E7EC] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-lg"
      >
        <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-center justify-between">
          <div>
            <h2 id="import-modal-title" className="font-display text-base font-semibold tracking-[-0.01em] text-slate-950">
              {isSimple ? full.importModal.titleSimple : full.importModal.titleAdvanced}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {isSimple ? imp.subtitleSimple : imp.subtitleAdvanced}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-600 hover:text-slate-950 rounded-lg cursor-pointer"
            aria-label={full.importModal.cancel}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-0.5 p-1 bg-[#F1F3F6] rounded-lg">
              <button
                type="button"
                onClick={() => setFormat('whatsapp')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  format === 'whatsapp' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
                }`}
              >
                {imp.whatsappTab}
              </button>
              <button
                type="button"
                onClick={() => setFormat('json')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  format === 'json' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
                }`}
              >
                {imp.jsonTab}
              </button>
            </div>

            <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium border border-[#E4E7EC] rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              {full.importModal.uploadFile}
              <input
                type="file"
                accept=".txt,.json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="import-self-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                {full.importModal.selfNameLabel}
              </label>
              <input
                id="import-self-name"
                type="text"
                value={selfName}
                onChange={(e) => setSelfName(e.target.value)}
                required
                className="w-full text-xs border border-[#E4E7EC] rounded-lg px-3 py-2 text-slate-950 focus:outline-none focus:border-blue-600"
              />
              {detectedNames.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[11px] text-slate-600">
                  <span>{imp.detected}</span>
                  {detectedNames.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setSelfName(name)}
                      className={`underline hover:text-slate-950 cursor-pointer ${
                        selfName.toLowerCase() === name.toLowerCase() ? 'font-semibold text-blue-700' : ''
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="import-context" className="block text-xs font-medium text-slate-700 mb-1.5">
                {isSimple ? imp.contextSimple : imp.contextAdvanced}
              </label>
              <select
                id="import-context"
                value={context}
                onChange={(e) => setContext(e.target.value as ContextType)}
                className="w-full text-xs border border-[#E4E7EC] rounded-lg px-3 py-2 text-slate-950 bg-white focus:outline-none focus:border-blue-600 cursor-pointer"
              >
                <option value="work">{isSimple ? t.contexts.work.simplified : t.contexts.work.technical}</option>
                <option value="casual">{isSimple ? t.contexts.casual.simplified : t.contexts.casual.technical}</option>
                <option value="conflict">{isSimple ? t.contexts.conflict.simplified : t.contexts.conflict.technical}</option>
                <option value="deep">{isSimple ? t.contexts.deep.simplified : t.contexts.deep.technical}</option>
              </select>
            </div>
          </div>

          {selfMissing && (
            <p role="alert" className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              {ix.selfNotFound}
            </p>
          )}

          {format === 'whatsapp' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="import-date-order" className="block text-xs font-medium text-slate-700 mb-1.5">
                  {ix.dateOrderLabel}
                </label>
                <select
                  id="import-date-order"
                  value={dateOrder}
                  onChange={(e) => setDateOrder(e.target.value as DateOrder | 'auto')}
                  className="w-full text-xs border border-[#E4E7EC] rounded-lg px-3 py-2 text-slate-950 bg-white focus:outline-none focus:border-blue-600 cursor-pointer"
                >
                  <option value="auto">{ix.dateAuto}</option>
                  <option value="DMY">{ix.dateDMY}</option>
                  <option value="MDY">{ix.dateMDY}</option>
                  <option value="YMD">{ix.dateYMD}</option>
                </select>
              </div>
              {isGroupChat && (
                <div>
                  <label htmlFor="import-other" className="block text-xs font-medium text-slate-700 mb-1.5">
                    {ix.otherLabel}
                  </label>
                  <select
                    id="import-other"
                    value={effectiveOther}
                    onChange={(e) => setOtherName(e.target.value)}
                    className="w-full text-xs border border-[#E4E7EC] rounded-lg px-3 py-2 text-slate-950 bg-white focus:outline-none focus:border-blue-600 cursor-pointer"
                  >
                    {otherCandidates.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-slate-600 mt-1">{ix.otherHint}</p>
                </div>
              )}
            </div>
          )}

          <div>
            <label htmlFor="import-raw-text" className="block text-xs font-medium text-slate-700 mb-1.5">
              {isSimple ? imp.pasteSimple : imp.pasteAdvanced}
            </label>
            <textarea
              id="import-raw-text"
              dir="auto"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              rows={8}
              className="w-full font-mono text-xs border border-[#E4E7EC] rounded-lg p-3 text-slate-800 bg-[#F6F7F9] focus:outline-none focus:border-blue-600"
            />
          </div>

          <p className="text-xs text-slate-600">{ix.privacyNote}</p>

          {error && (
            <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E4E7EC]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
            >
              {full.importModal.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-slate-950 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              {isSimple ? imp.submitSimple : imp.submitAdvanced}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
