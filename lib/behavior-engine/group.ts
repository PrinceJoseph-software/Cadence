/**
 * Group-conversation analysis.
 *
 * 1. Per-person cards — each participant's 5D state, archetype, trend and salient emotion, computed by
 *    running the engine with that person as "them" and everyone else as the conversation around them.
 * 2. Who mirrors whom — a reply graph (mentions, then adjacency within REPLY_WINDOW) and linguistic
 *    coordination (Danescu-Niculescu-Mizil et al., 2012): for each function-word category c,
 *    C(B→A, c) = P(B's reply uses c | A's message used c) − P(B's replies use c); averaged over
 *    categories with enough support. Positive = B adapts to A's style.
 * 3. Balance & dominance — message/word share, Gini inequality, normalised turn-taking entropy,
 *    ignored-message rate, topic-driver score (share of a person's newly introduced content words that
 *    others adopt within the next TOPIC_HORIZON messages).
 * 4. Tension timeline — per message tension τ = max(0, −v)·(1 + a)/2 ∈ [0, 1], group tension as an EMA,
 *    and turning points = the largest non-overlapping rises/falls of the EMA.
 */
import { runBehaviorEngine } from './engine';
import { tokenize } from './extractors';
import { LIWC_FUNCTION_WORDS, LSM_CATEGORIES, STOP_WORDS } from './lexicons';
import { classifyTrend, type TrendId } from './signals';
import type { ArchetypeId, ContextType, EmotionMix, EngineConfig, MessageEvent, StateVector5D } from './types';
import { DEFAULT_HYPERPARAMETERS } from './validation';

export const REPLY_WINDOW_MS = 30 * 60 * 1000;
export const TOPIC_HORIZON = 10;
export const TENSION_ALPHA = 0.3;
const MIN_COORDINATION_TRIGGERS = 3;

export interface ParticipantSummary {
  name: string;
  isSelf: boolean;
  messages: number;
  words: number;
  messageShare: number;
  /** median seconds this person takes to reply to someone else (null when never replying) */
  medianReplySeconds: number | null;
  repliesReceived: number;
  /** share of this person's messages nobody replied to within the reply window */
  ignoredRate: number;
  /** share of words this person introduced that others then used */
  topicDriver: number;
  state: StateVector5D | null;
  archetype: ArchetypeId | null;
  archetypeConfidence: number | null;
  trend: TrendId | null;
  salientEmotion: keyof EmotionMix | null;
}

export interface CoordinationEdge {
  /** the person adapting */
  from: string;
  /** the person being adapted to */
  to: string;
  coordination: number;
  replies: number;
}

export interface TimelinePoint {
  index: number;
  timestamp: string;
  sender: string;
  valence: number;
  arousal: number;
  tension: number;
  groupTension: number;
}

export interface TurningPoint {
  index: number;
  timestamp: string;
  sender: string;
  text: string;
  direction: 'heating' | 'cooling';
  delta: number;
}

export interface GroupAnalysis {
  participants: ParticipantSummary[];
  /** replyCounts[replier][repliedTo] */
  replyCounts: Record<string, Record<string, number>>;
  coordination: CoordinationEdge[];
  balance: { messageGini: number; wordGini: number; turnEntropy: number };
  timeline: TimelinePoint[];
  turningPoints: TurningPoint[];
}

function gini(xs: number[]): number {
  const n = xs.length;
  const total = xs.reduce((a, b) => a + b, 0);
  if (n < 2 || total === 0) return 0;
  const sorted = [...xs].sort((a, b) => a - b);
  let cum = 0;
  sorted.forEach((x, i) => (cum += (2 * (i + 1) - n - 1) * x));
  return cum / (n * total);
}

function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

const categoriesUsed = (tokens: string[]) =>
  new Set(LSM_CATEGORIES.filter((c) => tokens.some((t) => LIWC_FUNCTION_WORDS[c].has(t))));

