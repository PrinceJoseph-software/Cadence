/**
 * External validation of the Cadence engine on real, independently labelled conversations.
 *
 *   bash scripts/validation/fetch-datasets.sh
 *   npx tsx scripts/validation/evaluate.ts [--split test|dev|train] [--out docs/validation-results.json]
 *
 * MELD (dyadic split, TV dialogue, per-utterance sentiment + 7 emotions):
 *   1. valence vs sentiment           2. arousal vs emotion-implied arousal
 *   3. archetype vs emotion proxy     4. shift alerts vs real emotion shifts
 * ESConv (emotional-support chats, supporter strategies, seeker ratings and intensity):
 *   5. inferred strategy vs annotated strategy
 *   6. mood trajectory vs reported change in emotional intensity
 *   7. "did the supporter do what Cadence recommends?" vs the seeker's turn ratings
 */
import fs from 'node:fs';
import { ACTION_STRATEGIES, ARCHETYPE_IDS, balancedEmotion, classifyArchetype, inferSelfActionStrategy, runBehaviorEngine } from '../../lib/behavior-engine/engine';
import { DEFAULT_HYPERPARAMETERS } from '../../lib/behavior-engine/validation';
import type { ActionStrategyId, ArchetypeId, MessageEvent, StateSnapshot } from '../../lib/behavior-engine/types';
import { ESCONV_TO_CADENCE, loadEsconv, loadMeld, type MeldEmotion } from './datasets';
import { accuracy, auc, bootstrapCI, cohenKappa, macroF1, mean, round, spearman } from './metrics';

const arg = (name: string, def: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : def;
};
const split = arg('split', 'test') as 'train' | 'dev' | 'test';
const outFile = arg('out', '');

const CONFIG = { ...DEFAULT_HYPERPARAMETERS, goal: 'build_rapport' as const };

// Russell circumplex: high-activation vs low-activation emotions (joy and disgust left out as mixed).
const HIGH_AROUSAL = new Set<MeldEmotion>(['anger', 'fear', 'surprise']);
const LOW_AROUSAL = new Set<MeldEmotion>(['neutral', 'sadness']);

/** Emotion → archetype proxy (author judgement; surprise has no counterpart and is excluded). */
const EMOTION_TO_ARCHETYPE: Partial<Record<MeldEmotion, ArchetypeId>> = {
  joy: 'receptive_warm',
  neutral: 'analytical_neutral',
  fear: 'guarded_defensive',
  sadness: 'withdrawn_low_bandwidth',
  anger: 'volatile_high_arousal',
  disgust: 'volatile_high_arousal',
};

type Row = {
  dialogue: string;
  snap: StateSnapshot;
  emotion: MeldEmotion;
  sentiment: number;
  prevEmotion: MeldEmotion | null;
  prevObs: StateSnapshot['observation'] | null;
};

function meldRows(which: 'train' | 'dev' | 'test'): Row[] {
  const rows: Row[] = [];
  for (const d of loadMeld(which)) {
    const r = runBehaviorEngine(d.messages, 'casual', CONFIG);
    let prev: Row | null = null;
    for (const snap of r.snapshots) {
      const lab = d.labels[snap.messageId];
      if (!lab) continue;
      const row: Row = {
        dialogue: d.id,
        snap,
        emotion: lab.emotion,
        sentiment: lab.sentiment === 'positive' ? 1 : lab.sentiment === 'negative' ? -1 : 0,
        prevEmotion: prev?.emotion ?? null,
        prevObs: prev?.snap.observation ?? null,
      };
      rows.push(row);
      prev = row;
    }
  }
  return rows;
}

const groupBy = <T>(xs: T[], key: (x: T) => string) => {
  const m = new Map<string, T[]>();
  for (const x of xs) m.set(key(x), [...(m.get(key(x)) ?? []), x]);
  return Array.from(m.values());
};

const report: Record<string, unknown> = { split, generatedAt: new Date().toISOString().slice(0, 10) };
const log = (...a: unknown[]) => console.log(...a);

