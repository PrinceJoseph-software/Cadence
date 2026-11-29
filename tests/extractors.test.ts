import { describe, expect, it } from 'vitest';
import {
  computeShoutingScore,
  countHedges,
  extractLinguisticFeatures,
  extractSemanticFeatures,
  extractTemporalFeatures,
  tokenize,
} from '@/lib/behavior-engine/extractors';
import { msg } from './helpers';

function semantic(text: string) {
  const m = msg('other', 0, text);
  return extractSemanticFeatures(m, extractLinguisticFeatures(m, []), extractTemporalFeatures(m, []));
}

describe('tokenize', () => {
  it('is deterministic for CJK text across repeated calls (MATH-01)', () => {
    const inputs = ['我很开心', '我很开心 我很开心', '谢谢你的帮助', 'ありがとう、本当に助かります'];
    for (const s of inputs) {
      const first = tokenize(s);
      for (let i = 0; i < 5; i++) expect(tokenize(s)).toEqual(first);
    }
    expect(tokenize('我很开心 我很开心')).toEqual(['我', '很', '开心', '我', '很', '开心']);
  });

  it('keeps in-word hyphens and apostrophes, drops URLs and dash runs', () => {
    expect(tokenize('je viendrai peut-être')).toEqual(['je', 'viendrai', 'peut-être']);
    expect(tokenize("I'm fine -- see https://x.y/z ok")).toEqual(["i'm", 'fine', 'see', 'ok']);
  });
});

describe('arousal (MATH-03)', () => {
  it('does not depend on sentence-initial capitalisation', () => {
    expect(semantic('Yes').arousalRaw).toBeCloseTo(semantic('yes').arousalRaw, 10);
    expect(semantic('Fine, I will do it.').arousalRaw).toBeCloseTo(semantic('fine, i will do it.').arousalRaw, 10);
  });

  it('rises for shouting and exclamations', () => {
    const calm = semantic('Please merge the fix after review today').arousalRaw;
    const shouted = semantic('WHY did you merge this?! We CANNOT ship a broken release!').arousalRaw;
    expect(shouted - calm).toBeGreaterThan(0.5);
  });

  it('counts Unicode capitals and ignores acronyms', () => {
    expect(computeShoutingScore('ÉNORME PROBLÈME ici')).toBeGreaterThan(0.9);
    expect(computeShoutingScore('The API and QA review is done')).toBe(0);
    expect(computeShoutingScore('我很生气')).toBe(0);
  });
});

describe('valence', () => {
  it('does not treat the hedge "kind of" as kindness', () => {
    expect(semantic('That kind of complicates things').valenceRaw).toBeLessThanOrEqual(0.05);
  });

  it('applies the terse-reply rule (MATH-07)', () => {
    for (const t of ['k', 'fine', 'ok', 'whatever', 'sure.']) {
      expect(semantic(t).lexiconValence).toBeCloseTo(-0.35, 10);
      expect(semantic(t).valenceRaw).toBeLessThan(0);
    }
  });

  it('flips polarity under negation', () => {
    expect(semantic('this is not good').valenceRaw).toBeLessThan(0);
    expect(semantic('no problem at all').valenceRaw).toBeGreaterThan(0);
  });
});

describe('hedging (MATH-06)', () => {
  it('counts each hedge once and matches phrases on tokens', () => {
    expect(countHedges(tokenize('vielleicht'))).toBe(1);
    expect(countHedges(tokenize('lo haré un poco tarde'))).toBe(1.5);
    expect(countHedges(tokenize('maybe kind of'))).toBe(2.5);
    expect(countHedges(tokenize('a bitter taste'))).toBe(0);
  });
});

describe('language style matching (MATH-05)', () => {
  it('is 1 for identical texts and symmetric', () => {
    const a = msg('self', 0, 'I think we should go to the park because it is warm.');
    const b = msg('other', 3, 'I think we should go to the park because it is warm.');
    expect(extractLinguisticFeatures(b, [a]).lsmScore).toBeCloseTo(1, 3);
  });

  it('uses the documented prior before the user has written anything', () => {
    expect(extractLinguisticFeatures(msg('other', 0, 'hello there'), []).lsmScore).toBe(0.65);
  });
});

describe('temporal features (MATH-09)', () => {
  it('scores slow responses against prior response latencies', () => {
    const history = [
      msg('self', 0, 'hi'),
      msg('other', 2, 'hey'),
      msg('self', 5, 'how goes'),
      msg('other', 7, 'good'),
      msg('self', 10, 'free later?'),
    ];
    const t = extractTemporalFeatures(msg('other', 310, 'sorry just saw this'), history);
    expect(t.deltaSeconds).toBe(300 * 60);
    expect(t.latencyZScore).toBeGreaterThan(1);
  });

  it('does not score a burst follow-up as a fast response', () => {
    const history = [msg('self', 0, 'hi'), msg('other', 30, 'hey'), msg('self', 35, 'ok?'), msg('other', 60, 'yes')];
    const t = extractTemporalFeatures(msg('other', 61, 'also this'), history);
    expect(t.latencyZScore).toBe(0);
    expect(t.burstiness).toBeGreaterThan(0);
  });
});

describe('lexicon lookups', () => {
  it('ignores Object.prototype keys such as "constructor" (previously NaN)', () => {
    const s = semantic('The constructor of this class calls toString and valueOf');
    expect(s.lexiconValence).toBe(0.05);
    expect(Number.isFinite(s.valenceRaw)).toBe(true);
    expect(Number.isFinite(s.trustRaw)).toBe(true);
  });
});

describe('learned emotion evidence', () => {
  it('reads basic emotions and fuses them into valence', () => {
    expect(semantic('I am so angry and furious at you').salientEmotion).toBe('anger');
    expect(semantic('thank you so much, this made me really happy').salientEmotion).toBe('joy');
    expect(semantic('I miss her so much, I feel so lonely and sad').salientEmotion).toBe('sadness');
    expect(semantic('ok see you at 5').salientEmotion).toBe('neutral');
    expect(semantic('I feel so lonely and hopeless').valenceRaw).toBeLessThan(-0.2);
    const mix = semantic('thank you so much').emotionMix;
    expect(Object.values(mix).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
  });
});