export function analyzeGroup(
  messages: MessageEvent[],
  context: ContextType,
  config: EngineConfig = { ...DEFAULT_HYPERPARAMETERS, goal: 'maintain_equilibrium' }
): GroupAnalysis {
  const msgs = messages
    .filter((m) => m.context === context)
    .map((m, i) => ({ ...m, _i: i, _t: new Date(m.timestamp).getTime() }))
    .sort((a, b) => a._t - b._t || a._i - b._i);
  const names = Array.from(new Set(msgs.map((m) => m.senderName)));
  const isSelf = new Map(names.map((n) => [n, msgs.some((m) => m.senderName === n && m.sender === 'self')]));
  const tokens = msgs.map((m) => tokenize(m.text));
  const firstNames = new Map(names.map((n) => [n, n.split(/\s+/)[0].toLowerCase()]));

  // ---- reply attribution: explicit mention first, otherwise the latest message by someone else
  const replyTo: Array<number | null> = msgs.map((m, j) => {
    const lower = m.text.toLowerCase();
    for (let k = j - 1; k >= 0 && m._t - msgs[k]._t <= REPLY_WINDOW_MS; k--) {
      const other = msgs[k].senderName;
      if (other === m.senderName) continue;
      const fn = firstNames.get(other)!;
      if (fn.length > 1 && (lower.includes(`@${fn}`) || new RegExp(`\\b${fn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(lower))) {
        return k;
      }
    }
    for (let k = j - 1; k >= 0; k--) {
      if (m._t - msgs[k]._t > REPLY_WINDOW_MS) return null;
      if (msgs[k].senderName !== m.senderName) return k;
    }
    return null;
  });

  const replyCounts: Record<string, Record<string, number>> = Object.fromEntries(
    names.map((a) => [a, Object.fromEntries(names.filter((b) => b !== a).map((b) => [b, 0]))])
  );
  const replyLatencies = new Map(names.map((n) => [n, [] as number[]]));
  const repliedTo = new Set<number>();
  replyTo.forEach((k, j) => {
    if (k === null) return;
    replyCounts[msgs[j].senderName][msgs[k].senderName] += 1;
    replyLatencies.get(msgs[j].senderName)!.push((msgs[j]._t - msgs[k]._t) / 1000);
    repliedTo.add(k);
  });

  // ---- linguistic coordination (who adapts to whom)
  const coordination: CoordinationEdge[] = [];
  for (const b of names) {
    const bReplies = replyTo.map((k, j) => ({ k, j })).filter(({ k, j }) => k !== null && msgs[j].senderName === b);
    if (!bReplies.length) continue;
    const base = Object.fromEntries(
      LSM_CATEGORIES.map((c) => [c, bReplies.filter(({ j }) => categoriesUsed(tokens[j]).has(c)).length / bReplies.length])
    );
    for (const a of names) {
      if (a === b) continue;
      const toA = bReplies.filter(({ k }) => msgs[k!].senderName === a);
      if (!toA.length) continue;
      const scores: number[] = [];
      for (const c of LSM_CATEGORIES) {
        const triggered = toA.filter(({ k }) => categoriesUsed(tokens[k!]).has(c));
        if (triggered.length < MIN_COORDINATION_TRIGGERS) continue;
        const echoed = triggered.filter(({ j }) => categoriesUsed(tokens[j]).has(c)).length / triggered.length;
        scores.push(echoed - base[c]);
      }
      if (scores.length) {
        coordination.push({ from: b, to: a, coordination: scores.reduce((x, y) => x + y, 0) / scores.length, replies: toA.length });
      }
    }
  }
  coordination.sort((x, y) => y.coordination - x.coordination);

  // ---- topic drivers
  const seen = new Set<string>();
  const introduced = new Map(names.map((n) => [n, 0]));
  const adopted = new Map(names.map((n) => [n, 0]));
  msgs.forEach((m, j) => {
    for (const w of new Set(tokens[j].filter((t) => t.length > 3 && !STOP_WORDS.has(t)))) {
      if (seen.has(w)) continue;
      seen.add(w);
      introduced.set(m.senderName, introduced.get(m.senderName)! + 1);
      for (let k = j + 1; k < Math.min(msgs.length, j + 1 + TOPIC_HORIZON); k++) {
        if (msgs[k].senderName !== m.senderName && tokens[k].includes(w)) {
          adopted.set(m.senderName, adopted.get(m.senderName)! + 1);
          break;
        }
      }
    }
  });

  // ---- per-person states (each person as "them", everyone else as the surrounding conversation)
  const observation = new Map<string, { valence: number; arousal: number }>();
  const participants: ParticipantSummary[] = names.map((name) => {
    const own = msgs.filter((m) => m.senderName === name);
    const perspective: MessageEvent[] = msgs.map((m) => ({
      id: m.id,
      senderName: m.senderName,
      timestamp: m.timestamp,
      text: m.text,
      context: m.context,
      sender: m.senderName === name ? 'other' : 'self',
    }));
    const r = runBehaviorEngine(perspective, context, config);
    for (const s of r.snapshots) observation.set(s.messageId, { valence: s.observation.valence, arousal: s.observation.arousal });
    const last = r.latestSnapshot;
    const ownIdx = msgs.map((m, j) => (m.senderName === name ? j : -1)).filter((j) => j >= 0);
    return {
      name,
      isSelf: isSelf.get(name) ?? false,
      messages: own.length,
      words: ownIdx.reduce((a, j) => a + tokens[j].length, 0),
      messageShare: own.length / Math.max(1, msgs.length),
      medianReplySeconds: median(replyLatencies.get(name)!),
      repliesReceived: ownIdx.filter((j) => repliedTo.has(j)).length,
      ignoredRate: ownIdx.length ? ownIdx.filter((j) => !repliedTo.has(j)).length / ownIdx.length : 0,
      topicDriver: introduced.get(name)! ? adopted.get(name)! / introduced.get(name)! : 0,
      state: last ? last.shortTerm : null,
      archetype: last ? last.archetype : null,
      archetypeConfidence: last ? last.archetypeConfidence : null,
      trend: last ? classifyTrend(last.driftVelocity) : null,
      salientEmotion: last ? last.semantic.salientEmotion : null,
    };
  });
  participants.sort((a, b) => b.messages - a.messages);

  // ---- balance
  const turnCounts = names.map((n) => msgs.filter((m) => m.senderName === n).length);
  const total = turnCounts.reduce((a, b) => a + b, 0);
  const entropy = -turnCounts.reduce((acc, c) => (c ? acc + (c / total) * Math.log(c / total) : acc), 0);
  const balance = {
    messageGini: gini(turnCounts),
    wordGini: gini(participants.map((p) => p.words)),
    turnEntropy: names.length > 1 ? entropy / Math.log(names.length) : 0,
  };

  // ---- tension timeline and turning points
  let ema: number | null = null;
  const timeline: TimelinePoint[] = msgs.map((m, j) => {
    const o = observation.get(m.id) ?? { valence: 0, arousal: 0 };
    const tension = Math.max(0, -o.valence) * ((1 + o.arousal) / 2);
    ema = ema === null ? tension : TENSION_ALPHA * tension + (1 - TENSION_ALPHA) * ema;
    return { index: j, timestamp: m.timestamp, sender: m.senderName, valence: o.valence, arousal: o.arousal, tension, groupTension: ema };
  });
  const candidates = timeline
    .map((p, j) => ({ j, delta: j >= 3 ? p.groupTension - timeline[j - 3].groupTension : 0 }))
    .filter((c) => Math.abs(c.delta) >= 0.06)
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  const turningPoints: TurningPoint[] = [];
  for (const c of candidates) {
    if (turningPoints.length >= 5) break;
    if (turningPoints.some((t) => Math.abs(t.index - c.j) < 5)) continue;
    // attribute the turn to the message with the largest single-step change inside the window
    let trigger = c.j;
    for (let k = Math.max(1, c.j - 2); k <= c.j; k++) {
      const step = timeline[k].groupTension - timeline[k - 1].groupTension;
      const best = timeline[trigger].groupTension - timeline[Math.max(0, trigger - 1)].groupTension;
      if (Math.sign(step) === Math.sign(c.delta) && Math.abs(step) > Math.abs(best)) trigger = k;
    }
    turningPoints.push({
      index: trigger,
      timestamp: msgs[trigger].timestamp,
      sender: msgs[trigger].senderName,
      text: msgs[trigger].text,
      direction: c.delta > 0 ? 'heating' : 'cooling',
      delta: c.delta,
    });
  }
  turningPoints.sort((a, b) => a.index - b.index);

  return { participants, replyCounts, coordination, balance, timeline, turningPoints };
}
