import type { LocalizedScenarioContent } from './datasets-localized';
import type { ContextType, MessageEvent, PolicyGoal } from './types';

export interface PresetScenario {
  id: string;
  title: string;
  participantName: string;
  context: ContextType;
  defaultGoal: PolicyGoal;
  summary: string;
  messages: MessageEvent[];
}

function isoAt(baseDate: string, offsetMinutes: number): string {
  const ms = new Date(baseDate).getTime() + offsetMinutes * 60_000;
  return new Date(ms).toISOString();
}

export const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: 'work_escalation',
    title: 'Project Deadline Escalation',
    participantName: 'Elena Vance (Lead PM)',
    context: 'work',
    defaultGoal: 'de_escalate',
    summary:
      'Starts collaborative and analytical, then shifts into acute urgency and guardedness after an unannounced scope change.',
    messages: [
      {
        id: 'w1',
        sender: 'other',
        senderName: 'Elena Vance',
        timestamp: isoAt('2026-11-28T09:00:00Z', 0),
        text: 'Morning! We are in great shape for Friday’s API freeze. I reviewed your schema diff and it looks super clean.',
        context: 'work',
      },
      {
        id: 'w2',
        sender: 'self',
        senderName: 'You',
        timestamp: isoAt('2026-11-28T09:06:00Z', 0),
        text: 'Awesome, glad it aligns! Are we still holding the ingestion endpoint out of this sprint?',
        context: 'work',
      },
      {
        id: 'w3',
        sender: 'other',
        senderName: 'Elena Vance',
        timestamp: isoAt('2026-11-28T09:11:00Z', 0),
        text: 'Yes, exactly. Keep it focused on the core pipeline so we hit our stability targets cleanly.',
        context: 'work',
      },
      {
        id: 'w4',
        sender: 'self',
        senderName: 'You',
        timestamp: isoAt('2026-11-28T13:20:00Z', 0),
        text: 'Quick heads up—I went ahead and bundled the webhook adapter into the same PR just to save time.',
        context: 'work',
      },
      {
        id: 'w5',
        sender: 'other',
        senderName: 'Elena Vance',
        timestamp: isoAt('2026-11-28T13:52:00Z', 0),
        text: 'Wait, I guess I thought we agreed not to touch webhooks yet? That kind of complicates the QA signoff.',
        context: 'work',
      },
      {
        id: 'w6',
        sender: 'self',
        senderName: 'You',
        timestamp: isoAt('2026-11-28T14:04:00Z', 0),
        text: 'It is only 200 lines, should be fine.',
        context: 'work',
      },
      {
        id: 'w7',
        sender: 'other',
        senderName: 'Elena Vance',
        timestamp: isoAt('2026-11-28T14:06:00Z', 0),
        text: 'Honestly, this is really frustrating!! We explicitly locked scope this morning and now QA is blocked.',
        context: 'work',
      },
      {
        id: 'w8',
        sender: 'other',
        senderName: 'Elena Vance',
        timestamp: isoAt('2026-11-28T14:07:00Z', 0),
        text: 'WHY did you merge webhook auth without checking with me first?! We CANNOT afford a broken release today!',
        context: 'work',
      },
    ],
  },
  {
    id: 'casual_withdrawal',
    title: 'Slow-Fade Bandwidth Withdrawal',
    participantName: 'Marcus Chen',
    context: 'casual',
    defaultGoal: 'build_rapport',
    summary:
      'High-warmth reciprocal banter early on, followed by rising response latency z-scores and collapsing token asymmetry.',
    messages: [
      {
        id: 'c1',
        sender: 'other',
        senderName: 'Marcus Chen',
        timestamp: isoAt('2026-11-25T18:10:00Z', 0),
        text: 'Haha yes!! We definitely need to try that ramen place on 4th before the weekend hits. What does your Thursday look like?',
        context: 'casual',
      },
      {
        id: 'c2',
        sender: 'self',
        senderName: 'You',
        timestamp: isoAt('2026-11-25T18:14:00Z', 0),
        text: 'Thursday works great for me! Around 7pm?',
        context: 'casual',
      },
      {
        id: 'c3',
        sender: 'other',
        senderName: 'Marcus Chen',
        timestamp: isoAt('2026-11-25T18:17:00Z', 0),
        text: '7pm is perfect, excited to catch up properly! I will grab us a table near the window.',
        context: 'casual',
      },
      {
        id: 'c4',
        sender: 'self',
        senderName: 'You',
        timestamp: isoAt('2026-11-26T14:00:00Z', 0),
        text: 'Hey! Still good for tonight? Also did you finish that photography book you mentioned?',
        context: 'casual',
      },
      {
        id: 'c5',
        sender: 'other',
        senderName: 'Marcus Chen',
        timestamp: isoAt('2026-11-26T17:45:00Z', 0),
        text: 'Hey sorry super swamped today, might have to raincheck tonight. Maybe next week?',
        context: 'casual',
      },
      {
        id: 'c6',
        sender: 'self',
        senderName: 'You',
        timestamp: isoAt('2026-11-26T17:50:00Z', 0),
        text: 'No worries! How is Tuesday looking for you next week? Or Wednesday if that is easier?',
        context: 'casual',
      },
      {
        id: 'c7',
        sender: 'other',
        senderName: 'Marcus Chen',
        timestamp: isoAt('2026-11-27T11:30:00Z', 0),
        text: 'Not sure yet, kind of crazy week ahead.',
        context: 'casual',
      },
      {
        id: 'c8',
        sender: 'self',
        senderName: 'You',
        timestamp: isoAt('2026-11-28T10:00:00Z', 0),
        text: 'Totally get it—just let me know what day feels best!',
        context: 'casual',
      },
      {
        id: 'c9',
        sender: 'other',
        senderName: 'Marcus Chen',
        timestamp: isoAt('2026-11-28T21:40:00Z', 0),
        text: 'ok',
        context: 'casual',
      },
    ],
  },
  {
    id: 'deep_repair',
    title: 'Trust Repair After Friction',
    participantName: 'Sofia Alvarez',
    context: 'deep',
    defaultGoal: 'build_rapport',
    summary:
      'Demonstrates empirical Markov transitions from Guarded/Defensive back toward Receptive/Warm following explicit validation.',
    messages: [
      {
        id: 'd1',
        sender: 'other',
        senderName: 'Sofia Alvarez',
        timestamp: isoAt('2026-11-27T19:00:00Z', 0),
        text: 'I guess I just felt overlooked during the conversation yesterday. It was kind of awkward.',
        context: 'deep',
      },
      {
        id: 'd2',
        sender: 'self',
        senderName: 'You',
        timestamp: isoAt('2026-11-27T19:08:00Z', 0),
        text: 'I hear you and I really appreciate you telling me honestly. I should have paused and asked for your take first.',
        context: 'deep',
      },
      {
        id: 'd3',
        sender: 'other',
        senderName: 'Sofia Alvarez',
        timestamp: isoAt('2026-11-27T19:15:00Z', 0),
        text: 'Thanks for saying that. Honestly I was worried it would turn into a weird argument, so I stayed quiet.',
        context: 'deep',
      },
      {
        id: 'd4',
        sender: 'self',
        senderName: 'You',
        timestamp: isoAt('2026-11-27T19:19:00Z', 0),
        text: 'Between us, I care way more about us feeling aligned than rushing any decision. What would feel most supportive next time?',
        context: 'deep',
      },
      {
        id: 'd5',
        sender: 'other',
        senderName: 'Sofia Alvarez',
        timestamp: isoAt('2026-11-27T19:23:00Z', 0),
        text: 'Just checking in before we commit to plans means a lot to me. I feel much better now, really grateful we talked this through.',
        context: 'deep',
      },
    ],
  },
];

/**
 * Applies a language's translated sample conversations (from its locale bundle, or
 * LOCALIZED_PRESET_CONTENT on the server) to the English originals. `null` means English.
 */
export function localizePresets(
  pack: Record<string, LocalizedScenarioContent> | null | undefined
): PresetScenario[] {
  if (!pack) return PRESET_SCENARIOS;
  return PRESET_SCENARIOS.map((sc) => {
    const loc = pack[sc.id];
    if (!loc) return sc;
    const shortParticipant = loc.participantName.split('(')[0].trim();
    return {
      ...sc,
      title: loc.title,
      participantName: loc.participantName,
      summary: loc.summary,
      messages: sc.messages.map((m) => ({
        ...m,
        senderName: m.sender === 'self' ? 'You' : shortParticipant,
        text: loc.messages[m.id] ?? m.text,
      })),
    };
  });
}
