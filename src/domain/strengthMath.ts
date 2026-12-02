import type {
  LoadUnit,
  PRResult,
  ProgressionHint,
  SetType,
  WarmupSetSuggestion,
} from './types';

const LB_TO_KG = 0.45359237;
const DEFAULT_PLATE_KG = 5;

/**
 * Rounds any numeric load to the nearest 0.5 step (first-class cable-stack half-plates).
 */
export function roundToHalfPlate(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.round(value * 2) / 2;
}

/**
 * Increments or decrements a load respecting its native unit:
 * - plates: +/- 0.5 default (half-plate adapter)
 * - kg: +/- 2 default
 * - lb: +/- 5 default
 */
export function stepLoad(
  value: number,
  unit: LoadUnit,
  direction: 1 | -1,
  customStep?: number
): number {
  const defaultStep = unit === 'plates' ? 0.5 : unit === 'kg' ? 2 : 5;
  const step = customStep ?? defaultStep;
  const next = Math.max(0, value + direction * step);
  if (unit === 'plates') {
    return roundToHalfPlate(next);
  }
  return Math.round(next * 100) / 100;
}

/**
 * Converts a load in kg, lb, or plates into an estimated kg value for tonnage metrics.
 */
export function estimateKgFromLoad(
  loadValue: number,
  unit: LoadUnit,
  plateWeightEstimateKg?: number | null
): number {
  if (!Number.isFinite(loadValue) || loadValue <= 0) return 0;
  if (unit === 'kg') return Math.round(loadValue * 100) / 100;
  if (unit === 'lb') return Math.round(loadValue * LB_TO_KG * 100) / 100;
  const perPlate =
    plateWeightEstimateKg && plateWeightEstimateKg > 0
      ? plateWeightEstimateKg
      : DEFAULT_PLATE_KG;
  return Math.round(loadValue * perPlate * 100) / 100;
}

/**
 * Calculates estimated 1RM using Epley (default) or Brzycki formula.
 * Works equally for kg, lb, or plates (relative strength progression).
 */
export function calculateE1RM(
  loadValue: number,
  reps: number,
  formula: 'epley' | 'brzycki' = 'epley'
): number {
  if (!Number.isFinite(loadValue) || loadValue <= 0 || !Number.isFinite(reps) || reps <= 0) {
    return 0;
  }
  if (reps === 1) {
    return Math.round(loadValue * 100) / 100;
  }
  if (formula === 'brzycki') {
    const clampedReps = Math.min(reps, 36);
    return Math.round((loadValue * (36 / (37 - clampedReps))) * 100) / 100;
  }
  return Math.round(loadValue * (1 + reps / 30) * 100) / 100;
}

/**
 * Generates official AGÔN specific warmup suggestions before the first working set:
 * - W1: ~50% working load (6–8 easy reps)
 * - W2: ~80% working load (2–3 crisp reps)
 */
export function calculateWarmupSets(
  workingLoad: number,
  unit: LoadUnit
): WarmupSetSuggestion[] {
  if (!Number.isFinite(workingLoad) || workingLoad <= 0) {
    return [];
  }

  const roundForUnit = (raw: number): number => {
    if (unit === 'plates') {
      return Math.max(0.5, roundToHalfPlate(raw));
    }
    return Math.max(1, Math.round(raw));
  };

  return [
    {
      label: 'W1',
      percentage: 50,
      loadValue: roundForUnit(workingLoad * 0.5),
      loadUnit: unit,
      targetRepsLabel: '6–8',
      notePt: 'Aquecimento (~50%) · 6–8 reps fáceis',
    },
    {
      label: 'W2',
      percentage: 80,
      loadValue: roundForUnit(workingLoad * 0.8),
      loadUnit: unit,
      targetRepsLabel: '2–3',
      notePt: 'Potenciação (~80%) · 2–3 reps rápidas',
    },
  ];
}

export interface SessionSetSample {
  loadValue: number;
  reps: number;
  rir: number | null;
}

/**
 * Evaluates whether the athlete hit the rep ceiling (>= repCeiling) at 0–1 RIR
 * across working sets in 2 consecutive recent sessions.
 */
export function evaluateProgressionHint(
  recentSessionsSets: SessionSetSample[][],
  repCeiling: number,
  loadUnit: LoadUnit
): ProgressionHint {
  const defaultInc = loadUnit === 'plates' ? 1 : loadUnit === 'kg' ? 2 : 5;

  if (recentSessionsSets.length < 2) {
    return {
      ready: false,
      suggestedIncrement: defaultInc,
      loadUnit,
      messagePt: null,
    };
  }

  const lastTwo = recentSessionsSets.slice(0, 2);
  const bothQualified = lastTwo.every((sessionSets) => {
    if (sessionSets.length === 0) return false;
    return sessionSets.every(
      (s) => s.reps >= repCeiling && (s.rir === null || s.rir <= 1)
    );
  });

  if (!bothQualified) {
    return {
      ready: false,
      suggestedIncrement: defaultInc,
      loadUnit,
      messagePt: null,
    };
  }

  const messagePt =
    loadUnit === 'plates'
      ? '↑ Pronto para subir +1 placa (ou +0,5 com pino)'
      : loadUnit === 'kg'
        ? '↑ Pronto para subir +2 kg'
        : '↑ Pronto para subir +5 lb';

  return {
    ready: true,
    suggestedIncrement: defaultInc,
    loadUnit,
    messagePt,
  };
}

/**
 * Detects whether a completed set is a Personal Record (PR).
 * Strictly ignores warmup sets ('W').
 */
export function detectSetPR(
  candidate: { setType: SetType; loadValue: number; reps: number },
  historyValidSets: Array<{ loadValue: number; reps: number }>
): PRResult {
  if (
    candidate.setType === 'W' ||
    candidate.loadValue <= 0 ||
    candidate.reps <= 0
  ) {
    return { isPR: false, prType: null };
  }

  if (historyValidSets.length === 0) {
    return { isPR: false, prType: null };
  }

  let bestLoad = 0;
  let bestE1rm = 0;
  let bestRepsAtSameOrHigherLoad = 0;

  for (const h of historyValidSets) {
    if (h.loadValue > bestLoad) bestLoad = h.loadValue;
    const hE1rm = calculateE1RM(h.loadValue, h.reps);
    if (hE1rm > bestE1rm) bestE1rm = hE1rm;
    if (h.loadValue >= candidate.loadValue && h.reps > bestRepsAtSameOrHigherLoad) {
      bestRepsAtSameOrHigherLoad = h.reps;
    }
  }

  const candidateE1rm = calculateE1RM(candidate.loadValue, candidate.reps);

  if (candidate.loadValue > bestLoad) {
    return { isPR: true, prType: 'load' };
  }
  if (candidateE1rm > bestE1rm + 0.01) {
    return { isPR: true, prType: 'e1rm' };
  }
  if (
    bestRepsAtSameOrHigherLoad > 0 &&
    candidate.reps > bestRepsAtSameOrHigherLoad
  ) {
    return { isPR: true, prType: 'reps' };
  }

  return { isPR: false, prType: null };
}

/**
 * Formats load values using PT-BR decimal comma and clean unit suffixes.
 */
export function formatLoadDisplay(loadValue: number, unit: LoadUnit): string {
  const formatted = Number.isInteger(loadValue)
    ? String(loadValue)
    : loadValue.toFixed(1).replace('.', ',');

  if (unit === 'plates') {
    return `${formatted} pl`;
  }
  return `${formatted} ${unit}`;
}
