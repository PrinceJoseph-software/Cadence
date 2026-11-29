'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { useComplexityMode } from '@/components/behavior-engine/ComplexityModeContext';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { GROUP_I18N } from '@/lib/behavior-engine/i18n-group';
import { IMPORT_EXTRA_I18N } from '@/lib/behavior-engine/i18n-import-extra';
import { SANDBOX_I18N } from '@/lib/behavior-engine/i18n-sandbox';
import { ALL_IMPORTERS, detectFormat, importConversation, toEvents } from '@/lib/behavior-engine/importers';
import type { RawConversation } from '@/lib/behavior-engine/importers';
import type { ContextType, MessageEvent } from '@/lib/behavior-engine/types';

const MAX_IMPORT_MB = 5;
type DateOrder = 'auto' | 'DMY' | 'MDY' | 'YMD';

export interface ImportResult {
  /** every message, all participants (roles: self / other) */
  events: MessageEvent[];
  context: ContextType;
  /** the person the one-to-one analysis focuses on, or null for the whole group */
  focus: string | null;
  /** non-self participants, most active first */
  others: string[];
  title?: string;
}

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (result: ImportResult) => void;
}

const SAMPLE_WHATSAPP_SNIPPET = `[11/28/26, 10:12:00 AM] Jordan: Hey! Just checking in on whether Saturday still works for the studio walkthrough?
[11/28/26, 10:15:30 AM] Alex: Yes! 2pm works great for me. Did you want me to bring the lighting specs?
[11/28/26, 10:18:45 AM] Jordan: That would be super helpful, thank you!! Also feel free to bring rough sketches if you have them.
[11/28/26, 4:40:00 PM] Alex: Ran into a delay with the vendor quote—might have to push Saturday to next week.
[11/28/26, 9:15:00 PM] Jordan: Oh okay, I guess we can figure out another time maybe.`;

const FIELD =
  'w-full text-xs border border-[#E4E7EC] rounded-lg px-3 py-2 text-slate-950 bg-white focus:outline-none focus:border-blue-600';