// ------------------------------------------------------------------ MELD
const rows = meldRows(split);
const groups = groupBy(rows, (r) => r.dialogue);
log(`MELD dyadic ${split}: ${rows.length} labelled utterances in ${groups.length} dialogue perspectives`);

{
  // 1. Valence
  const rho = (rs: Row[]) => spearman(rs.map((r) => r.snap.observation.valence), rs.map((r) => r.sentiment));
  const pn = (rs: Row[]) => {
    const f = rs.filter((r) => r.sentiment !== 0);
    return auc(f.map((r) => r.snap.observation.valence), f.map((r) => r.sentiment > 0));
  };
  report.valence = {
    spearmanVsSentiment: round(rho(rows)),
    spearmanCI95: bootstrapCI(groups, rho, 400).map((x) => round(x)),
    aucPositiveVsNegative: round(pn(rows)),
    aucCI95: bootstrapCI(groups, pn, 400).map((x) => round(x)),
    coverage: round(rows.filter((r) => r.snap.observation.valence !== 0.05).length / rows.length),
  };
  log('1. valence', report.valence);
}
{
  // 2. Arousal
  const f = (rs: Row[]) => rs.filter((r) => HIGH_AROUSAL.has(r.emotion) || LOW_AROUSAL.has(r.emotion));
  const a = (rs: Row[]) => {
    const x = f(rs);
    return auc(x.map((r) => r.snap.observation.arousal), x.map((r) => HIGH_AROUSAL.has(r.emotion)));
  };
  report.arousal = { aucHighVsLow: round(a(rows)), aucCI95: bootstrapCI(groups, a, 400).map((x) => round(x)), n: f(rows).length };
  log('2. arousal', report.arousal);
}
{
  // 3. Archetype proxy
  const lab = rows.filter((r) => EMOTION_TO_ARCHETYPE[r.emotion]);
  const gold = lab.map((r) => EMOTION_TO_ARCHETYPE[r.emotion]!);
  const predObs = lab.map((r) => classifyArchetype(r.snap.observation, balancedEmotion(r.snap.semantic.emotionMix)).archetype);
  const predShort = lab.map((r) => r.snap.archetype);
  const majority = ARCHETYPE_IDS.reduce((best, k) => (gold.filter((g) => g === k).length > gold.filter((g) => g === best).length ? k : best));
  report.archetypeProxy = {
    n: lab.length,
    macroF1_observation: round(macroF1(predObs, gold, ARCHETYPE_IDS).macroF1),
    perClassF1_observation: Object.fromEntries(Object.entries(macroF1(predObs, gold, ARCHETYPE_IDS).perClass).map(([k, v]) => [k, round(v)])),
    macroF1_smoothedState: round(macroF1(predShort, gold, ARCHETYPE_IDS).macroF1),
    macroF1_majorityBaseline: round(macroF1(gold.map(() => majority), gold, ARCHETYPE_IDS).macroF1),
    accuracy_observation: round(accuracy(predObs, gold)),
  };
  log('3. archetype proxy', report.archetypeProxy);
}
{
  // 4. Emotion shifts
  const s = rows.filter((r) => r.prevEmotion !== null && r.prevObs !== null);
  const isShift = s.map((r) => r.emotion !== r.prevEmotion);
  const jump = s.map((r) => Math.hypot(...(['valence', 'arousal', 'engagement', 'directness', 'trust'] as const).map((k) => r.snap.observation[k] - r.prevObs![k])));
  report.emotionShift = {
    n: s.length,
    shiftRate: round(mean(isShift.map(Number))),
    auc_anomalyNorm: round(auc(s.map((r) => r.snap.anomalyNorm), isShift)),
    auc_driftNorm: round(auc(s.map((r) => r.snap.driftNorm), isShift)),
    auc_observationJump: round(auc(jump, isShift)),
  };
  log('4. emotion shift', report.emotionShift);
}

