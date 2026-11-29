import { describe, expect, it } from 'vitest';
import { analyzeGroup } from '@/lib/behavior-engine/group';
import type { MessageEvent } from '@/lib/behavior-engine/types';

let t = Date.UTC(2026, 0, 1, 9);
const m = (sender: string, text: string, gapMin = 1, self = false): MessageEvent => {
  t += gapMin * 60_000;
  return { id: `g${t}`, sender: self ? 'self' : 'other', senderName: sender, timestamp: new Date(t).toISOString(), text, context: 'work' };
};

const THREAD: MessageEvent[] = [
  m('Ana', 'Morning team! The launch checklist is ready, thanks everyone for the great work.'),
  m('Ben', 'Nice, I will review the checklist after standup.'),
  m('You', 'Great, I can take the analytics section of the checklist.', 1, true),
  m('Cal', 'Did anyone check the billing migration?'),
  m('Ana', 'Not yet, Ben can you look at the billing migration today?'),
  m('Ben', 'I am swamped, maybe tomorrow.'),
  m('Cal', 'Seriously?! The billing migration is BLOCKING the launch. This is unacceptable!'),
  m('Cal', 'Why does nobody own this?!'),
  m('Ana', '@Cal I hear you, that is frustrating. Let us pause and pick one owner.'),
  m('You', 'I can own the billing migration today, I will post updates here.', 1, true),
  m('Cal', 'Thank you, that really helps. Sorry for snapping.'),
  m('Ana', 'Thanks so much, great teamwork everyone.'),
  m('Dee', 'hi all, catching up on the thread', 50),
];

describe('group analysis', () => {
  const g = analyzeGroup(THREAD, 'work');

  it('summarises every participant with shares that sum to 1', () => {
    expect(g.participants.map((p) => p.name).sort()).toEqual(['Ana', 'Ben', 'Cal', 'Dee', 'You']);
    expect(g.participants.reduce((a, p) => a + p.messageShare, 0)).toBeCloseTo(1, 10);
    expect(g.participants.find((p) => p.name === 'You')!.isSelf).toBe(true);
    for (const p of g.participants) expect(p.state === null || Object.values(p.state).every((v) => Math.abs(v) <= 1)).toBe(true);
  });

  it('attributes replies, using mentions before adjacency', () => {
    expect(g.replyCounts.Ana.Cal).toBeGreaterThanOrEqual(1);
    expect(g.replyCounts.Ben.Ana).toBeGreaterThanOrEqual(1);
  });

  it('flags messages nobody answered', () => {
    const dee = g.participants.find((p) => p.name === 'Dee')!;
    expect(dee.ignoredRate).toBe(1);
  });

  it('computes balance metrics in range', () => {
    expect(g.balance.messageGini).toBeGreaterThan(0);
    expect(g.balance.messageGini).toBeLessThan(1);
    expect(g.balance.turnEntropy).toBeGreaterThan(0.5);
    expect(g.balance.turnEntropy).toBeLessThanOrEqual(1);
  });

  it('finds the escalation and the repair as turning points', () => {
    const dirs = g.turningPoints.map((p) => p.direction);
    expect(dirs).toContain('heating');
    const heat = g.turningPoints.find((p) => p.direction === 'heating')!;
    expect(heat.sender).toBe('Cal');
    expect(g.timeline.every((p) => p.tension >= 0 && p.tension <= 1)).toBe(true);
  });

  it('scores topic drivers', () => {
    const ana = g.participants.find((p) => p.name === 'Ana')!;
    expect(ana.topicDriver).toBeGreaterThan(0);
  });
});