export function ImportModal({ isOpen, onClose, onImport }: ImportModalProps) {
  const { isSimple } = useComplexityMode();
  const { language, t, full, isRtl } = useLanguage();
  const imp = SANDBOX_I18N[language].extras.importExtra;
  const ix = IMPORT_EXTRA_I18N[language];
  const g = GROUP_I18N[language];

  const [rawText, setRawText] = useState(SAMPLE_WHATSAPP_SNIPPET);
  const [fileName, setFileName] = useState<string | undefined>(undefined);
  const [format, setFormat] = useState<string>('auto');
  const [selfName, setSelfName] = useState('Alex');
  const [context, setContext] = useState<ContextType>('work');
  const [error, setError] = useState<string | null>(null);
  const [dateOrder, setDateOrder] = useState<DateOrder>('auto');
  const [focusChoice, setFocusChoice] = useState<string>('__group__');

  const detected = useMemo(() => (rawText.trim() ? detectFormat(rawText, fileName) : null), [rawText, fileName]);
  const activeFormatId = format === 'auto' ? detected?.importer.id : format;

  // Parse on every edit so participants and warnings are visible before submitting.
  const parsed = useMemo((): { conv: RawConversation | null; err: string | null } => {
    if (!rawText.trim()) return { conv: null, err: null };
    try {
      return { conv: importConversation(rawText, { format, fileName, dateOrder }), err: null };
    } catch (e) {
      return { conv: null, err: e instanceof Error ? e.message : String(e) };
    }
  }, [rawText, format, fileName, dateOrder]);

  const participants = useMemo(() => parsed.conv?.participants ?? [], [parsed.conv]);

  // Adopt the export's own "this is you" hint (e.g. SMS / iMessage "Me") when the typed name is absent.
  const [hintSeen, setHintSeen] = useState<RawConversation | null>(null);
  if (parsed.conv !== hintSeen) {
    setHintSeen(parsed.conv);
    const conv = parsed.conv;
    if (conv && !conv.participants.some((p) => p.toLowerCase() === selfName.trim().toLowerCase())) {
      const hint = conv.selfHint && conv.participants.includes(conv.selfHint) ? conv.selfHint : conv.participants[0];
      if (hint) setSelfName(hint);
    }
  }

  const normalizedSelf = selfName.trim().toLowerCase();
  const others = participants.filter((n) => n.toLowerCase() !== normalizedSelf);
  const isGroupChat = others.length > 1;
  const effectiveFocus = !isGroupChat ? (others[0] ?? null) : others.includes(focusChoice) ? focusChoice : null;
  const selfMissing = participants.length > 0 && !participants.some((n) => n.toLowerCase() === normalizedSelf);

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

  if (!isOpen) return null;

  const loadFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_IMPORT_MB * 1024 * 1024) {
      setError(ix.fileTooLarge.replace('{mb}', String(MAX_IMPORT_MB)));
      return;
    }
    setRawText(await file.text());
    setFileName(file.name);
    setFormat('auto');
    setFocusChoice('__group__');
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!parsed.conv) {
      setError(parsed.err ? g.unknownFormat : full.importModal.emptyError);
      return;
    }
    const { events } = toEvents(parsed.conv, { selfName, context });
    if (events.length === 0) {
      setError(full.importModal.emptyError);
      return;
    }
    if (!events.some((m) => m.sender === 'other')) {
      setError(ix.noOtherMessages);
      return;
    }
    onImport({ events, context, focus: effectiveFocus, others, title: parsed.conv.title });
    onClose();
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
            <p className="text-xs text-slate-600 mt-0.5">{g.dropHint}</p>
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
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void loadFile(e.dataTransfer.files?.[0]);
            }}
            className="flex flex-col items-center justify-center gap-1.5 px-4 py-5 border border-dashed border-[#C9CED6] rounded-xl text-center cursor-pointer hover:bg-slate-50"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-800">
              <Upload className="w-3.5 h-3.5" />
              {g.chooseFile}
              {fileName && <span className="font-normal text-slate-600">· {fileName}</span>}
            </span>
            <span className="text-[11px] text-slate-600 max-w-md">{g.supported}</span>
            <input
              type="file"
              accept=".txt,.json,.csv,.xml,.html,.htm"
              onChange={(e) => {
                void loadFile(e.target.files?.[0]);
                e.target.value = '';
              }}
              className="sr-only"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="import-format" className="block text-xs font-medium text-slate-700 mb-1.5">
                {g.formatLabel}
              </label>
              <select id="import-format" value={format} onChange={(e) => setFormat(e.target.value)} className={`${FIELD} cursor-pointer`}>
                <option value="auto">
                  {g.formatAuto}
                  {format === 'auto' && detected ? ` — ${detected.importer.label}` : ''}
                </option>
                {ALL_IMPORTERS.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.label}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-600 mt-1" aria-live="polite">
                {parsed.conv
                  ? `${g.detectedFormat}: ${ALL_IMPORTERS.find((i) => i.id === activeFormatId)?.label ?? activeFormatId} · ${parsed.conv.messages.length} ${g.messages}`
                  : parsed.err && rawText.trim()
                    ? g.unknownFormat
                    : ''}
              </p>
            </div>

            <div>
              <label htmlFor="import-context" className="block text-xs font-medium text-slate-700 mb-1.5">
                {isSimple ? imp.contextSimple : imp.contextAdvanced}
              </label>
              <select
                id="import-context"
                value={context}
                onChange={(e) => setContext(e.target.value as ContextType)}
                className={`${FIELD} cursor-pointer`}
              >
                <option value="work">{isSimple ? t.contexts.work.simplified : t.contexts.work.technical}</option>
                <option value="casual">{isSimple ? t.contexts.casual.simplified : t.contexts.casual.technical}</option>
                <option value="conflict">{isSimple ? t.contexts.conflict.simplified : t.contexts.conflict.technical}</option>
                <option value="deep">{isSimple ? t.contexts.deep.simplified : t.contexts.deep.technical}</option>
              </select>
            </div>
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
                className={FIELD}
              />
              {participants.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[11px] text-slate-600">
                  <span>{imp.detected}</span>
                  {participants.slice(0, 12).map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setSelfName(name)}
                      className={`underline hover:text-slate-950 cursor-pointer ${
                        normalizedSelf === name.toLowerCase() ? 'font-semibold text-blue-700' : ''
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                  {participants.length > 12 && <span>+{participants.length - 12}</span>}
                </div>
              )}
            </div>

            {activeFormatId === 'whatsapp' && (
              <div>
                <label htmlFor="import-date-order" className="block text-xs font-medium text-slate-700 mb-1.5">
                  {ix.dateOrderLabel}
                </label>
                <select
                  id="import-date-order"
                  value={dateOrder}
                  onChange={(e) => setDateOrder(e.target.value as DateOrder)}
                  className={`${FIELD} cursor-pointer`}
                >
                  <option value="auto">{ix.dateAuto}</option>
                  <option value="DMY">{ix.dateDMY}</option>
                  <option value="MDY">{ix.dateMDY}</option>
                  <option value="YMD">{ix.dateYMD}</option>
                </select>
              </div>
            )}
          </div>

          {selfMissing && (
            <p role="alert" className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              {ix.selfNotFound}
            </p>
          )}

          {isGroupChat && (
            <div>
              <label htmlFor="import-other" className="block text-xs font-medium text-slate-700 mb-1.5">
                {ix.otherLabel}
              </label>
              <select
                id="import-other"
                value={effectiveFocus ?? '__group__'}
                onChange={(e) => setFocusChoice(e.target.value)}
                className={`${FIELD} cursor-pointer`}
              >
                <option value="__group__">{g.wholeGroup}</option>
                {others.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-600 mt-1">{g.groupHint}</p>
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
              onChange={(e) => {
                setRawText(e.target.value);
                setFileName(undefined);
              }}
              rows={8}
              className="w-full font-mono text-xs border border-[#E4E7EC] rounded-lg p-3 text-slate-800 bg-[#F6F7F9] focus:outline-none focus:border-blue-600"
            />
          </div>

          {parsed.conv && parsed.conv.warnings.length > 0 && (
            <ul className="text-[11px] text-amber-800 list-disc ps-5 space-y-0.5">
              {parsed.conv.warnings.slice(0, 4).map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          )}

          <p className="text-xs text-slate-600">{ix.privacyNote}</p>

          {error && (
            <div role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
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
