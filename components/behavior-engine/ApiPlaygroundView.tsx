'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { Check, Copy, Download, Play } from 'lucide-react';
import { useComplexityMode } from '@/components/behavior-engine/ComplexityModeContext';
import { InfoTooltip } from '@/components/behavior-engine/InfoTooltip';
import { useLanguage } from '@/components/behavior-engine/LanguageContext';
import { SANDBOX_I18N } from '@/lib/behavior-engine/i18n-sandbox';
import type { EngineConfig, EngineResult, MessageEvent } from '@/lib/behavior-engine/types';

interface ApiPlaygroundViewProps {
  messages: MessageEvent[];
  config: EngineConfig;
  result: EngineResult;
}

function subscribeEmpty() {
  return () => {};
}

function getOriginSnapshot() {
  return window.location.origin;
}

function getOriginServerSnapshot() {
  return 'http://localhost:3000';
}

export function ApiPlaygroundView({
  messages,
  config,
  result,
}: ApiPlaygroundViewProps) {
  const { isSimple } = useComplexityMode();
  const { language, full } = useLanguage();
  const apiExtra = SANDBOX_I18N[language].extras.api;

  const origin = useSyncExternalStore(
    subscribeEmpty,
    getOriginSnapshot,
    getOriginServerSnapshot
  );

  const [targetEndpoint, setTargetEndpoint] = useState<'recommend' | 'analyze'>('recommend');
  const [targetHostMode, setTargetHostMode] = useState<'live' | 'local_python'>('live');
  const [snippetLang, setSnippetLang] = useState<'curl' | 'python' | 'js'>('curl');
  const [copied, setCopied] = useState(false);

  const [apiResponse, setApiResponse] = useState<string | null>(null);
  const [apiStatus, setApiStatus] = useState<number | null>(null);
  const [apiLatencyMs, setApiLatencyMs] = useState<number | null>(null);
  const [isCalling, setIsCalling] = useState(false);

  const baseUrl =
    targetHostMode === 'live' ? origin : 'http://localhost:8000';
  const endpointPath =
    targetHostMode === 'live'
      ? `/api/v1/${targetEndpoint}`
      : targetEndpoint === 'recommend'
        ? '/recommend'
        : '/analyze/participant_1';

  const samplePayload = {
    context: result.context,
    goal: config.goal,
    language,
    alphaShort: config.alphaShort,
    alphaBase: config.alphaBase,
    driftWindow: config.driftWindow,
    laplaceLambda: config.laplaceLambda,
    formula: result.effectiveFormula,
    ...(result.customPolicyActive
      ? { customPolicyTerms: result.effectivePolicyTerms }
      : {}),
    messages: messages.slice(-6).map((m) => ({
      sender: m.sender,
      senderName: m.senderName,
      timestamp: m.timestamp,
      text: m.text,
    })),
  };

  // The Python reference service has a different contract: events carry participant_id /
  // sender_role / sender_name, the goal is a query parameter, and /analyze is a GET after /ingest.
  const pythonEvents = samplePayload.messages.map((m, i) => ({
    id: `m${i + 1}`,
    participant_id: 'participant_1',
    sender_role: m.sender,
    sender_name: m.senderName,
    timestamp: m.timestamp,
    text: m.text,
    context: samplePayload.context,
  }));
  const isPython = targetHostMode === 'local_python';
  const requestBody = isPython ? { events: pythonEvents } : samplePayload;
  const jsonBody = JSON.stringify(requestBody, null, 2);
  const query = isPython ? `?goal=${samplePayload.goal}&context=${samplePayload.context}` : '';
  const shellQuote = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;

  const snippet = (() => {
    if (isPython && targetEndpoint === 'analyze') {
      // Two steps: store the events, then analyse the stored conversation.
      if (snippetLang === 'curl') {
        return `curl -X POST "${baseUrl}/ingest" \\\n  -H "Content-Type: application/json" \\\n  -d ${shellQuote(JSON.stringify(requestBody))}\n\ncurl "${baseUrl}${endpointPath}${query}"`;
      }
      if (snippetLang === 'python') {
        return `import json\nimport requests\n\npayload = json.loads(${JSON.stringify(JSON.stringify(requestBody))})\n\nrequests.post("${baseUrl}/ingest", json=payload, timeout=10).raise_for_status()\nresp = requests.get("${baseUrl}${endpointPath}${query}", timeout=10)\nresp.raise_for_status()\nprint(resp.json()["recommendation"])`;
      }
      return `await fetch("${baseUrl}/ingest", {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify(${jsonBody}),\n});\nconst res = await fetch("${baseUrl}${endpointPath}${query}");\nconsole.log(await res.json());`;
    }
    const url = `${baseUrl}${endpointPath}${query}`;
    if (snippetLang === 'curl') {
      return `curl -X POST "${url}" \\\n  -H "Content-Type: application/json" \\\n  -d ${shellQuote(JSON.stringify(requestBody))}`;
    }
    if (snippetLang === 'python') {
      return `import json\nimport requests\n\npayload = json.loads(${JSON.stringify(JSON.stringify(requestBody))})\n\nresp = requests.post("${url}", json=payload, timeout=10)\nresp.raise_for_status()\ndata = resp.json()\nprint(data.get("plainOneLiner") or data.get("top_action") or data.get("recommendation"))`;
    }
    return `const res = await fetch("${url}", {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify(${jsonBody}),\n});\nconst data = await res.json();\nconsole.log(data);`;
  })();

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleRunLiveRequest = async () => {
    setIsCalling(true);
    const start = performance.now();
    try {
      const res = await fetch(`/api/v1/${targetEndpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(samplePayload),
      });
      const text = await res.text();
      let formatted = text;
      try {
        formatted = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        // keep raw text
      }
      setApiStatus(res.status);
      setApiResponse(formatted);
    } catch (err) {
      setApiStatus(500);
      setApiResponse(
        JSON.stringify({ error: err instanceof Error ? err.message : 'Request failed' }, null, 2)
      );
    } finally {
      setApiLatencyMs(Math.round(performance.now() - start));
      setIsCalling(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Banner */}
      <div className="bg-white border border-[#E4E7EC] rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-base font-semibold tracking-[-0.01em] text-slate-950 inline-flex items-center gap-2">
            <span>
              {isSimple ? full.apiPlayground.titleSimple : full.apiPlayground.titleAdvanced}
            </span>
            {isSimple && (
              <InfoTooltip text={full.tooltips.connectApi} label={full.apiPlayground.titleSimple} />
            )}
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            {isSimple ? full.apiPlayground.subtitleSimple : full.apiPlayground.subtitleAdvanced}
          </p>
        </div>

        <a
          href="/api/export-repo"
          download="behavior-engine.zip"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-950 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          {isSimple ? apiExtra.downloadSimple : apiExtra.downloadAdvanced}
        </a>
      </div>

      {/* Live Endpoint Reference */}
      <div className="bg-white border border-[#E4E7EC] rounded-xl grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E4E7EC] text-xs">
        <div className="p-5">
          <div dir="ltr" className="font-mono font-semibold text-blue-700">GET /api/v1/health</div>
          <p className="text-slate-600 mt-1.5 leading-relaxed">
            {isSimple ? apiExtra.healthDescSimple : apiExtra.healthDescAdvanced}
          </p>
        </div>
        <div className="p-5">
          <div dir="ltr" className="font-mono font-semibold text-blue-700">POST /api/v1/recommend</div>
          <p className="text-slate-600 mt-1.5 leading-relaxed">
            {isSimple ? apiExtra.recDescSimple : apiExtra.recDescAdvanced}
          </p>
        </div>
        <div className="p-5">
          <div dir="ltr" className="font-mono font-semibold text-blue-700">POST /api/v1/analyze</div>
          <p className="text-slate-600 mt-1.5 leading-relaxed">
            {isSimple ? apiExtra.anaDescSimple : apiExtra.anaDescAdvanced}
          </p>
        </div>
      </div>

      {/* Interactive Request Builder & Snippets */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 bg-white border border-[#E4E7EC] rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E4E7EC]">
            <div className="flex items-center gap-0.5 p-1 bg-[#F1F3F6] rounded-lg">
              <button
                type="button"
                onClick={() => setTargetEndpoint('recommend')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  targetEndpoint === 'recommend' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
                }`}
              >
                {isSimple ? apiExtra.quickAdvice : '/recommend'}
              </button>
              <button
                type="button"
                onClick={() => setTargetEndpoint('analyze')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  targetEndpoint === 'analyze' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
                }`}
              >
                {isSimple ? apiExtra.fullReport : '/analyze'}
              </button>
            </div>

            <div className="flex items-center gap-0.5 p-1 bg-[#F1F3F6] rounded-lg">
              <button
                type="button"
                onClick={() => setTargetHostMode('live')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  targetHostMode === 'live' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
                }`}
              >
                {apiExtra.hostedApi}
              </button>
              <button
                type="button"
                onClick={() => setTargetHostMode('local_python')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  targetHostMode === 'local_python' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
                }`}
              >
                {apiExtra.localPython}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-0.5 p-1 bg-[#F1F3F6] rounded-lg">
              {(['curl', 'python', 'js'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setSnippetLang(lang)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md uppercase cursor-pointer ${
                    snippetLang === lang ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopySnippet}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E4E7EC] rounded-lg text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copied ? apiExtra.copied : apiExtra.copyCode}
              </button>
              <button
                type="button"
                onClick={handleRunLiveRequest}
                disabled={isCalling}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                {isCalling ? full.apiPlayground.running : full.apiPlayground.runRequest}
              </button>
            </div>
          </div>

          <pre tabIndex={0} dir="ltr" className="p-4 text-[11px] font-mono leading-relaxed text-slate-800 bg-[#F6F7F9] rounded-lg overflow-x-auto max-h-[380px]">
            <code>{snippet}</code>
          </pre>

          <div className="pt-3 border-t border-[#E4E7EC] text-xs text-slate-600 space-y-2">
            <div className="font-semibold text-slate-950">{apiExtra.runLocally}</div>
            <pre tabIndex={0} dir="ltr" className="p-3.5 text-[11px] font-mono bg-[#F6F7F9] rounded-lg overflow-x-auto text-slate-800">
{`unzip behavior-engine.zip && cd behavior-engine
python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
pytest
uvicorn behavior_engine.interfaces.api:app --reload --port 8000`}
            </pre>
          </div>
        </div>

        {/* Live Response Viewer */}
        <div className="xl:col-span-6 bg-white border border-[#E4E7EC] rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E4E7EC]">
            <div>
              <h2 className="font-display text-sm font-semibold tracking-[-0.01em] text-slate-950">
                {full.apiPlayground.responseTitle}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {apiExtra.responseSub}
              </p>
            </div>
            {apiStatus !== null && (
              <div dir="ltr" className="font-mono tabular-nums text-xs text-slate-700">
                HTTP {apiStatus} · {apiLatencyMs} ms
              </div>
            )}
          </div>

          <pre tabIndex={0} dir="ltr" className="mt-4 flex-1 p-4 text-[11px] font-mono leading-relaxed text-slate-800 bg-[#F6F7F9] rounded-lg overflow-auto max-h-[500px]">
            <code>{apiResponse ?? apiExtra.placeholderResp}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
