/**
 * Loaders that turn the external datasets into Cadence conversations.
 * Run scripts/validation/fetch-datasets.sh first; files live in .cache/validation (git-ignored).
 */
import fs from 'node:fs';
import path from 'node:path';
import type { ActionStrategyId, MessageEvent } from '../../lib/behavior-engine/types';

export const CACHE = path.resolve(__dirname, '../../.cache/validation');

/** Minimal RFC 4180 CSV parser (quoted fields, embedded commas/newlines, doubled quotes). */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += ch;
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...data] = rows.filter((r) => r.length > 1);
  return data.map((r) => Object.fromEntries(header.map((h, i) => [h.replace(/^﻿/, ''), r[i] ?? ''])));
}

export type MeldEmotion = 'neutral' | 'joy' | 'surprise' | 'anger' | 'sadness' | 'disgust' | 'fear';
export type MeldSentiment = 'positive' | 'neutral' | 'negative';

export interface LabelledDialogue<L> {
  id: string;
  messages: MessageEvent[];
  /** labels for the analysed person's ('other') messages, by message id */
  labels: Record<string, L>;
}

function srtToMs(t: string): number {
  const m = t.match(/(\d+):(\d+):(\d+)[,.](\d+)/);
  return m ? ((+m[1] * 60 + +m[2]) * 60 + +m[3]) * 1000 + +m[4] : 0;
}

/**
 * MELD dyadic split. Each dialogue is analysed twice, once from each speaker's perspective, so every
 * labelled utterance is scored once as an 'other' message.
 */
export function loadMeld(split: 'train' | 'dev' | 'test'): LabelledDialogue<{ emotion: MeldEmotion; sentiment: MeldSentiment }>[] {
  const rows = parseCsv(fs.readFileSync(path.join(CACHE, `meld_dyadic_${split}.csv`), 'utf8'));
  const byDialogue = new Map<string, Record<string, string>[]>();
  for (const r of rows) {
    if (!r.Utterance?.trim()) continue;
    const list = byDialogue.get(r.Dialogue_ID) ?? [];
    list.push(r);
    byDialogue.set(r.Dialogue_ID, list);
  }
  const out: LabelledDialogue<{ emotion: MeldEmotion; sentiment: MeldSentiment }>[] = [];
  for (const [dialogueId, list] of byDialogue) {
    list.sort((a, b) => +a.Utterance_ID - +b.Utterance_ID);
    const speakers = Array.from(new Set(list.map((r) => r.Speaker)));
    const t0 = srtToMs(list[0].StartTime);
    for (const focus of speakers) {
      const labels: LabelledDialogue<{ emotion: MeldEmotion; sentiment: MeldSentiment }>['labels'] = {};
      let lastTs = 0;
      const messages: MessageEvent[] = list.map((r) => {
        // Clip start times are relative to the episode; keep them monotonic.
        const ts = Math.max(lastTs + 1000, srtToMs(r.StartTime) - t0);
        lastTs = ts;
        const id = `${dialogueId}_${r.Utterance_ID}`;
        const sender = r.Speaker === focus ? 'other' : 'self';
        if (sender === 'other') labels[id] = { emotion: r.Emotion as MeldEmotion, sentiment: r.Sentiment as MeldSentiment };
        return {
          id,
          sender,
          senderName: r.Speaker,
          timestamp: new Date(Date.UTC(2026, 0, 1) + ts).toISOString(),
          text: r.Utterance.replace(/\u0092/g, "'").replace(/\u0085/g, '...'),
          context: 'casual',
        } as MessageEvent;
      });
      if (Object.keys(labels).length) out.push({ id: `${dialogueId}:${focus}`, messages, labels });
    }
  }
  return out;
}

export type EsconvStrategy =
  | 'Question'
  | 'Restatement or Paraphrasing'
  | 'Reflection of feelings'
  | 'Self-disclosure'
  | 'Affirmation and Reassurance'
  | 'Providing Suggestions'
  | 'Information'
  | 'Others';

export interface EsconvConversation {
  id: string;
  emotionType: string;
  initialIntensity: number;
  finalIntensity: number;
  empathy: number;
  messages: MessageEvent[];
  /** supporter strategy by message id */
  strategies: Record<string, EsconvStrategy>;
  /** seeker feedback (1–5) by message id; rates the supporter's preceding turns */
  feedback: Record<string, number>;
}

/**
 * ESConv: the seeker is the analysed person ('other'), the supporter is 'self'. The corpus has no
 * timestamps, so turns are spaced one minute apart (latency features carry no signal here).
 */
export function loadEsconv(): EsconvConversation[] {
  const raw = JSON.parse(fs.readFileSync(path.join(CACHE, 'ESConv.json'), 'utf8')) as Array<{
    emotion_type: string;
    survey_score: { seeker: Record<string, string> };
    dialog: Array<{ speaker: 'seeker' | 'supporter'; content: string; annotation: Record<string, string> }>;
  }>;
  return raw.map((c, ci) => {
    const strategies: Record<string, EsconvStrategy> = {};
    const feedback: Record<string, number> = {};
    // Consecutive turns by the same speaker are merged into one message, as in a chat.
    const turns: Array<{ speaker: string; text: string; strategy?: string; feedback?: string }> = [];
    for (const t of c.dialog) {
      const last = turns[turns.length - 1];
      if (last && last.speaker === t.speaker) {
        last.text += ` ${t.content.trim()}`;
        last.strategy ??= t.annotation.strategy;
        last.feedback = t.annotation.feedback ?? last.feedback;
      } else turns.push({ speaker: t.speaker, text: t.content.trim(), strategy: t.annotation.strategy, feedback: t.annotation.feedback });
    }
    const messages: MessageEvent[] = turns
      .filter((t) => t.text.length > 0)
      .map((t, i) => {
        const id = `es${ci}_${i}`;
        if (t.speaker === 'supporter' && t.strategy) strategies[id] = t.strategy as EsconvStrategy;
        if (t.speaker === 'seeker' && t.feedback) feedback[id] = Number(t.feedback);
        return {
          id,
          sender: t.speaker === 'seeker' ? 'other' : 'self',
          senderName: t.speaker,
          timestamp: new Date(Date.UTC(2026, 0, 1) + i * 60_000).toISOString(),
          text: t.text,
          context: 'deep',
        } as MessageEvent;
      });
    const s = c.survey_score?.seeker ?? {};
    return {
      id: `es${ci}`,
      emotionType: c.emotion_type,
      initialIntensity: Number(s.initial_emotion_intensity),
      finalIntensity: Number(s.final_emotion_intensity),
      empathy: Number(s.empathy),
      messages,
      strategies,
      feedback,
    };
  });
}

/**
 * Mapping from ESConv supporter strategies to Cadence actions (author judgement; 'Others' has no
 * counterpart and is excluded).
 */
export const ESCONV_TO_CADENCE: Partial<Record<EsconvStrategy, ActionStrategyId>> = {
  'Reflection of feelings': 'validate_empathize',
  'Affirmation and Reassurance': 'validate_empathize',
  Question: 'direct_clarify',
  'Providing Suggestions': 'direct_clarify',
  Information: 'direct_clarify',
  'Restatement or Paraphrasing': 'mirror_pace',
  'Self-disclosure': 'mirror_pace',
};
