'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Compass, Download, Globe, RotateCcw, Send, SlidersHorizontal, Upload } from 'lucide-react';
import { CadenceLogo } from '@/components/brand/CadenceLogo';
import { useComplexityMode } from '@/components/behavior-engine/ComplexityModeContext';
import { DriftTrajectoryChart } from '@/components/behavior-engine/DriftTrajectoryChart';
import type { ImportResult } from '@/components/behavior-engine/ImportModal';
import { InfoTooltip } from '@/components/behavior-engine/InfoTooltip';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { LsmMatrix } from '@/components/behavior-engine/LsmMatrix';
import { PlainModeView } from '@/components/behavior-engine/PlainModeView';
import { PolicyPanel } from '@/components/behavior-engine/PolicyPanel';
import { RadarChart5D } from '@/components/behavior-engine/RadarChart5D';
import dynamic from 'next/dynamic';
import { importConversation, toCadenceFormat, toEvents } from '@/lib/behavior-engine/importers';
import { SAMPLE_GROUP_CHAT } from '@/lib/behavior-engine/sample-group';
import { localePath } from '@/lib/site';
import { TOUR_STORAGE_KEY } from '@/lib/onboarding';

// Views other than the first one are loaded when opened, keeping their charts off the first load.
const OnboardingTour = dynamic(
  () => import('@/components/onboarding/OnboardingTour').then((m) => m.OnboardingTour),
  { ssr: false }
);
const ApiPlaygroundView = dynamic(
  () => import('@/components/behavior-engine/ApiPlaygroundView').then((m) => m.ApiPlaygroundView),
  { ssr: false, loading: () => <div className="p-6 text-xs text-slate-600">…</div> }
);
const FormulaLabView = dynamic(
  () => import('@/components/behavior-engine/FormulaLabView').then((m) => m.FormulaLabView),
  { ssr: false, loading: () => <div className="p-6 text-xs text-slate-600">…</div> }
);
const GroupView = dynamic(
  () => import('@/components/behavior-engine/GroupView').then((m) => m.GroupView),
  { ssr: false, loading: () => <div className="p-6 text-xs text-slate-600">…</div> }
);
const ImportModal = dynamic(
  () => import('@/components/behavior-engine/ImportModal').then((m) => m.ImportModal),
  { ssr: false }
);
const MathSpecView = dynamic(
  () => import('@/components/behavior-engine/MathSpecView').then((m) => m.MathSpecView),
  { ssr: false, loading: () => <div className="p-6 text-xs text-slate-600">…</div> }
);
const TransitionHeatmap = dynamic(
  () => import('@/components/behavior-engine/TransitionHeatmap').then((m) => m.TransitionHeatmap),
  { ssr: false, loading: () => <div className="p-6 text-xs text-slate-600">…</div> }
);

// The Python reference files (~100 kB) are only loaded when the repository tab is opened.
const RepoExplorerView = dynamic(
  () => import('@/components/behavior-engine/RepoExplorerView').then((m) => m.RepoExplorerView),
  { ssr: false, loading: () => <div className="p-6 text-xs text-slate-600">Loading…</div> }
);
import { ADAPTIVE_NAV_ITEMS } from '@/lib/behavior-engine/complexity';
import { PRESET_SCENARIOS, localizePresets } from '@/lib/behavior-engine/datasets';
import { runBehaviorEngine } from '@/lib/behavior-engine/engine';
import { LANGUAGE_OPTIONS } from '@/lib/behavior-engine/i18n-core';
import type {
  ArchetypeId,
  ContextType,
  EngineConfig,
  LanguageCode,
  MessageEvent,
  PolicyGoal,
} from '@/lib/behavior-engine/types';

type ActiveView = 'workbench' | 'group' | 'formulas' | 'transitions' | 'api' | 'repo_spec';

/** Keeps you plus one other participant: the one-to-one view of a group chat. */
function focusOn(events: MessageEvent[], person: string): MessageEvent[] {
  return events.filter((m) => m.sender === 'self' || m.senderName === person);
}

const CONTEXT_IDS: ContextType[] = ['work', 'casual', 'conflict', 'deep'];
const GOAL_IDS: PolicyGoal[] = [
  'de_escalate',
  'build_rapport',
  'extract_clarity',
  'maintain_equilibrium',
];

