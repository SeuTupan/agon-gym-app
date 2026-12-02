import type { ImageSource } from 'expo-image';

export interface ExerciseMediaPair {
  start: ImageSource;
  end: ImageSource;
}

/**
 * Bundled 100% offline-first, Public Domain (The Unlicense — yuhonas/free-exercise-db)
 * real gym exercise start & peak-contraction photographs for all 21 official exercises.
 */
export const OFFICIAL_EXERCISE_MEDIA: Record<string, ExerciseMediaPair> = {
  'fig_elevacao-lateral-polia-caneleira': {
    start: require('../../../assets/exercises/elevacao-lateral-polia-caneleira_0.jpg'),
    end: require('../../../assets/exercises/elevacao-lateral-polia-caneleira_1.jpg'),
  },
  'fig_polia-baixa-em-pe': {
    start: require('../../../assets/exercises/polia-baixa-em-pe_0.jpg'),
    end: require('../../../assets/exercises/polia-baixa-em-pe_1.jpg'),
  },
  'fig_chest-fly-peck-deck': {
    start: require('../../../assets/exercises/chest-fly-peck-deck_0.jpg'),
    end: require('../../../assets/exercises/chest-fly-peck-deck_1.jpg'),
  },
  'fig_rosca-saco': {
    start: require('../../../assets/exercises/rosca-saco_0.jpg'),
    end: require('../../../assets/exercises/rosca-saco_1.jpg'),
  },
  'fig_rosca-martelo-com-halter': {
    start: require('../../../assets/exercises/rosca-martelo-com-halter_0.jpg'),
    end: require('../../../assets/exercises/rosca-martelo-com-halter_1.jpg'),
  },
  'fig_prensa-de-ombro-pegada-neutra': {
    start: require('../../../assets/exercises/prensa-de-ombro-pegada-neutra_0.jpg'),
    end: require('../../../assets/exercises/prensa-de-ombro-pegada-neutra_1.jpg'),
  },
  'fig_leg-press-horizontal': {
    start: require('../../../assets/exercises/leg-press-horizontal_0.jpg'),
    end: require('../../../assets/exercises/leg-press-horizontal_1.jpg'),
  },
  'fig_cadeira-extensora': {
    start: require('../../../assets/exercises/cadeira-extensora_0.jpg'),
    end: require('../../../assets/exercises/cadeira-extensora_1.jpg'),
  },
  'fig_cadeira-abdutora': {
    start: require('../../../assets/exercises/cadeira-abdutora_0.jpg'),
    end: require('../../../assets/exercises/cadeira-abdutora_1.jpg'),
  },
  'fig_abdominal-no-banco-declinado': {
    start: require('../../../assets/exercises/abdominal-no-banco-declinado_0.jpg'),
    end: require('../../../assets/exercises/abdominal-no-banco-declinado_1.jpg'),
  },
  'fig_peck-deck-invertido': {
    start: require('../../../assets/exercises/peck-deck-invertido_0.jpg'),
    end: require('../../../assets/exercises/peck-deck-invertido_1.jpg'),
  },
  'fig_puxada-alta-aberta-pegada-anatomica': {
    start: require('../../../assets/exercises/puxada-alta-aberta-pegada-anatomica_0.jpg'),
    end: require('../../../assets/exercises/puxada-alta-aberta-pegada-anatomica_1.jpg'),
  },
  'fig_remada-aberta-unilateral-maquina': {
    start: require('../../../assets/exercises/remada-aberta-unilateral-maquina_0.jpg'),
    end: require('../../../assets/exercises/remada-aberta-unilateral-maquina_1.jpg'),
  },
  'fig_puxada-alta-com-triangulo-pegada-anatomica': {
    start: require('../../../assets/exercises/puxada-alta-com-triangulo-pegada-anatomica_0.jpg'),
    end: require('../../../assets/exercises/puxada-alta-com-triangulo-pegada-anatomica_1.jpg'),
  },
  'fig_triceps-maquina-mergulho': {
    start: require('../../../assets/exercises/triceps-maquina-mergulho_0.jpg'),
    end: require('../../../assets/exercises/triceps-maquina-mergulho_1.jpg'),
  },
  'fig_extensao-de-triceps-na-polia-caneleira-unilateral': {
    start: require('../../../assets/exercises/extensao-de-triceps-na-polia-caneleira-unilateral_0.jpg'),
    end: require('../../../assets/exercises/extensao-de-triceps-na-polia-caneleira-unilateral_1.jpg'),
  },
  'fig_cadeira-flexora': {
    start: require('../../../assets/exercises/cadeira-flexora_0.jpg'),
    end: require('../../../assets/exercises/cadeira-flexora_1.jpg'),
  },
  'fig_maquina-de-gluteo-coice-guiado': {
    start: require('../../../assets/exercises/maquina-de-gluteo-coice-guiado_0.jpg'),
    end: require('../../../assets/exercises/maquina-de-gluteo-coice-guiado_1.jpg'),
  },
  'fig_panturrilha-na-maquina-em-pe': {
    start: require('../../../assets/exercises/panturrilha-na-maquina-em-pe_0.jpg'),
    end: require('../../../assets/exercises/panturrilha-na-maquina-em-pe_1.jpg'),
  },
  'fig_pallof-press-na-polia': {
    start: require('../../../assets/exercises/pallof-press-na-polia_0.jpg'),
    end: require('../../../assets/exercises/pallof-press-na-polia_1.jpg'),
  },
  'fig_extensao-de-punho-na-polia': {
    start: require('../../../assets/exercises/extensao-de-punho-na-polia_0.jpg'),
    end: require('../../../assets/exercises/extensao-de-punho-na-polia_1.jpg'),
  },
};

const FALLBACK_PAIR: ExerciseMediaPair =
  OFFICIAL_EXERCISE_MEDIA['fig_chest-fly-peck-deck'];

export function getExerciseMedia(animationAssetKey: string): ExerciseMediaPair {
  return OFFICIAL_EXERCISE_MEDIA[animationAssetKey] ?? FALLBACK_PAIR;
}
