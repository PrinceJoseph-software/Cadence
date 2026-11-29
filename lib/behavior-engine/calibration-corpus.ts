import { PRESET_SCENARIOS } from './datasets';
import type { ArchetypeId, ContextType, MessageEvent } from './types';

/**
 * Seed calibration corpus.
 *
 * Small, hand-written and hand-labelled conversations used to (1) fit the archetype centroids and
 * the soft-assignment width (see scripts/calibrate-archetypes.ts) and (2) serve as a regression
 * suite. Each label is the archetype a careful human reader would assign to the *other* person at
 * that message. This is a seed calibration by the authors, not an independent validation; see
 * docs/VALIDATION.md for the data needed for a real one.
 */
export interface LabelledConversation {
  id: string;
  context: ContextType;
  language: 'en' | 'es' | 'de';
  /** [sender, minutes since previous message, text, label for 'other' messages] */
  turns: Array<['self' | 'other', number, string, ArchetypeId?]>;
}

const R: ArchetypeId = 'receptive_warm';
const A: ArchetypeId = 'analytical_neutral';
const G: ArchetypeId = 'guarded_defensive';
const W: ArchetypeId = 'withdrawn_low_bandwidth';
const V: ArchetypeId = 'volatile_high_arousal';

export const SEED_CONVERSATIONS: LabelledConversation[] = [
  {
    id: 'warm_plans',
    context: 'casual',
    language: 'en',
    turns: [
      ['other', 0, "Haha that's amazing, congrats!! So happy for you 🎉", R],
      ['self', 5, 'Thanks so much! Want to celebrate this weekend?'],
      ['other', 3, "Yes absolutely, I'd love that! Saturday works great for us.", R],
      ['self', 4, "Perfect, I'll book the place."],
      ['other', 2, "You're the best, honestly can't wait to catch up properly 😊", R],
    ],
  },
  {
    id: 'task_sync',
    context: 'work',
    language: 'en',
    turns: [
      ['other', 0, 'Can you send the Q3 numbers by Thursday? Finance needs them for the board deck.', A],
      ['self', 6, "Sure, I'll have them by Wednesday evening."],
      ['other', 5, 'Good. Please include the regional breakdown and the variance column.', A],
      ['self', 4, 'Will do. Do you want the raw data too?'],
      ['other', 7, 'Yes, attach the CSV as well. Thanks.', A],
      ['self', 120, 'Sent.'],
      ['other', 15, 'Received. The variance column looks correct.', A],
    ],
  },
  {
    id: 'guarded_feedback',
    context: 'work',
    language: 'en',
    turns: [
      ['other', 0, "I guess it's fine, I'm just not sure the plan really works for my team.", G],
      ['self', 5, 'What part worries you most?'],
      ['other', 12, 'Hard to say. It kind of feels like we were not consulted, to be honest.', G],
      ['self', 4, "That's fair, we should have looped you in earlier."],
      ['other', 20, "Maybe. I'd rather not get into it right now.", G],
    ],
  },
  {
    id: 'slow_withdrawal',
    context: 'casual',
    language: 'en',
    turns: [
      ['other', 0, 'sounds fun!! when are you free?', R],
      ['self', 10, 'How about Friday? Also how was the trip?'],
      ['other', 540, 'busy week', W],
      ['self', 10, 'No problem, maybe next week then?'],
      ['other', 1200, 'maybe', W],
      ['self', 15, 'Let me know whenever!'],
      ['other', 1800, 'k', W],
    ],
  },
  {
    id: 'angry_customer',
    context: 'work',
    language: 'en',
    turns: [
      ['other', 0, "My order still hasn't arrived and nobody answers my emails.", G],
      ['self', 8, "I'm sorry about that, let me check the tracking for you."],
      ['other', 2, "This is ridiculous!! I paid for express shipping and it's been TWO WEEKS!", V],
      ['self', 3, "I understand, I'm escalating it now."],
      ['other', 1, 'I want a refund NOW. This is completely unacceptable!', V],
    ],
  },
  {
    id: 'calm_repair',
    context: 'deep',
    language: 'en',
    turns: [
      ['other', 0, "I was upset yesterday and I'm still not sure how I feel about it.", G],
      ['self', 10, "I'm really sorry. I care about how you felt."],
      ['other', 6, 'Thank you, that means a lot. I feel better already.', R],
      ['self', 3, 'Want to grab coffee tomorrow and talk?'],
      ['other', 4, "Yes, I'd really like that. Thanks for listening 😊", R],
    ],
  },
  {
    id: 'neutral_logistics',
    context: 'work',
    language: 'en',
    turns: [
      ['other', 0, 'The meeting moved to 3pm in room B.', A],
      ['self', 3, 'Got it, thanks.'],
      ['other', 2, 'Also bring the signed contract and the updated budget sheet.', A],
      ['self', 5, 'Will do.'],
      ['other', 40, 'Legal confirmed the clause changes this morning, so we can finalise today.', A],
    ],
  },
  {
    id: 'low_energy',
    context: 'casual',
    language: 'en',
    turns: [
      ['self', 0, 'Hey, how was your day?'],
      ['other', 180, 'tired. long day', W],
      ['self', 5, 'Oh no, want to talk about it?'],
      ['other', 240, 'not really', W],
      ['self', 5, "Ok, I'm here if you need anything."],
      ['other', 600, 'thanks', W],
    ],
  },
  {
    id: 'heated_partner',
    context: 'conflict',
    language: 'en',
    turns: [
      ['other', 0, 'Why do you ALWAYS do this?! You never listen to me!', V],
      ['self', 2, "I'm listening, I hear you're really upset."],
      ['other', 1, "No you're not!! You just say that every time!", V],
      ['self', 3, "Let's take a breath and talk about it calmly."],
      ['other', 25, "I don't know. I'm not sure talking helps anymore.", G],
    ],
  },
  {
    id: 'es_warm',
    context: 'casual',
    language: 'es',
    turns: [
      ['other', 0, '¡Qué genial! Muchas gracias, me encanta la idea 😊', R],
      ['self', 4, '¡Me alegro! ¿Nos vemos el sábado?'],
      ['other', 3, 'Perfecto, el sábado está bien. ¡Gracias otra vez!', R],
    ],
  },
  {
    id: 'de_guarded',
    context: 'work',
    language: 'de',
    turns: [
      ['other', 0, 'Ich bin nicht sicher, vielleicht passt das nicht so gut.', G],
      ['self', 6, 'Was genau macht dir Sorgen?'],
      ['other', 15, 'Keine Ahnung, ich bin ein bisschen besorgt wegen der Zeit.', G],
    ],
  },
];

