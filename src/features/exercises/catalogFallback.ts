import type { Exercise, MuscleSlug } from '@/domain/types';

export const SWAP_CATALOG_EXERCISES: Exercise[] = [
  // DELTOIDS
  {
    id: '44444444-4444-4444-8444-000000000001',
    slug: 'swap-elevacao-lateral-halteres',
    namePt: 'Elevação Lateral com Halteres',
    nameEn: 'Dumbbell Lateral Raise',
    primaryMuscles: ['deltoids'],
    secondaryMuscles: ['trapezius'],
    equipment: 'Halteres',
    defaultLoadUnit: 'kg',
    plateWeightEstimateKg: null,
    animationAssetKey: 'fig_elevacao-lateral-polia-caneleira',
    instructionsPt:
      'Em pé com tronco firme, eleve os halteres no plano escapular (~30° à frente) até a linha dos ombros sem impulso.',
    cuesPt: ['Cotovelos levemente flexionados', 'Sem balanço de tronco', 'Descida em 2–3s'],
    isOfficial: false,
  },
  {
    id: '44444444-4444-4444-8444-000000000002',
    slug: 'swap-desenvolvimento-halteres-neutro',
    namePt: 'Desenvolvimento com Halteres (Pegada Neutra)',
    nameEn: 'Neutral-Grip Dumbbell Shoulder Press',
    primaryMuscles: ['deltoids'],
    secondaryMuscles: ['triceps'],
    equipment: 'Halteres + Banco',
    defaultLoadUnit: 'kg',
    plateWeightEstimateKg: null,
    animationAssetKey: 'fig_prensa-de-ombro-pegada-neutra',
    instructionsPt:
      'Sentado com costas apoiadas, empurre os halteres acima da cabeça mantendo as palmas voltadas uma para a outra.',
    cuesPt: ['Lombar apoiada no banco', 'Cotovelos à frente do tronco', 'Controle até as orelhas'],
    isOfficial: false,
  },
  {
    id: '44444444-4444-4444-8444-000000000003',
    slug: 'swap-crucifixo-invertido-polia',
    namePt: 'Crucifixo Invertido na Polia',
    nameEn: 'Cable Reverse Fly',
    primaryMuscles: ['deltoids', 'upper-back'],
    secondaryMuscles: ['trapezius'],
    equipment: 'Polia Dupla',
    defaultLoadUnit: 'plates',
    plateWeightEstimateKg: 5,
    animationAssetKey: 'fig_peck-deck-invertido',
    instructionsPt:
      'Segure os cabos cruzados na altura dos ombros e abra os braços para trás liderando com os cotovelos sem encolher.',
    cuesPt: ['Ombros deprimidos', 'Amplitude escapular limpa', 'Retorno lento'],
    isOfficial: false,
  },

  // CHEST
  {
    id: '44444444-4444-4444-8444-000000000004',
    slug: 'swap-supino-inclinado-maquina',
    namePt: 'Supino Inclinado na Máquina',
    nameEn: 'Incline Machine Chest Press',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['deltoids', 'triceps'],
    equipment: 'Máquina Articulada',
    defaultLoadUnit: 'kg',
    plateWeightEstimateKg: null,
    animationAssetKey: 'fig_polia-baixa-em-pe',
    instructionsPt:
      'Ajuste o banco para alinhar as manoplas ao peitoral superior, mantenha as escápulas retraídas e empurre com controle.',
    cuesPt: ['Escápulas encaixadas', 'Cotovelos a ~45°', 'Sem desencostar o quadril'],
    isOfficial: false,
  },
  {
    id: '44444444-4444-4444-8444-000000000005',
    slug: 'swap-crucifixo-inclinado-halteres',
    namePt: 'Crucifixo Inclinado com Halteres',
    nameEn: 'Incline Dumbbell Fly',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['deltoids'],
    equipment: 'Halteres + Banco 30°',
    defaultLoadUnit: 'kg',
    plateWeightEstimateKg: null,
    animationAssetKey: 'fig_chest-fly-peck-deck',
    instructionsPt:
      'No banco a 30°, abra os braços em arco amplo até alongar o peitoral superior e feche convergindo acima do peito.',
    cuesPt: ['Arco constante nos braços', 'Alongamento controlado', 'Peito alto'],
    isOfficial: false,
  },
  {
    id: '44444444-4444-4444-8444-000000000006',
    slug: 'swap-supino-reto-halteres',
    namePt: 'Supino Reto com Halteres',
    nameEn: 'Flat Dumbbell Bench Press',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['deltoids', 'triceps'],
    equipment: 'Halteres + Banco Reto',
    defaultLoadUnit: 'kg',
    plateWeightEstimateKg: null,
    animationAssetKey: 'fig_chest-fly-peck-deck',
    instructionsPt:
      'Pés firmes no chão, desça os halteres lateralmente ao peitoral com controle e empurre mantendo tensão contínua.',
    cuesPt: ['Pés cravados no piso', 'Descida até a linha do peito', 'Punhos neutros e firmes'],
    isOfficial: false,
  },

  // BICEPS & FOREARM
  {
    id: '44444444-4444-4444-8444-000000000007',
    slug: 'swap-rosca-inclinada-halteres',
    namePt: 'Rosca Inclinada com Halteres',
    nameEn: 'Incline Dumbbell Curl',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearm'],
    equipment: 'Halteres + Banco 45°',
    defaultLoadUnit: 'kg',
    plateWeightEstimateKg: null,
    animationAssetKey: 'fig_rosca-saco',
    instructionsPt:
      'Costas apoiadas no banco a 45° com os braços estendidos atrás da linha do tronco, flexione os cotovelos sem avançá-los.',
    cuesPt: ['Ombros fixos no banco', 'Alongamento máximo embaixo', 'Supinação completa'],
    isOfficial: false,
  },
  {
    id: '44444444-4444-4444-8444-000000000008',
    slug: 'swap-rosca-scott-maquina',
    namePt: 'Rosca Scott na Máquina',
    nameEn: 'Machine Preacher Curl',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearm'],
    equipment: 'Máquina Scott',
    defaultLoadUnit: 'plates',
    plateWeightEstimateKg: 5,
    animationAssetKey: 'fig_rosca-saco',
    instructionsPt:
      'Tríceps firmes sobre o apoio inclinado, flexione até a contração máxima e desça controlando sem hiperextender no fundo.',
    cuesPt: ['Axilas encaixadas no apoio', 'Sem tirar o ombro', 'Excêntrica em 2–3s'],
    isOfficial: false,
  },
  {
    id: '44444444-4444-4444-8444-000000000009',
    slug: 'swap-rosca-martelo-polia-corda',
    namePt: 'Rosca Martelo na Polia (Corda)',
    nameEn: 'Cable Rope Hammer Curl',
    primaryMuscles: ['biceps', 'forearm'],
    secondaryMuscles: [],
    equipment: 'Polia Baixa + Corda',
    defaultLoadUnit: 'plates',
    plateWeightEstimateKg: 5,
    animationAssetKey: 'fig_rosca-martelo-com-halter',
    instructionsPt:
      'Com a corda na polia baixa em pegada neutra, flexione os cotovelos mantendo os braços colados às costelas.',
    cuesPt: ['Cotovelos imóveis', 'Polegares apontados para cima', 'Tensão contínua no cabo'],
    isOfficial: false,
  },
  {
    id: '44444444-4444-4444-8444-000000000010',
    slug: 'swap-extensao-punho-halter',
    namePt: 'Extensão de Punho com Halter',
    nameEn: 'Dumbbell Wrist Extension',
    primaryMuscles: ['forearm'],
    secondaryMuscles: [],
    equipment: 'Halteres + Banco',
    defaultLoadUnit: 'kg',
    plateWeightEstimateKg: null,
    animationAssetKey: 'fig_extensao-de-punho-na-polia',
    instructionsPt:
      'Antebraço apoiado no banco com a palma para baixo, estenda o punho de forma controlada sem levantar o cotovelo.',
    cuesPt: ['Antebraço imóvel', 'Amplitude limpa', 'Zero tranco no tendão'],
    isOfficial: false,
  },

  // QUADRICEPS & GLUTEAL
  {
    id: '44444444-4444-4444-8444-000000000011',
    slug: 'swap-hack-machine',
    namePt: 'Agachamento no Hack Machine',
    nameEn: 'Hack Squat Machine',
    primaryMuscles: ['quadriceps'],
    secondaryMuscles: ['gluteal'],
    equipment: 'Máquina Hack',
    defaultLoadUnit: 'kg',
    plateWeightEstimateKg: null,
    animationAssetKey: 'fig_leg-press-horizontal',
    instructionsPt:
      'Costas e lombar totalmente apoiadas, pés na largura dos ombros; desça controlando a flexão de joelho e empurre firme.',
    cuesPt: ['Lombar colada no encosto', 'Joelhos alinhados às pontas', 'Sem travar joelhos'],
    isOfficial: false,
  },
  {
    id: '44444444-4444-4444-8444-000000000012',
    slug: 'swap-agachamento-bulgaro-halteres',
    namePt: 'Agachamento Búlgaro com Halteres',
    nameEn: 'Dumbbell Bulgarian Split Squat',
    primaryMuscles: ['quadriceps', 'gluteal'],
    secondaryMuscles: ['hamstring'],
    equipment: 'Halteres + Banco',
    defaultLoadUnit: 'kg',
    plateWeightEstimateKg: null,
    animationAssetKey: 'fig_cadeira-extensora',
    instructionsPt:
      'Pé traseiro apoiado no banco, desça verticalmente mantendo o joelho da frente alinhado e suba empurrando o chão.',
    cuesPt: ['Tronco estável', 'Joelho alinhado ao 2º dedo', 'Controle na descida'],
    isOfficial: false,
  },
  {
    id: '44444444-4444-4444-8444-000000000013',
    slug: 'swap-abducao-quadril-polia',
    namePt: 'Abdução de Quadril na Polia',
    nameEn: 'Cable Standing Hip Abduction',
    primaryMuscles: ['gluteal'],
    secondaryMuscles: [],
    equipment: 'Polia Baixa + Caneleira',
    defaultLoadUnit: 'plates',
    plateWeightEstimateKg: 5,
    animationAssetKey: 'fig_cadeira-abdutora',
    instructionsPt:
      'Apoiado na coluna da polia com caneleira no tornozelo, abduza a perna lateralmente sem inclinar a pelve.',
    cuesPt: ['Pelve nivelada', 'Pausa curta no topo', 'Retorno sem quicar'],
    isOfficial: false,
  },
  {
    id: '44444444-4444-4444-8444-000000000014',
    slug: 'swap-coice-polia-baixa',
    namePt: 'Coice na Polia Baixa (Caneleira)',
    nameEn: 'Cable Glute Kickback',
    primaryMuscles: ['gluteal'],
    secondaryMuscles: ['hamstring'],
    equipment: 'Polia Baixa + Caneleira',
    defaultLoadUnit: 'plates',
    plateWeightEstimateKg: 5,
    animationAssetKey: 'fig_maquina-de-gluteo-coice-guiado',
    instructionsPt:
      'Tronco levemente inclinado à frente, estenda o quadril para trás contraindo o glúteo máximo sem arquear a lombar.',
    cuesPt: ['Lombar neutra', 'Pelve apontada para baixo', 'Foco no glúteo máximo'],
    isOfficial: false,
  },

  // ABS & OBLIQUES
  {
    id: '44444444-4444-4444-8444-000000000015',
    slug: 'swap-abdominal-crunch-polia',
    namePt: 'Abdominal Crunch na Polia Alta',
    nameEn: 'Cable Rope Crunch',
    primaryMuscles: ['abs'],
    secondaryMuscles: ['obliques'],
    equipment: 'Polia Alta + Corda',
    defaultLoadUnit: 'plates',
    plateWeightEstimateKg: 5,
    animationAssetKey: 'fig_abdominal-no-banco-declinado',
    instructionsPt:
      'Ajoelhado à frente da polia com a corda junto à testa, enrole a coluna torácica em direção ao quadril mantendo a pelve fixa.',
    cuesPt: ['Quadril imóvel', 'Flexão real da coluna', 'Retorno controlado'],
    isOfficial: false,
  },
  {
    id: '44444444-4444-4444-8444-000000000016',
    slug: 'swap-prancha-anti-rotacao-polia',
    namePt: 'Sustentação Anti-Rotação na Polia',
    nameEn: 'Split-Stance Cable Anti-Rotation Hold',
    primaryMuscles: ['obliques', 'abs'],
    secondaryMuscles: [],
    equipment: 'Polia Média',
    defaultLoadUnit: 'plates',
    plateWeightEstimateKg: 5,
    animationAssetKey: 'fig_pallof-press-na-polia',
    instructionsPt:
      'Em base afastada lateralmente à polia, empurre a alça à frente do esterno e sustente a linha média contra a tração lateral.',
    cuesPt: ['Costelas travadas', 'Respiração firme', 'Simetria nos dois lados'],
    isOfficial: false,
  },

  // UPPER-BACK & TRAPEZIUS
  {
    id: '44444444-4444-4444-8444-000000000017',
    slug: 'swap-puxada-supinada-polia',
    namePt: 'Puxada Supinada na Polia Alta',
    nameEn: 'Underhand Close-Grip Lat Pulldown',
    primaryMuscles: ['upper-back'],
    secondaryMuscles: ['biceps'],
    equipment: 'Polia Alta + Barra Reta',
    defaultLoadUnit: 'plates',
    plateWeightEstimateKg: 7,
    animationAssetKey: 'fig_puxada-alta-aberta-pegada-anatomica',
    instructionsPt:
      'Pegada supinada na largura dos ombros, puxe os cotovelos à frente do tronco levando a barra ao peitoral superior.',
    cuesPt: ['Peito aberto para a barra', 'Deprimir escápulas', 'Alongar em cima'],
    isOfficial: false,
  },
  {
    id: '44444444-4444-4444-8444-000000000018',
    slug: 'swap-remada-baixa-triangulo',
    namePt: 'Remada Baixa na Polia (Triângulo)',
    nameEn: 'Seated Cable Row (V-Handle)',
    primaryMuscles: ['upper-back', 'trapezius'],
    secondaryMuscles: ['biceps', 'deltoids'],
    equipment: 'Polia Baixa + Triângulo',
    defaultLoadUnit: 'plates',
    plateWeightEstimateKg: 7,
    animationAssetKey: 'fig_puxada-alta-com-triangulo-pegada-anatomica',
    instructionsPt:
      'Coluna ereta e joelhos semiflexionados, puxe o triângulo até o abdômen retraindo as escápulas sem balançar o tronco.',
    cuesPt: ['Tronco vertical estável', 'Cotovelos rentes ao corpo', 'Retração escapular'],
    isOfficial: false,
  },
  {
    id: '44444444-4444-4444-8444-000000000019',
    slug: 'swap-remada-serrote-halter',
    namePt: 'Remada Unilateral com Halter (Serrote)',
    nameEn: 'Single-Arm Dumbbell Row',
    primaryMuscles: ['upper-back', 'trapezius'],
    secondaryMuscles: ['biceps', 'deltoids'],
    equipment: 'Halter + Banco',
    defaultLoadUnit: 'kg',
    plateWeightEstimateKg: null,
    animationAssetKey: 'fig_remada-aberta-unilateral-maquina',
    instructionsPt:
      'Apoie mão e joelho no banco, puxe o halter em direção ao quadril mantendo o tronco paralelo e estável.',
    cuesPt: ['Coluna neutra', 'Puxar para o quadril', 'Sem girar o tronco'],
    isOfficial: false,
  },
  {
    id: '44444444-4444-4444-8444-000000000020',
    slug: 'swap-encolhimento-kelso-banco-inclinado',
    namePt: 'Encolhimento Kelso no Banco Inclinado',
    nameEn: 'Incline Bench Kelso Shrug',
    primaryMuscles: ['trapezius'],
    secondaryMuscles: ['upper-back'],
    equipment: 'Halteres + Banco 45°',
    defaultLoadUnit: 'kg',
    plateWeightEstimateKg: null,
    animationAssetKey: 'fig_remada-aberta-unilateral-maquina',
    instructionsPt:
      'Peito apoiado no banco inclinado com braços estendidos, junte as escápulas para trás e para cima sem dobrar os cotovelos.',
    cuesPt: ['Cotovelos estendidos', 'Pausa de 1s na retração', 'Zero impulso'],
    isOfficial: false,
  },

  // TRICEPS
  {
    id: '44444444-4444-4444-8444-000000000021',
    slug: 'swap-triceps-corda-polia-alta',
    namePt: 'Tríceps Corda na Polia Alta',
    nameEn: 'Cable Rope Triceps Pushdown',
    primaryMuscles: ['triceps'],
    secondaryMuscles: [],
    equipment: 'Polia Alta + Corda',
    defaultLoadUnit: 'plates',
    plateWeightEstimateKg: 5,
    animationAssetKey: 'fig_extensao-de-triceps-na-polia-caneleira-unilateral',
    instructionsPt:
      'Cotovelos fixos ao lado das costelas, estenda os antebraços abrindo suavemente a corda no final da extensão.',
    cuesPt: ['Cotovelos cravados', 'Extensão total embaixo', 'Ombros relaxados'],
    isOfficial: false,
  },
  {
    id: '44444444-4444-4444-8444-000000000022',
    slug: 'swap-triceps-testa-halteres',
    namePt: 'Tríceps Testa com Halteres',
    nameEn: 'Dumbbell Skull Crusher',
    primaryMuscles: ['triceps'],
    secondaryMuscles: [],
    equipment: 'Halteres + Banco Reto',
    defaultLoadUnit: 'kg',
    plateWeightEstimateKg: null,
    animationAssetKey: 'fig_triceps-maquina-mergulho',
    instructionsPt:
      'Deitado no banco com pegada neutra, flexione os cotovelos levando os halteres ao lado das têmporas e estenda firme.',
    cuesPt: ['Braços inclinados ~15° atrás', 'Cotovelos apontados para cima', 'Controle na descida'],
    isOfficial: false,
  },

  // HAMSTRING & CALVES
  {
    id: '44444444-4444-4444-8444-000000000023',
    slug: 'swap-mesa-flexora',
    namePt: 'Mesa Flexora',
    nameEn: 'Lying Leg Curl Machine',
    primaryMuscles: ['hamstring'],
    secondaryMuscles: ['calves'],
    equipment: 'Máquina Mesa Flexora',
    defaultLoadUnit: 'plates',
    plateWeightEstimateKg: 7,
    animationAssetKey: 'fig_cadeira-flexora',
    instructionsPt:
      'Decúbito ventral com o quadril pressionado contra o banco, flexione os joelhos trazendo o rolo em direção aos glúteos.',
    cuesPt: ['Quadril colado no estofado', 'Sem tirar o joelho do eixo', 'Excêntrica em 3s'],
    isOfficial: false,
  },
  {
    id: '44444444-4444-4444-8444-000000000024',
    slug: 'swap-panturrilha-leg-press',
    namePt: 'Panturrilha no Leg Press',
    nameEn: 'Leg Press Calf Raise',
    primaryMuscles: ['calves'],
    secondaryMuscles: [],
    equipment: 'Máquina Leg Press',
    defaultLoadUnit: 'plates',
    plateWeightEstimateKg: 10,
    animationAssetKey: 'fig_panturrilha-na-maquina-em-pe',
    instructionsPt:
      'Apoie apenas a ponta dos pés na borda inferior da plataforma, alongue por 2 segundos e estenda o tornozelo por completo.',
    cuesPt: ['Joelhos quase estendidos (sem travar)', 'Pausa de 2s alongando', 'Amplitude total'],
    isOfficial: false,
  },
];

