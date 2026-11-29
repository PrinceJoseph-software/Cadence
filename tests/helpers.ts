import type { EngineConfig, MessageEvent } from '@/lib/behavior-engine/types';

export const BASE_CONFIG: EngineConfig = {
  alphaShort: 0.5,
  alphaBase: 0.05,
  driftWindow: 4,
  laplaceLambda: 1,
  goal: 'build_rapport',
};

let seq = 0;
export function msg(
  sender: 'self' | 'other',
  minute: number,
  text: string,
  extra: Partial<MessageEvent> = {}
): MessageEvent {
  seq += 1;
  return {
    id: `t${seq}`,
    sender,
    senderName: sender === 'self' ? 'You' : 'Partner',
    timestamp: new Date(Date.UTC(2026, 0, 1, 9, 0) + minute * 60_000).toISOString(),
    text,
    context: 'work',
    ...extra,
  };
}

export function inUnitRange(v: Record<string, number>): boolean {
  return Object.values(v).every((x) => Number.isFinite(x) && x >= -1 && x <= 1);
}