/** Labels for the shipped preset scenarios (same labelling protocol). */
export const PRESET_LABELS: Record<string, Record<string, ArchetypeId>> = {
  work_escalation: { w1: R, w3: A, w5: G, w7: V, w8: V },
  casual_withdrawal: { c1: R, c3: R, c5: W, c7: W, c9: W },
  deep_repair: { d1: G, d3: G, d5: R },
};

export interface MaterialisedConversation {
  id: string;
  context: ContextType;
  messages: MessageEvent[];
  labels: Record<string, ArchetypeId>;
}

export function materialiseSeedConversation(conv: LabelledConversation): MaterialisedConversation {
  let t = Date.UTC(2026, 0, 5, 9, 0, 0);
  const messages: MessageEvent[] = [];
  const labels: Record<string, ArchetypeId> = {};
  conv.turns.forEach(([sender, minutes, text, label], idx) => {
    t += minutes * 60_000;
    const id = `${conv.id}_${idx + 1}`;
    messages.push({
      id,
      sender,
      senderName: sender === 'self' ? 'You' : 'Partner',
      timestamp: new Date(t).toISOString(),
      text,
      context: conv.context,
    });
    if (sender === 'other' && label) labels[id] = label;
  });
  return { id: conv.id, context: conv.context, messages, labels };
}

/** Every labelled conversation (seed corpus + presets), ready to run through the engine. */
export function getCalibrationConversations(): MaterialisedConversation[] {
  const seeds = SEED_CONVERSATIONS.map(materialiseSeedConversation);
  const presets = PRESET_SCENARIOS.map((p) => ({
    id: p.id,
    context: p.context,
    messages: p.messages,
    labels: PRESET_LABELS[p.id] ?? {},
  }));
  return [...seeds, ...presets];
}
