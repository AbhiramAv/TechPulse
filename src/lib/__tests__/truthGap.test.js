import { describe, it, expect } from 'vitest';
import { computeGap, gapLabel, gapClass, gapVerdict } from '../truthGap.js';

describe('computeGap', () => {
  it('returns positive for underrated tech (high use, low hype)', () => {
    // Python: hyp=45 → round(45/10)=5, use=99 → round(99/10)=10 → 10-5 = +5
    expect(computeGap(45, 99)).toBe(5);
  });
  it('returns negative for overhyped tech (high hype, low use)', () => {
    // LLM/AI: hyp=98 → round(98/10)=10, use=52 → round(52/10)=5 → 5-10 = -5
    expect(computeGap(98, 52)).toBe(-5);
  });
  it('returns near-zero for balanced tech', () => {
    // Go: hyp=38 → 4, use=62 → 6 → +2
    expect(computeGap(38, 62)).toBe(2);
  });
  it('returns 0 for exactly balanced scores', () => {
    expect(computeGap(50, 50)).toBe(0);
  });
});

describe('gapLabel', () => {
  it('labels gap > 2 as Underrated', () => expect(gapLabel(5)).toBe('Underrated'));
  it('labels gap < -2 as Overhyped',  () => expect(gapLabel(-5)).toBe('Overhyped'));
  it('labels gap -2 to +2 as Balanced', () => expect(gapLabel(1)).toBe('Balanced'));
  it('labels gap exactly 2 as Balanced', () => expect(gapLabel(2)).toBe('Balanced'));
  it('labels gap exactly -2 as Balanced', () => expect(gapLabel(-2)).toBe('Balanced'));
});

describe('gapClass', () => {
  it('returns "under" for positive gap > 2', () => expect(gapClass(5)).toBe('under'));
  it('returns "over" for negative gap < -2',  () => expect(gapClass(-5)).toBe('over'));
  it('returns "bal" for gap in range',         () => expect(gapClass(0)).toBe('bal'));
});

describe('gapVerdict', () => {
  it('returns underrated verdict for gap > 2', () => {
    expect(gapVerdict(5)).toBe('Silent workhorse. Far more shipped than discussed.');
  });
  it('returns overhyped verdict for gap < -2', () => {
    expect(gapVerdict(-5)).toBe('Hot topic. Far more talked about than downloaded.');
  });
  it('returns balanced verdict for gap in range', () => {
    expect(gapVerdict(1)).toBe('Discourse and usage roughly in sync.');
  });
});
