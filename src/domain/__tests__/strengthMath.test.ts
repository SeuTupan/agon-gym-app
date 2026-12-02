import { describe, expect, it } from '@jest/globals';

import {
  calculateE1RM,
  calculateWarmupSets,
  detectSetPR,
  estimateKgFromLoad,
  evaluateProgressionHint,
  formatLoadDisplay,
  roundToHalfPlate,
  stepLoad,
} from '../strengthMath';

describe('strengthMath', () => {
  describe('roundToHalfPlate', () => {
    it('rounds to nearest 0.5 plate increment and clamps non-positive/invalid to 0', () => {
      expect(roundToHalfPlate(0.24)).toBe(0);
      expect(roundToHalfPlate(0.25)).toBe(0.5);
      expect(roundToHalfPlate(6.26)).toBe(6.5);
      expect(roundToHalfPlate(6.74)).toBe(6.5);
      expect(roundToHalfPlate(6.75)).toBe(7);
      expect(roundToHalfPlate(0)).toBe(0);
      expect(roundToHalfPlate(-4.5)).toBe(0);
      expect(roundToHalfPlate(Number.NaN)).toBe(0);
      expect(roundToHalfPlate(Number.POSITIVE_INFINITY)).toBe(0);
    });
  });

  describe('stepLoad', () => {
    it('steps plates by +/-0.5 and never goes below 0', () => {
      expect(stepLoad(6, 'plates', 1)).toBe(6.5);
      expect(stepLoad(6.5, 'plates', -1)).toBe(6);
      expect(stepLoad(0.5, 'plates', -1)).toBe(0);
      expect(stepLoad(0, 'plates', -1)).toBe(0);
    });

    it('steps kg by +/-2 and never goes below 0', () => {
      expect(stepLoad(14, 'kg', 1)).toBe(16);
      expect(stepLoad(14, 'kg', -1)).toBe(12);
      expect(stepLoad(1, 'kg', -1)).toBe(0);
    });

    it('steps lb by +/-5 and never goes below 0', () => {
      expect(stepLoad(45, 'lb', 1)).toBe(50);
      expect(stepLoad(45, 'lb', -1)).toBe(40);
      expect(stepLoad(3, 'lb', -1)).toBe(0);
    });

    it('respects customStep when provided', () => {
      expect(stepLoad(10, 'kg', 1, 1.25)).toBe(11.25);
      expect(stepLoad(5, 'plates', 1, 1)).toBe(6);
    });
  });

  describe('estimateKgFromLoad', () => {
    it('returns kg directly, converts lb accurately, and estimates plates with custom or default 5kg/plate', () => {
      expect(estimateKgFromLoad(14, 'kg')).toBe(14);
      expect(estimateKgFromLoad(100, 'lb')).toBe(45.36);
      expect(estimateKgFromLoad(6.5, 'plates')).toBe(32.5);
      expect(estimateKgFromLoad(6.5, 'plates', 7)).toBe(45.5);
      expect(estimateKgFromLoad(6.5, 'plates', null)).toBe(32.5);
      expect(estimateKgFromLoad(0, 'plates', 7)).toBe(0);
      expect(estimateKgFromLoad(-5, 'kg')).toBe(0);
    });
  });

  describe('calculateE1RM', () => {
    it('calculates Epley and Brzycki e1RM, returns load for 1 rep, and 0 for 0/invalid reps', () => {
      expect(calculateE1RM(60, 0)).toBe(0);
      expect(calculateE1RM(0, 6)).toBe(0);
      expect(calculateE1RM(80, 1)).toBe(80);
      expect(calculateE1RM(80, 1, 'brzycki')).toBe(80);

      // Epley: 100 * (1 + 6/30) = 120
      expect(calculateE1RM(100, 6, 'epley')).toBe(120);
      // Brzycki: 100 * (36 / (37 - 6)) = 116.13
      expect(calculateE1RM(100, 6, 'brzycki')).toBe(116.13);
      // Clamps reps > 36 safely in Brzycki without division by zero
      expect(calculateE1RM(50, 40, 'brzycki')).toBe(1800);
    });
  });

  describe('calculateWarmupSets', () => {
    it('suggests W1 (~50%, 6-8 reps) and W2 (~80%, 2-3 reps) rounded to 0.5 for plates and 1 for kg', () => {
      const platesWarmup = calculateWarmupSets(7, 'plates');
      expect(platesWarmup).toHaveLength(2);
      expect(platesWarmup[0]).toMatchObject({
        label: 'W1',
        percentage: 50,
        loadValue: 3.5,
        loadUnit: 'plates',
        targetRepsLabel: '6–8',
      });
      expect(platesWarmup[1]).toMatchObject({
        label: 'W2',
        percentage: 80,
        loadValue: 5.5,
        loadUnit: 'plates',
        targetRepsLabel: '2–3',
      });

      const kgWarmup = calculateWarmupSets(23, 'kg');
      expect(kgWarmup).toHaveLength(2);
      expect(kgWarmup[0]).toMatchObject({
        label: 'W1',
        percentage: 50,
        loadValue: 12,
        loadUnit: 'kg',
        targetRepsLabel: '6–8',
      });
      expect(kgWarmup[1]).toMatchObject({
        label: 'W2',
        percentage: 80,
        loadValue: 18,
        loadUnit: 'kg',
        targetRepsLabel: '2–3',
      });

      expect(calculateWarmupSets(0, 'plates')).toEqual([]);
    });
  });

  describe('evaluateProgressionHint', () => {
    it('triggers ready when hitting >= repCeiling at 0-1 RIR across 2 consecutive sessions', () => {
      const hintPlates = evaluateProgressionHint(
        [
          [
            { loadValue: 7, reps: 6, rir: 1 },
            { loadValue: 7, reps: 6, rir: 0 },
          ],
          [
            { loadValue: 7, reps: 7, rir: 1 },
            { loadValue: 7, reps: 6, rir: null },
          ],
        ],
        6,
        'plates'
      );
      expect(hintPlates.ready).toBe(true);
      expect(hintPlates.suggestedIncrement).toBe(1);
      expect(hintPlates.messagePt).toContain('+1 placa');

      const hintKg = evaluateProgressionHint(
        [
          [{ loadValue: 14, reps: 8, rir: 0 }],
          [{ loadValue: 14, reps: 8, rir: 1 }],
        ],
        8,
        'kg'
      );
      expect(hintKg.ready).toBe(true);
      expect(hintKg.suggestedIncrement).toBe(2);
      expect(hintKg.messagePt).toContain('+2 kg');
    });

    it('does NOT trigger with only 1 session, missing repCeiling, or RIR >= 2', () => {
      expect(
        evaluateProgressionHint(
          [[{ loadValue: 7, reps: 8, rir: 0 }]],
          6,
          'plates'
        ).ready
      ).toBe(false);

      expect(
        evaluateProgressionHint(
          [
            [{ loadValue: 7, reps: 6, rir: 2 }],
            [{ loadValue: 7, reps: 6, rir: 0 }],
          ],
          6,
          'plates'
        ).ready
      ).toBe(false);

      expect(
        evaluateProgressionHint(
          [
            [{ loadValue: 7, reps: 5, rir: 0 }],
            [{ loadValue: 7, reps: 6, rir: 1 }],
          ],
          6,
          'plates'
        ).ready
      ).toBe(false);

      expect(
        evaluateProgressionHint(
          [[], [{ loadValue: 7, reps: 6, rir: 0 }]],
          6,
          'plates'
        ).ready
      ).toBe(false);
    });
  });

  describe('detectSetPR', () => {
    const history = [
      { loadValue: 10, reps: 5 }, // e1RM: 11.67
      { loadValue: 8, reps: 6 }, // e1RM: 9.6
    ];

    it('strictly returns isPR: false for warmup sets (W) even with massive load', () => {
      expect(
        detectSetPR({ setType: 'W', loadValue: 999, reps: 20 }, history)
      ).toEqual({ isPR: false, prType: null });
    });

    it('returns isPR: false when history is empty', () => {
      expect(
        detectSetPR({ setType: 'N', loadValue: 10, reps: 6 }, [])
      ).toEqual({ isPR: false, prType: null });
    });

    it('detects load, e1rm, and reps PRs for N/D/F sets', () => {
      expect(
        detectSetPR({ setType: 'N', loadValue: 10.5, reps: 5 }, history)
      ).toEqual({ isPR: true, prType: 'load' });

      // Same max load 10, more reps -> higher e1RM (12.0 > 11.67)
      expect(
        detectSetPR({ setType: 'F', loadValue: 10, reps: 6 }, history)
      ).toEqual({ isPR: true, prType: 'e1rm' });

      // Lower load than bestLoad (8 < 10), e1RM (8 * (1 + 10/30) = 10.67 <= 11.67),
      // but beats previous reps at >= 8 (8 -> 6, 10 -> 5 -> max=6; 10 > 6)
      expect(
        detectSetPR({ setType: 'D', loadValue: 8, reps: 10 }, history)
      ).toEqual({ isPR: true, prType: 'reps' });

      // No PR when equal or inferior
      expect(
        detectSetPR({ setType: 'N', loadValue: 10, reps: 5 }, history)
      ).toEqual({ isPR: false, prType: null });
    });
  });

  describe('formatLoadDisplay', () => {
    it('formats PT-BR decimal comma and unit suffixes cleanly', () => {
      expect(formatLoadDisplay(6.5, 'plates')).toBe('6,5 pl');
      expect(formatLoadDisplay(6, 'plates')).toBe('6 pl');
      expect(formatLoadDisplay(14, 'kg')).toBe('14 kg');
      expect(formatLoadDisplay(12.5, 'kg')).toBe('12,5 kg');
      expect(formatLoadDisplay(45, 'lb')).toBe('45 lb');
    });
  });
});
