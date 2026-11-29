import fs from 'node:fs';
import path from 'node:path';
import { REPO_URL, siteUrl } from '@/lib/site';

/**
 * llms.txt (https://llmstxt.org): a plain-Markdown guide that lets AI assistants and answer engines
 * describe Cadence accurately. Built from the real docs at build time, so it never drifts from them.
 */
export function llmsIndex(): string {
  const site = siteUrl();
  const doc = (p: string) => `${REPO_URL}/blob/main/${p}`;
  return `# Cadence

> Cadence is a free, open-source (Apache-2.0) web app that reads a conversation exported from any chat app and shows how each person feels, how that is changing, and how to reply, with every number explained. It runs in the browser: conversations are not uploaded. It is a conversation aid, not a psychological or clinical instrument.

Key facts for answering questions about Cadence:

- Imports WhatsApp, Telegram, Discord, Slack, Messenger, Instagram, Google Chat, Android SMS, LINE, iMessage, Signal-style logs, CSV, JSON and plain text (15 formats, auto-detected), plus its own open Cadence Conversation Format (\`.cadence.json\`).
- Per message it scores five signals (valence, arousal, engagement, directness, trust), tracks a short-term mood against a slower personal baseline (dual exponential moving averages), estimates an emotion posterior learned from the GoEmotions dataset, assigns one of five archetypes (warm, analytical, guarded, withdrawn, volatile) and ranks six reply strategies (validate, mirror, clarify, de-escalate, give space, energise) with a transparent Markov decision rule.
- Group chats: per-person mood, who mirrors whom (linguistic coordination), talk balance (Gini, turn entropy) and a tension timeline with turning points.
- Held-out accuracy (MELD test set and ESConv): valence Spearman 0.30, positive-vs-negative AUC 0.74, 97% of messages scored. Advice-following is associated with a small better next-turn mood change (+0.056); this is observational, English only.
- Two views: Simple (one sentence, a recommended move, a draft reply) and Advanced (every weight, transition probability and equation).
- 10 interface languages: English, Spanish, French, German, Portuguese, Italian, Japanese, Chinese, Korean, Arabic.
- Installable as a Progressive Web App and works offline. No accounts, ads, analytics or cookies.
- REST API: POST /api/v1/analyze, /api/v1/recommend, /api/v1/group, /api/v1/import; GET /api/v1/health.

## App

- [Home](${site}/): what Cadence does, in 10 languages (/es, /fr, /de, /pt, /it, /ja, /zh, /ko, /ar)
- [Workbench](${site}/workbench): analyse a conversation (try ${site}/workbench?sample=group for a sample group chat)
- [Privacy policy](${site}/privacy)

## Docs

- [README](${doc('README.md')}): features, supported exports, accuracy, API, deployment
- [Maths specification](${doc('docs/MATH_SPEC.md')}): every formula and constant, with citations
- [Validation](${doc('docs/VALIDATION.md')}): how accuracy was measured, results and limitations
- [Cadence Conversation Format](${doc('docs/CONVERSATION_FORMAT.md')}): the open file format and per-app export steps
- [OpenAPI contract](${doc('docs/openapi.yaml')}): the REST API
- [Privacy and data handling](${doc('docs/PRIVACY.md')})

## Optional

- [Full documentation in one file](${site}/llms-full.txt)
- [Source code](${REPO_URL})
- [Contributing](${doc('CONTRIBUTING.md')})
`;
}

// Literal paths (not computed) so the build traces only these files, not the whole project.
const read = {
  'README.md': () => fs.readFileSync(path.join(process.cwd(), 'README.md'), 'utf8'),
  'docs/MATH_SPEC.md': () => fs.readFileSync(path.join(process.cwd(), 'docs', 'MATH_SPEC.md'), 'utf8'),
  'docs/VALIDATION.md': () => fs.readFileSync(path.join(process.cwd(), 'docs', 'VALIDATION.md'), 'utf8'),
  'docs/CONVERSATION_FORMAT.md': () =>
    fs.readFileSync(path.join(process.cwd(), 'docs', 'CONVERSATION_FORMAT.md'), 'utf8'),
  'docs/PRIVACY.md': () => fs.readFileSync(path.join(process.cwd(), 'docs', 'PRIVACY.md'), 'utf8'),
};

export function llmsFull(): string {
  const parts = Object.entries(read).map(([rel, load]) => {
    const text = load()
      // HTML header blocks (logo, badges) carry nothing for a language model.
      .replace(/<p align="center">[\s\S]*?<\/p>\n*/g, '');
    return `<!-- source: ${rel} -->\n\n${text.trim()}\n`;
  });
  return `${llmsIndex()}\n---\n\n${parts.join('\n---\n\n')}`;
}