function scoreCandidate(
  candidate: Exercise,
  currentPrimary: readonly MuscleSlug[],
  primarySet: ReadonlySet<MuscleSlug>
): number {
  const overlapCount = candidate.primaryMuscles.reduce(
    (count, muscle) => (primarySet.has(muscle) ? count + 1 : count),
    0
  );
  const exactMatch =
    candidate.primaryMuscles.length === currentPrimary.length &&
    candidate.primaryMuscles.every((muscle) => primarySet.has(muscle));
  const sameLeadPrimary =
    currentPrimary.length > 0 && candidate.primaryMuscles[0] === currentPrimary[0];

  return (exactMatch ? 1000 : 0) + (sameLeadPrimary ? 100 : 0) + overlapCount * 10;
}

export function getSwapCandidatesForExercise(
  current: Exercise,
  localExercises: Exercise[]
): Exercise[] {
  const primarySet = new Set<MuscleSlug>(current.primaryMuscles);
  if (primarySet.size === 0) return [];

  const seenSlugs = new Set<string>();
  const combined = [...localExercises, ...SWAP_CATALOG_EXERCISES];
  const candidates: Exercise[] = [];

  for (const candidate of combined) {
    if (candidate.id === current.id || candidate.slug === current.slug) {
      continue;
    }
    if (seenSlugs.has(candidate.slug)) {
      continue;
    }
    const sharesPrimary = candidate.primaryMuscles.some((muscle) => primarySet.has(muscle));
    if (!sharesPrimary) {
      continue;
    }
    seenSlugs.add(candidate.slug);
    candidates.push(candidate);
  }

  return candidates.sort((a, b) => {
    const scoreDiff =
      scoreCandidate(b, current.primaryMuscles, primarySet) -
      scoreCandidate(a, current.primaryMuscles, primarySet);
    if (scoreDiff !== 0) return scoreDiff;
    return a.namePt.localeCompare(b.namePt, 'pt-BR');
  });
}