// ------------------------------------------------------------------ ESConv
const esPart = arg('esconv', 'holdout');
const allConvs = loadEsconv();
const cut = Math.floor(allConvs.length * 0.7);
// Fixed split by conversation: the first 70 % may be used for development, the last 30 % is held out.
const convs = esPart === 'dev' ? allConvs.slice(0, cut) : esPart === 'all' ? allConvs : allConvs.slice(cut);
report.esconvPart = esPart;
log(`ESConv (${esPart}): ${convs.length} conversations`);
{
  // 5. Strategy inference
  const gold: ActionStrategyId[] = [];
  const pred: ActionStrategyId[] = [];
  for (const c of convs) {
    for (const m of c.messages) {
      const s = c.strategies[m.id];
      const mapped = s && ESCONV_TO_CADENCE[s];
      if (!mapped) continue;
      gold.push(mapped);
      pred.push(inferSelfActionStrategy(m, null));
    }
  }
  const classes = ['validate_empathize', 'direct_clarify', 'mirror_pace'] as ActionStrategyId[];
  report.strategyInference = {
    n: gold.length,
    accuracy: round(accuracy(pred, gold)),
    cohenKappa: round(cohenKappa(pred, gold)),
    macroF1: round(macroF1(pred, gold, classes).macroF1),
    perClassF1: Object.fromEntries(Object.entries(macroF1(pred, gold, classes).perClass).map(([k, v]) => [k, round(v)])),
    predictedDistribution: Object.fromEntries(ACTION_STRATEGIES.map((a) => [a, pred.filter((p) => p === a).length])),
  };
  log('5. strategy inference', report.strategyInference);
}
{
  // 6 & 7. Trajectory vs outcome, and advice vs feedback
  const traj: Array<{ dv: number; improvement: number; finalV: number; finalIntensity: number; firstA: number; initialIntensity: number; id: string }> = [];
  const advice: Array<{ id: string; agree: boolean; feedback: number; rankOfActual: number }> = [];
  const reaction: Array<{ id: string; agree: boolean; delta: number; pre: number }> = [];
  for (const c of convs) {
    const r = runBehaviorEngine(c.messages, 'deep', CONFIG);
    if (r.snapshots.length < 2 || !Number.isFinite(c.initialIntensity) || !Number.isFinite(c.finalIntensity)) continue;
    const first = r.snapshots[0];
    const last = r.snapshots[r.snapshots.length - 1];
    traj.push({
      id: c.id,
      dv: last.shortTerm.valence - first.shortTerm.valence,
      improvement: c.initialIntensity - c.finalIntensity,
      finalV: last.shortTerm.valence,
      finalIntensity: c.finalIntensity,
      firstA: first.observation.arousal,
      initialIntensity: c.initialIntensity,
    });

    // For each supporter turn: what would Cadence have recommended at that point, did the supporter
    // do it, and how did the seeker rate the next turns?
    for (let i = 0; i < c.messages.length; i++) {
      const m = c.messages[i];
      const actual = ESCONV_TO_CADENCE[c.strategies[m.id]];
      if (m.sender !== 'self' || !actual) continue;
      const next = c.messages.slice(i + 1).find((x) => x.sender === 'other');
      const prefix: MessageEvent[] = c.messages.slice(0, i);
      const pre = runBehaviorEngine(prefix, 'deep', CONFIG);
      const rec = pre.recommendation;
      if (!rec) continue;
      // Reaction outcome: change in the seeker's own message valence across the supporter's turn.
      if (next && pre.latestSnapshot) {
        const after = runBehaviorEngine([...prefix, m, next], 'deep', CONFIG).latestSnapshot!;
        reaction.push({
          id: c.id,
          agree: rec.topAction === actual,
          delta: after.observation.valence - pre.latestSnapshot.observation.valence,
          pre: pre.latestSnapshot.observation.valence,
        });
      }
      const fb = next ? c.feedback[next.id] : undefined;
      if (fb === undefined) continue;
      const ranked = rec.rankedActions.map((a) => a.action);
      advice.push({ id: c.id, agree: rec.topAction === actual, feedback: fb, rankOfActual: ranked.indexOf(actual) + 1 });
    }
  }
  const tg = groupBy(traj, (t) => t.id);
  const rhoImp = (ts: typeof traj) => spearman(ts.map((t) => t.dv), ts.map((t) => t.improvement));
  report.trajectory = {
    n: traj.length,
    spearman_valenceChange_vs_intensityDrop: round(rhoImp(traj)),
    ci95: bootstrapCI(tg, rhoImp, 400).map((x) => round(x)),
    spearman_finalValence_vs_finalIntensity: round(spearman(traj.map((t) => t.finalV), traj.map((t) => t.finalIntensity))),
    spearman_firstArousal_vs_initialIntensity: round(spearman(traj.map((t) => t.firstA), traj.map((t) => t.initialIntensity))),
  };
  log('6. trajectory', report.trajectory);

  const ag = groupBy(advice, (a) => a.id);
  const diff = (as: typeof advice) => mean(as.filter((a) => a.agree).map((a) => a.feedback)) - mean(as.filter((a) => !a.agree).map((a) => a.feedback));
  report.advice = {
    n: advice.length,
    agreementRate: round(mean(advice.map((a) => Number(a.agree)))),
    meanFeedback_whenSupporterFollowedCadence: round(mean(advice.filter((a) => a.agree).map((a) => a.feedback))),
    meanFeedback_otherwise: round(mean(advice.filter((a) => !a.agree).map((a) => a.feedback))),
    difference: round(diff(advice)),
    differenceCI95: bootstrapCI(ag, diff, 400).map((x) => round(x)),
    spearman_rankOfActualAction_vs_feedback: round(spearman(advice.map((a) => a.rankOfActual), advice.map((a) => a.feedback))),
  };
  log('7. advice vs feedback', report.advice);

  const rg = groupBy(reaction, (a) => a.id);
  const rdiff = (as: typeof reaction) => mean(as.filter((a) => a.agree).map((a) => a.delta)) - mean(as.filter((a) => !a.agree).map((a) => a.delta));
  // Stratified by the seeker's starting valence (quintiles) so that regression to the mean cannot
  // produce the effect: compare followed vs not-followed turns that started from similar moods.
  const cuts = [...reaction.map((r) => r.pre)].sort((a, b) => a - b);
  const q = (p: number) => cuts[Math.floor(p * (cuts.length - 1))];
  const edges = [q(0.2), q(0.4), q(0.6), q(0.8)];
  const stratum = (v: number) => edges.filter((e) => v > e).length;
  const sdiff = (as: typeof reaction) => {
    let num = 0;
    let den = 0;
    for (let k = 0; k < 5; k++) {
      const s = as.filter((a) => stratum(a.pre) === k);
      const yes = s.filter((a) => a.agree);
      const no = s.filter((a) => !a.agree);
      if (!yes.length || !no.length) continue;
      num += s.length * (mean(yes.map((a) => a.delta)) - mean(no.map((a) => a.delta)));
      den += s.length;
    }
    return num / den;
  };
  report.reaction = {
    n: reaction.length,
    agreementRate: round(mean(reaction.map((a) => Number(a.agree)))),
    meanValenceChange_whenFollowed: round(mean(reaction.filter((a) => a.agree).map((a) => a.delta))),
    meanValenceChange_otherwise: round(mean(reaction.filter((a) => !a.agree).map((a) => a.delta))),
    difference: round(rdiff(reaction)),
    differenceCI95: bootstrapCI(rg, rdiff, 400).map((x) => round(x)),
    stratifiedDifference: round(sdiff(reaction)),
    stratifiedCI95: bootstrapCI(rg, sdiff, 400).map((x) => round(x)),
  };
  log('8. advice vs next-turn reaction', report.reaction);
}

if (outFile) {
  fs.writeFileSync(outFile, JSON.stringify(report, null, 2) + '\n');
  log(`wrote ${outFile}`);
}
