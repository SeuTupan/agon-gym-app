import { describe, expect, it } from '@jest/globals';

import {
  OFFICIAL_EXERCISES,
  OFFICIAL_EXERCISE_IDS,
  OFFICIAL_ROUTINE_EXERCISES,
  OFFICIAL_ROUTINE_IDS,
  OFFICIAL_TEMPLATE_ROUTINES,
} from '../officialSeed';

describe('officialSeed', () => {
  it('contains exactly 21 official exercises (10 in Treino A, 11 in Treino B)', () => {
    expect(OFFICIAL_EXERCISES).toHaveLength(21);
    expect(OFFICIAL_TEMPLATE_ROUTINES).toHaveLength(2);
    expect(OFFICIAL_ROUTINE_EXERCISES).toHaveLength(21);

    const treinoAExercises = OFFICIAL_ROUTINE_EXERCISES.filter(
      (re) => re.routineId === OFFICIAL_ROUTINE_IDS.treinoA
    );
    const treinoBExercises = OFFICIAL_ROUTINE_EXERCISES.filter(
      (re) => re.routineId === OFFICIAL_ROUTINE_IDS.treinoB
    );

    expect(treinoAExercises).toHaveLength(10);
    expect(treinoBExercises).toHaveLength(11);
  });

  it('has exactly 19 plates exercises and 2 kg exercises (Rosca Martelo com Halter and Abdominal no Banco Declinado)', () => {
    const platesExercises = OFFICIAL_EXERCISES.filter(
      (ex) => ex.defaultLoadUnit === 'plates'
    );
    const kgExercises = OFFICIAL_EXERCISES.filter(
      (ex) => ex.defaultLoadUnit === 'kg'
    );

    expect(platesExercises).toHaveLength(19);
    expect(kgExercises).toHaveLength(2);
    expect(kgExercises.map((ex) => ex.namePt)).toEqual([
      'Rosca Martelo com Halter',
      'Abdominal no Banco Declinado',
    ]);

    const routinePlates = OFFICIAL_ROUTINE_EXERCISES.filter(
      (re) => re.loadUnit === 'plates'
    );
    const routineKg = OFFICIAL_ROUTINE_EXERCISES.filter(
      (re) => re.loadUnit === 'kg'
    );
    expect(routinePlates).toHaveLength(19);
    expect(routineKg).toHaveLength(2);
    expect(routineKg.map((re) => re.exerciseId)).toEqual([
      OFFICIAL_EXERCISE_IDS.roscaMarteloHalter,
      OFFICIAL_EXERCISE_IDS.abdominalBancoDeclinado,
    ]);
  });

  it('has unique IDs, unique slugs, fig_ animationAssetKey prefix, and >= 1 primaryMuscles per exercise', () => {
    const exerciseIds = OFFICIAL_EXERCISES.map((ex) => ex.id);
    const exerciseSlugs = OFFICIAL_EXERCISES.map((ex) => ex.slug);
    const routineExerciseIds = OFFICIAL_ROUTINE_EXERCISES.map((re) => re.id);

    expect(new Set(exerciseIds).size).toBe(OFFICIAL_EXERCISES.length);
    expect(new Set(exerciseSlugs).size).toBe(OFFICIAL_EXERCISES.length);
    expect(new Set(routineExerciseIds).size).toBe(
      OFFICIAL_ROUTINE_EXERCISES.length
    );

    for (const ex of OFFICIAL_EXERCISES) {
      expect(ex.animationAssetKey.startsWith('fig_')).toBe(true);
      expect(ex.primaryMuscles.length).toBeGreaterThanOrEqual(1);
      expect(ex.isOfficial).toBe(true);
    }
  });

  it('ensures every routine_exercise references an existing official exercise ID and template routine ID', () => {
    const exerciseIdSet = new Set(OFFICIAL_EXERCISES.map((ex) => ex.id));
    const routineIdSet = new Set(OFFICIAL_TEMPLATE_ROUTINES.map((r) => r.id));

    for (const re of OFFICIAL_ROUTINE_EXERCISES) {
      expect(exerciseIdSet.has(re.exerciseId)).toBe(true);
      expect(routineIdSet.has(re.routineId)).toBe(true);
    }
  });
});