function archetypeToneClass(arch: ArchetypeId): string {
  switch (arch) {
    case 'receptive_warm':
      return 'text-emerald-700';
    case 'analytical_neutral':
      return 'text-blue-700';
    case 'guarded_defensive':
      return 'text-amber-700';
    case 'withdrawn_low_bandwidth':
      return 'text-slate-600';
    case 'volatile_high_arousal':
      return 'text-rose-700';
  }
}

export function BehaviorWorkbench() {
  return <BehaviorWorkbenchInner />;
}

function BehaviorWorkbenchInner() {
  const { isSimple, isAdvanced, setMode } = useComplexityMode();
  const { language, setLanguage, t, full, isRtl, bundle } = useLanguage();

  const localizedPresets = useMemo(() => localizePresets(bundle.presets), [bundle.presets]);
  const initialScenario = localizedPresets[0] ?? PRESET_SCENARIOS[0];

  const [activeView, setActiveViewRaw] = useState<ActiveView>('workbench');
  // The first view renders without an entrance animation so it is visible before hydration.
  const [hasSwitchedView, setHasSwitchedView] = useState(false);
  const setActiveView = (v: ActiveView) => {
    setHasSwitchedView(true);
    setActiveViewRaw(v);
  };
  const [repoSubTab, setRepoSubTab] = useState<'repo' | 'math'>('repo');
  const [scenarioId, setScenarioId] = useState<string>(initialScenario.id);
  const [participantLabel, setParticipantLabel] = useState<string>(initialScenario.participantName);
  const [messages, setMessages] = useState<MessageEvent[]>(initialScenario.messages);
  const [hasCustomEdits, setHasCustomEdits] = useState<boolean>(false);
  const [context, setContext] = useState<ContextType>(initialScenario.context);
  const [config, setConfig] = useState<EngineConfig>({
    alphaShort: 0.5,
    alphaBase: 0.05,
    driftWindow: 4,
    laplaceLambda: 1.0,
    goal: initialScenario.defaultGoal,
  });

  const effectiveConfig = useMemo<EngineConfig>(
    () => ({ ...config, language }),
    [config, language]
  );

  const [showTuning, setShowTuning] = useState(false);
  const [showMobileSettings, setShowMobileSettings] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showTour, setShowTour] = useState(false);
  // A group import keeps every participant here; `messages` holds the one-to-one focus.
  const [groupMessages, setGroupMessages] = useState<MessageEvent[] | null>(null);
  const [groupOthers, setGroupOthers] = useState<string[]>([]);
  const g = bundle.group;

  // Live simulator composer state
  const [simSender, setSimSender] = useState<'other' | 'self'>('other');
  const [simDelayMinutes, setSimDelayMinutes] = useState<number>(8);
  const [simText, setSimText] = useState<string>('');

  const result = useMemo(
    () => runBehaviorEngine(messages, context, effectiveConfig),
    [messages, context, effectiveConfig]
  );

  const nextSeqRef = useRef(1);

  const snapshotByMsgId = useMemo(() => {
    const map = new Map<string, (typeof result.snapshots)[number]>();
    for (const s of result.snapshots) map.set(s.messageId, s);
    return map;
  }, [result]);

  // When the language changes and the user has not edited or imported anything, swap the preset
  // conversation for its translation (titles alone used to change, messages stayed English).
  // Uses React's "adjust state while rendering" pattern rather than an effect.
  const [presetsSeen, setPresetsSeen] = useState(localizedPresets);
  if (presetsSeen !== localizedPresets) {
    setPresetsSeen(localizedPresets);
    const found = localizedPresets.find((s) => s.id === scenarioId);
    if (!hasCustomEdits && found) {
      setMessages(found.messages);
      setParticipantLabel(found.participantName);
    }
  }

  const handleSelectScenario = (id: string) => {
    const found = localizedPresets.find((s) => s.id === id);
    if (!found) return;
    setHasCustomEdits(false);
    setGroupMessages(null);
    setScenarioId(found.id);
    setParticipantLabel(found.participantName);
    setMessages(found.messages);
    setContext(found.context);
    setConfig((prev) => ({ ...prev, goal: found.defaultGoal }));
  };

  const handleResetScenario = () => {
    const found = localizedPresets.find((s) => s.id === scenarioId) ?? localizedPresets[0];
    setHasCustomEdits(false);
    setMessages(found.messages);
    setContext(found.context);
    setParticipantLabel(found.participantName);
  };

  const handleContextSwitch = (nextContext: ContextType) => {
    setContext(nextContext);
  };

  const appendSimulatedMessage = (
    sender: 'other' | 'self',
    text: string,
    delayMin: number
  ) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setHasCustomEdits(true);
    const seq = nextSeqRef.current++;
    const senderName =
      sender === 'self'
        ? t.stream.selfSimplified
        : participantLabel.split('(')[0].trim();

    setMessages((prev) => {
      const contextMsgs = prev.filter((m) => m.context === context);
      const lastTs =
        contextMsgs.length > 0
          ? new Date(contextMsgs[contextMsgs.length - 1].timestamp).getTime()
          : new Date('2026-11-29T00:00:00Z').getTime();
      const nextTs = new Date(lastTs + Math.max(1, delayMin) * 60_000).toISOString();

      const newMsg: MessageEvent = {
        id: `live_${seq}`,
        sender,
        senderName,
        timestamp: nextTs,
        text: trimmed,
        context,
      };
      return [...prev, newMsg];
    });
  };

  const handleComposerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    appendSimulatedMessage(simSender, simText, simDelayMinutes);
    setSimText('');
  };

  const handleInsertPolicyReply = (text: string) => {
    appendSimulatedMessage('self', text, 3);
    setSimSender('other');
  };

  const handleImportChat = ({ events, context: importedCtx, focus, others }: ImportResult) => {
    const isGroup = others.length > 1;
    const person = focus ?? others[0] ?? full.workbench.importedPrefix;
    setHasCustomEdits(true);
    setScenarioId('imported');
    setParticipantLabel(person);
    setContext(importedCtx);
    setGroupMessages(isGroup ? events : null);
    setGroupOthers(others);
    setMessages(isGroup ? focusOn(events, person) : events);
    if (isGroup && focus === null) setActiveView('group');
  };

  const handleLoadSampleGroup = () => {
    const conv = importConversation(SAMPLE_GROUP_CHAT);
    const { events } = toEvents(conv, { selfName: 'Maya', context: 'work' });
    const others = conv.participants.filter((p) => p !== 'Maya');
    handleImportChat({ events, context: 'work', focus: null, others });
  };

  const startTour = () => {
    setMode('simple');
    if (activeView !== 'workbench') setActiveView('workbench');
    setShowTour(true);
  };

  // First visit: start the guided tour once the page has painted (not when arriving to see the
  // sample group chat, and never again once finished or skipped).
  useEffect(() => {
    let seen = true;
    try {
      seen = window.localStorage.getItem(TOUR_STORAGE_KEY) === 'done';
    } catch {
      // storage blocked: do not auto-start, it could not be dismissed for good
    }
    if (seen || new URLSearchParams(window.location.search).has('sample')) return;
    const id = window.setTimeout(() => {
      setMode('simple');
      setShowTour(true);
    }, 900);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // `/workbench?sample=group` (linked from the landing page) opens the sample group chat directly.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('sample') !== 'group') return;
    const id = window.setTimeout(handleLoadSampleGroup, 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFocusChange = (person: string) => {
    if (!groupMessages) return;
    setParticipantLabel(person);
    setMessages(focusOn(groupMessages, person));
  };

  const handleExportCcf = () => {
    const source = (groupMessages ?? messages).filter((m) => m.context === context);
    const blob = new Blob([toCadenceFormat(source, participantLabel)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'conversation.cadence.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  const contextMessages = useMemo(
    () =>
      messages
        .filter((m) => m.context === context)
        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()),
    [messages, context]
  );

  const latest = result.latestSnapshot;

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-950">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white border-b border-[#E4E7EC] px-6 lg:px-8 h-14 flex items-center justify-between gap-8 sticky top-0 z-30">
        {/* Zone 1: Single-element Brand Lockup */}
        <Link href={localePath(language, '/')} className="whitespace-nowrap shrink-0">
          <CadenceLogo size="md" />
        </Link>

        {/* Zone 2: 5 single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium h-full">
          {ADAPTIVE_NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            const navLabel = isSimple
              ? t.nav[item.id].simplified
              : t.nav[item.id].technical;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`h-full inline-flex items-center border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-slate-950 text-slate-950 font-semibold'
                    : 'border-transparent text-slate-600 hover:text-slate-950'
                }`}
              >
                {navLabel}
              </button>
            );
          })}
          <button
            type="button"
            data-tour="group"
            onClick={() => setActiveView('group')}
            className={`h-full inline-flex items-center border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'group'
                ? 'border-slate-950 text-slate-950 font-semibold'
                : 'border-transparent text-slate-600 hover:text-slate-950'
            }`}
          >
            {g.navGroup}
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            data-tour="import"
            onClick={() => setShowImport(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-950 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            {isSimple ? t.toolbar.importSimplified : t.toolbar.importTechnical}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Bar (visible < md) */}
      <nav aria-label={g.navGroup} className="md:hidden bg-white border-b border-[#E4E7EC] px-4 py-2 flex items-center gap-5 overflow-x-auto text-xs font-medium">
        {ADAPTIVE_NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveView(item.id)}
            className={`py-1 whitespace-nowrap shrink-0 ${
              activeView === item.id ? 'text-slate-950 font-semibold' : 'text-slate-600'
            }`}
          >
            {isSimple ? t.nav[item.id].simplified : t.nav[item.id].technical}
          </button>
        ))}
        <button
          type="button"
          data-tour="group"
            onClick={() => setActiveView('group')}
          className={`py-1 whitespace-nowrap shrink-0 ${
            activeView === 'group' ? 'text-slate-950 font-semibold' : 'text-slate-600'
          }`}
        >
          {g.navGroup}
        </button>
      </nav>

      {/* Workspace Control Toolbar */}
      <section
        aria-label={t.toolbar.threadTechnical}
        className="bg-white/80 backdrop-blur-xs border-b border-[#E4E7EC] px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-4">
          {/* Scenario Selector */}
          <div className="flex items-center gap-2">
            <label htmlFor="scenario-select" className="text-xs font-medium text-slate-600">
              {isSimple ? t.toolbar.threadSimplified : t.toolbar.threadTechnical}
            </label>
            <select
              id="scenario-select"
              value={scenarioId}
              onChange={(e) => handleSelectScenario(e.target.value)}
              className="max-w-[60vw] md:max-w-none truncate text-xs font-medium bg-[#F6F7F9] border border-[#E4E7EC] rounded-lg px-3 py-1.5 text-slate-900 focus:outline-none focus:border-blue-600 cursor-pointer"
            >
              {localizedPresets.map((sc) => (
                <option key={sc.id} value={sc.id}>
                  {sc.title} ({sc.participantName})
                </option>
              ))}
              {scenarioId === 'imported' && (
                <option value="imported">
                  {full.workbench.importedPrefix}: {participantLabel}
                </option>
              )}
            </select>
          </div>

          {groupMessages && groupOthers.length > 1 && (
            <div className="flex items-center gap-2">
              <label htmlFor="focus-select" className="text-xs font-medium text-slate-600">
                {g.focusLabel}
              </label>
              <select
                id="focus-select"
                value={participantLabel}
                onChange={(e) => handleFocusChange(e.target.value)}
                className="max-w-[40vw] truncate text-xs font-medium bg-[#F6F7F9] border border-[#E4E7EC] rounded-lg px-3 py-1.5 text-slate-900 focus:outline-none focus:border-blue-600 cursor-pointer"
              >
                {groupOthers.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={startTour}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E4E7EC] text-slate-700 bg-white hover:bg-slate-50 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            {bundle.tour.start}
          </button>

          <button
            type="button"
            onClick={handleExportCcf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E4E7EC] text-slate-700 bg-white hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            {g.exportCcf}
          </button>

          {/* Strict Context Tag Switcher */}
          <div data-tour="context" className="flex items-center gap-0.5 p-1 bg-[#F1F3F6] rounded-lg">
            {CONTEXT_IDS.map((ctxId) => (
              <button
                key={ctxId}
                type="button"
                onClick={() => handleContextSwitch(ctxId)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  context === ctxId
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {isSimple ? t.contexts[ctxId].simplified : t.contexts[ctxId].technical}
              </button>
            ))}
          </div>

          {/* Policy Goal Selector */}
          <div className="flex items-center gap-2">
            <label htmlFor="goal-select" className="text-xs font-medium text-slate-600">
              {isSimple ? t.toolbar.goalSimplified : t.toolbar.goalTechnical}
            </label>
            <select
              id="goal-select"
              value={config.goal}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, goal: e.target.value as PolicyGoal }))
              }
              className="text-xs font-medium bg-[#F6F7F9] border border-[#E4E7EC] rounded-lg px-3 py-1.5 text-slate-900 focus:outline-none focus:border-blue-600 cursor-pointer"
            >
              {GOAL_IDS.map((goalId) => (
                <option key={goalId} value={goalId}>
                  {isSimple ? t.goals[goalId].simplified : t.goals[goalId].technical}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowMobileSettings((v) => !v)}
          aria-expanded={showMobileSettings}
          aria-controls="workbench-display-settings"
          className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E4E7EC] text-slate-700 bg-white cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          {bundle.trust.displaySettings}
        </button>
        <div
          id="workbench-display-settings"
          className={`${showMobileSettings ? 'flex' : 'hidden'} md:flex flex-wrap items-center gap-3`}
        >
          {/* Language Switcher */}
          <div className="flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />
            <select
              aria-label={t.toolbar.languageLabel}
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="text-xs font-medium bg-[#F6F7F9] border border-[#E4E7EC] rounded-lg px-2.5 py-1.5 text-slate-900 focus:outline-none focus:border-blue-600 cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeName}
                </option>
              ))}
            </select>
          </div>

          {/* Persistent Complexity Mode Switcher (Simple vs. Advanced) */}
          <div className="flex items-center gap-1.5">
            <div
              data-tour="mode"
              className="flex items-center gap-0.5 p-1 bg-[#F1F3F6] rounded-lg"
              role="group"
              aria-label="Complexity Mode"
            >
              <button
                type="button"
                aria-pressed={isSimple}
                onClick={() => {
                  setMode('simple');
                  setShowTuning(false);
                }}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSimple
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {t.toolbar.simplified}
              </button>
              <button
                type="button"
                aria-pressed={isAdvanced}
                onClick={() => setMode('advanced')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isAdvanced
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {t.toolbar.technical}
              </button>
            </div>
            <InfoTooltip text={full.tooltips.complexityMode} label="About Complexity Mode" />
          </div>

          {isAdvanced && (
            <button
              type="button"
              onClick={() => setShowTuning((p) => !p)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showTuning
                  ? 'bg-blue-50 border-blue-200 text-blue-800'
                  : 'bg-white border-[#E4E7EC] text-slate-700 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {t.toolbar.decayTuning}
            </button>
          )}
          <button
            type="button"
            onClick={handleResetScenario}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E4E7EC] text-slate-600 hover:text-slate-950 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t.toolbar.reset}
          </button>
        </div>
      </section>

      {/* Collapsible Markov & EMA Calibration Strip (hidden in Simple mode) */}
      {isAdvanced && showTuning && (
        <div className="bg-[#F1F3F6] border-b border-[#E4E7EC] px-6 lg:px-8 py-3.5 grid grid-cols-2 md:grid-cols-4 gap-6 text-xs">
          <div>
            <div className="flex justify-between font-medium text-slate-700 mb-1">
              <span>{full.workbench.fastDecay}</span>
              <span className="font-mono tabular-nums">{config.alphaShort.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.8}
              step={0.05}
              value={config.alphaShort}
              onChange={(e) =>
                setConfig((p) => ({ ...p, alphaShort: parseFloat(e.target.value) }))
              }
              className="w-full accent-blue-600"
            />
          </div>
          <div>
            <div className="flex justify-between font-medium text-slate-700 mb-1">
              <span>{full.workbench.baselineDecay}</span>
              <span className="font-mono tabular-nums">{config.alphaBase.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.01}
              max={0.2}
              step={0.01}
              value={config.alphaBase}
              onChange={(e) =>
                setConfig((p) => ({ ...p, alphaBase: parseFloat(e.target.value) }))
              }
              className="w-full accent-blue-600"
            />
          </div>
          <div>
            <div className="flex justify-between font-medium text-slate-700 mb-1">
              <span>{full.workbench.driftWindow}</span>
              <span className="font-mono tabular-nums">
                {config.driftWindow} {full.workbench.msgsUnit}
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={10}
              step={1}
              value={config.driftWindow}
              onChange={(e) =>
                setConfig((p) => ({ ...p, driftWindow: parseInt(e.target.value, 10) }))
              }
              className="w-full accent-blue-600"
            />
          </div>
          <div>
            <div className="flex justify-between font-medium text-slate-700 mb-1">
              <span>{full.workbench.laplaceSmoothing}</span>
              <span className="font-mono tabular-nums">{config.laplaceLambda.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={3.0}
              step={0.1}
              value={config.laplaceLambda}
              onChange={(e) =>
                setConfig((p) => ({ ...p, laplaceLambda: parseFloat(e.target.value) }))
              }
              className="w-full accent-blue-600"
            />
          </div>
        </div>
      )}

      {/* Main Content Stage */}
      <main className="flex-1 px-6 lg:px-8 py-6 max-w-[1520px] w-full mx-auto">
        <h1 className="sr-only">{g.workbenchHeading}</h1>
        {activeView === 'workbench' && (
          <div
            key="workbench"
            className={`${hasSwitchedView ? 'view-enter ' : ''}grid grid-cols-1 lg:grid-cols-12 gap-6 items-start`}
          >
            {/* Left Column: Conversational Telemetry Stream & Live Simulator */}
            <aside data-tour="stream" className="lg:col-span-4 bg-white border border-[#E4E7EC] rounded-xl flex flex-col overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E4E7EC] flex items-center justify-between">
                <div>
                  <h1 className="font-display text-sm font-semibold tracking-[-0.01em] text-slate-950">
                    {isSimple ? t.stream.titleSimplified : t.stream.titleTechnical}
                  </h1>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {participantLabel} ·{' '}
                    {isSimple ? t.contexts[context].simplified : t.contexts[context].technical}{' '}
                    · {contextMessages.length}{' '}
                    {isSimple ? full.workbench.messagesSimple : full.workbench.messagesAdvanced}
                  </div>
                </div>
              </div>

              {/* Message Feed */}
              <div
                className="divide-y divide-[#F1F3F6] max-h-[520px] overflow-y-auto focus-visible:outline-2 focus-visible:outline-blue-600"
                tabIndex={0}
                role="region"
                aria-label={t.stream.titleSimplified}
              >
                {contextMessages.length === 0 ? (
                  <div className="p-8 text-center space-y-2">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {isSimple ? full.workbench.emptyContextSimple : full.workbench.emptyContextAdvanced}
                    </p>
                    <p className="text-xs text-slate-600">
                      {isSimple ? full.workbench.emptyHintSimple : full.workbench.emptyHintAdvanced}
                    </p>
                  </div>
                ) : (
                  contextMessages.map((msg) => {
                    const snap = snapshotByMsgId.get(msg.id);
                    const timeStr = new Intl.DateTimeFormat('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false,
                      timeZone: 'UTC',
                    }).format(new Date(msg.timestamp));
                    return (
                      <div
                        key={msg.id}
                        className={`px-5 py-3.5 ${
                          msg.sender === 'self' ? 'bg-[#F8FAFC]' : 'bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                          <span className="font-semibold text-slate-900">
                            {msg.sender === 'self'
                              ? isSimple
                                ? t.stream.selfSimplified
                                : `${t.stream.selfSimplified} (${t.stream.selfTechnical})`
                              : msg.senderName}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums text-slate-500">
                            {isAdvanced && snap ? `t${snap.stepIndex} · ` : ''}
                            {timeStr}
                          </span>
                        </div>
                        <p dir="auto" className="text-[13px] text-slate-800 mt-1.5 leading-relaxed whitespace-pre-wrap">
                          {msg.text}
                        </p>
                        {snap && isAdvanced && (
                          <div dir="ltr" className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono tabular-nums text-slate-600">
                            <span className={`font-sans font-medium ${archetypeToneClass(snap.archetype)}`}>
                              {t.archetypes[snap.archetype].label}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              O=[{snap.observation.valence.toFixed(1)},{' '}
                              {snap.observation.arousal.toFixed(1)},{' '}
                              {snap.observation.engagement.toFixed(1)},{' '}
                              {snap.observation.directness.toFixed(1)},{' '}
                              {snap.observation.trust.toFixed(1)}]
                            </span>
                            {snap.temporal.deltaSeconds !== null && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>Δt={Math.round(snap.temporal.deltaSeconds / 60)}m</span>
                              </>
                            )}
                          </div>
                        )}
                        {snap && isSimple && (
                          <div className="mt-2 text-xs text-slate-600">
                            <span className={`font-medium ${archetypeToneClass(snap.archetype)}`}>
                              {t.archetypes[snap.archetype].plain}
                            </span>
                            {snap.temporal.deltaSeconds !== null && (
                              <span> · {Math.round(snap.temporal.deltaSeconds / 60)}m</span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Live Message Ingestion Simulator */}
              <form
                data-tour="composer"
                onSubmit={handleComposerSubmit}
                className="p-5 border-t border-[#E4E7EC] bg-[#F8F9FB] space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900">
                    {isSimple ? t.stream.simTitleSimplified : t.stream.simTitleTechnical}
                  </span>
                  <div className="flex items-center gap-0.5 bg-[#E8ECF1] p-0.5 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setSimSender('other')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        simSender === 'other'
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      {isSimple ? t.stream.otherSimplified : t.stream.otherTechnical}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSimSender('self')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        simSender === 'self'
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      {isSimple ? t.stream.selfSimplified : t.stream.selfTechnical}
                    </button>
                  </div>
                </div>

                {/* Quick Behavioral Probe Utterances */}
                <div className="flex flex-wrap gap-1.5">
                  {t.quickProbes.map((preset) => (
                    <button
                      key={preset.technicalLabel}
                      type="button"
                      onClick={() =>
                        appendSimulatedMessage(preset.sender, preset.text, preset.delayMin)
                      }
                      className="px-2.5 py-1 text-xs font-medium bg-white border border-[#E4E7EC] rounded-md text-slate-700 hover:border-slate-400 hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      + {isSimple ? preset.simplifiedLabel : preset.technicalLabel}
                    </button>
                  ))}
                </div>

                <textarea
                  value={simText}
                  onChange={(e) => setSimText(e.target.value)}
                  rows={2}
                  placeholder={
                    simSender === 'other'
                      ? isSimple
                        ? t.stream.placeholderOtherSimplified
                        : t.stream.placeholderOtherTechnical
                      : isSimple
                        ? t.stream.placeholderSelfSimplified
                        : t.stream.placeholderSelfTechnical
                  }
                  className="w-full text-xs bg-white border border-[#E4E7EC] rounded-lg p-3 text-slate-950 focus:outline-none focus:border-blue-600 leading-relaxed"
                />

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <label htmlFor="sim-delay-select">
                      {isSimple ? t.stream.delaySimplified : t.stream.delayTechnical}
                    </label>
                    <select
                      id="sim-delay-select"
                      value={simDelayMinutes}
                      onChange={(e) => setSimDelayMinutes(parseInt(e.target.value, 10))}
                      className="font-mono text-xs bg-white border border-[#E4E7EC] rounded-lg px-2.5 py-1.5 text-slate-900 cursor-pointer"
                    >
                      <option value={1}>{full.workbench.delay1m}</option>
                      <option value={8}>{full.workbench.delay8m}</option>
                      <option value={45}>{full.workbench.delay45m}</option>
                      <option value={180}>{full.workbench.delay3h}</option>
                      <option value={720}>{full.workbench.delay12h}</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={!simText.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {isSimple ? t.stream.sendSimplified : t.stream.sendTechnical}
                  </button>
                </div>
              </form>
            </aside>

            {/* Right Viewport: Simple Mode OR Full Advanced Telemetry */}
            <section className="lg:col-span-8 space-y-5">
              {isSimple ? (
                <PlainModeView
                  result={result}
                  participantLabel={participantLabel}
                  onInsertReply={handleInsertPolicyReply}
                  onSwitchToTechnical={() => setMode('advanced')}
                />
              ) : !latest || !result.recommendation ? (
                <div className="bg-white border border-[#E4E7EC] rounded-xl p-12 text-center space-y-3">
                  <h2 className="font-display text-base font-semibold text-slate-950">
                    {full.workbench.emptyTelemetryTitle}
                  </h2>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    {full.workbench.emptyTelemetryBody}
                  </p>
                </div>
              ) : (
                <>
                  {/* 4-Column Telemetry Strip (single elevation, hairline dividers) */}
                  <div className="bg-white border border-[#E4E7EC] rounded-xl grid grid-cols-2 xl:grid-cols-4 divide-y xl:divide-y-0 xl:divide-x divide-[#E4E7EC]">
                    <div className="p-5">
                      <div className="text-xs font-medium text-slate-600">
                        {full.workbench.currentArchetype}
                      </div>
                      <div
                        className={`font-display text-base font-bold mt-1.5 tracking-[-0.01em] ${archetypeToneClass(
                          latest.archetype
                        )}`}
                      >
                        {t.archetypes[latest.archetype].label}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-slate-600 mt-1">
                        {full.workbench.cosineConf}: {(latest.archetypeConfidence * 100).toFixed(0)}%
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="text-xs font-medium text-slate-600">
                        {full.workbench.behavioralDrift}
                      </div>
                      <div className="font-mono tabular-nums text-2xl font-semibold text-slate-950 mt-1 tracking-tight">
                        {latest.driftNorm.toFixed(3)}
                      </div>
                      <div dir="ltr" className="text-xs font-mono tabular-nums text-slate-600 mt-1">
                        dv/dt {latest.driftVelocity.valence >= 0 ? '+' : ''}
                        {latest.driftVelocity.valence.toFixed(2)} · da/dt{' '}
                        {latest.driftVelocity.arousal >= 0 ? '+' : ''}
                        {latest.driftVelocity.arousal.toFixed(2)}
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="text-xs font-medium text-slate-600">
                        {full.workbench.moodAnomaly}
                      </div>
                      <div
                        className={`font-mono tabular-nums text-2xl font-semibold mt-1 tracking-tight ${
                          latest.anomalyNorm > 0.45 ? 'text-amber-700' : 'text-slate-950'
                        }`}
                      >
                        {latest.anomalyNorm.toFixed(3)}
                      </div>
                      <div className="text-xs text-slate-600 mt-1">
                        {latest.anomalyNorm > 0.45
                          ? full.workbench.elevatedBaseline
                          : full.workbench.nominalBaseline}
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="text-xs font-medium text-slate-600">
                        {full.workbench.styleSynchrony}
                      </div>
                      <div className="font-mono tabular-nums text-2xl font-semibold text-slate-950 mt-1 tracking-tight">
                        {(latest.linguistic.lsmScore * 100).toFixed(1)}%
                      </div>
                      <div dir="ltr" className="text-xs font-mono tabular-nums text-slate-600 mt-1">
                        τ_short = {latest.shortTerm.trust >= 0 ? '+' : ''}
                        {latest.shortTerm.trust.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  {/* Primary Split Stage: 5D Radar & Reaction Policy */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
                    <div className="xl:col-span-6 bg-white border border-[#E4E7EC] rounded-xl p-6">
                      <RadarChart5D
                        shortTerm={latest.shortTerm}
                        baseline={latest.baseline}
                        observation={latest.observation}
                        driftVelocity={latest.driftVelocity}
                      />
                    </div>

                    <div className="xl:col-span-6 bg-white border border-[#E4E7EC] rounded-xl p-6">
                      <PolicyPanel
                        recommendation={result.recommendation}
                        customPolicyActive={result.customPolicyActive}
                        onInsertReply={handleInsertPolicyReply}
                      />
                    </div>
                  </div>

                  {/* Time-Series Trajectory */}
                  <div className="bg-white border border-[#E4E7EC] rounded-xl p-6">
                    <DriftTrajectoryChart snapshots={result.snapshots} />
                  </div>

                  {/* 9-Category LIWC LSM Breakdown */}
                  <div className="bg-white border border-[#E4E7EC] rounded-xl p-6">
                    <LsmMatrix snapshot={latest} />
                  </div>
                </>
              )}
            </section>
          </div>
        )}

        {activeView === 'formulas' && (
          <div key="formulas" className="view-enter">
            <FormulaLabView
              config={effectiveConfig}
              result={result}
              onChangeConfig={setConfig}
            />
          </div>
        )}

        {activeView === 'transitions' && (
          <div key="transitions" className="view-enter">
            <TransitionHeatmap result={result} />
          </div>
        )}

        {activeView === 'group' && (
          <GroupView
            messages={groupMessages ?? messages}
            context={context}
            config={effectiveConfig}
            onLoadSample={handleLoadSampleGroup}
          />
        )}

        {activeView === 'api' && (
          <div key="api" className="view-enter">
            <ApiPlaygroundView
              messages={contextMessages}
              config={effectiveConfig}
              result={result}
            />
          </div>
        )}

        {activeView === 'repo_spec' && (
          <div key="repo_spec" className="view-enter space-y-4">
            <div className="flex items-center gap-0.5 p-1 bg-[#E8ECF1] rounded-lg w-fit">
              <button
                type="button"
                onClick={() => setRepoSubTab('repo')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  repoSubTab === 'repo' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
                }`}
              >
                {isSimple ? full.workbench.pythonCodeSimple : full.workbench.pythonCodeAdvanced}
              </button>
              <button
                type="button"
                onClick={() => setRepoSubTab('math')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  repoSubTab === 'math' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
                }`}
              >
                {isSimple ? full.workbench.mathRefSimple : full.workbench.mathRefAdvanced}
              </button>
            </div>
            {repoSubTab === 'repo' ? <RepoExplorerView /> : <MathSpecView result={result} />}
          </div>
        )}
      </main>

      {showTour && <OnboardingTour open onClose={() => setShowTour(false)} />}

      {showImport && (
        <ImportModal isOpen onClose={() => setShowImport(false)} onImport={handleImportChat} />
      )}
    </div>
  );
}
