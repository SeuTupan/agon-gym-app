import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  G,
  Line,
  Path,
  Rect,
  type CircleProps,
  type LineProps,
  type PathProps,
  type RectProps,
} from 'react-native-svg';

import { EASE_IN_OUT } from '@/theme/motion';
import { useTheme } from '@/theme/ThemeProvider';
import { radii } from '@/theme/tokens';

export interface ExerciseMotionFigureProps {
  animationAssetKey: string;
  size?: number;
  paused?: boolean;
}

export type OfficialAnimationAssetKey =
  | 'fig_elevacao-lateral-polia-caneleira'
  | 'fig_polia-baixa-em-pe'
  | 'fig_chest-fly-peck-deck'
  | 'fig_rosca-saco'
  | 'fig_rosca-martelo-com-halter'
  | 'fig_prensa-de-ombro-pegada-neutra'
  | 'fig_leg-press-horizontal'
  | 'fig_cadeira-extensora'
  | 'fig_cadeira-abdutora'
  | 'fig_abdominal-no-banco-declinado'
  | 'fig_peck-deck-invertido'
  | 'fig_puxada-alta-aberta-pegada-anatomica'
  | 'fig_remada-aberta-unilateral-maquina'
  | 'fig_puxada-alta-com-triangulo-pegada-anatomica'
  | 'fig_triceps-maquina-mergulho'
  | 'fig_extensao-de-triceps-na-polia-caneleira-unilateral'
  | 'fig_cadeira-flexora'
  | 'fig_maquina-de-gluteo-coice-guiado'
  | 'fig_panturrilha-na-maquina-em-pe'
  | 'fig_pallof-press-na-polia'
  | 'fig_extensao-de-punho-na-polia';

type BasePointSpec =
  | { kind: 'fixed'; x: number; y: number; dx?: number; dy?: number }
  | { kind: 'linear'; xA: number; yA: number; xB: number; yB: number; dx?: number; dy?: number }
  | { kind: 'polar'; px: number; py: number; len: number; degA: number; degB: number; dx?: number; dy?: number };

type PointSpec =
  | BasePointSpec
  | {
      kind: 'chainedPolar';
      parent: BasePointSpec;
      len: number;
      degA: number;
      degB: number;
      dx?: number;
      dy?: number;
    };

interface SegmentSpec {
  from: PointSpec;
  to: PointSpec;
  role: 'ink' | 'cobalt' | 'cable' | 'machine';
  width?: number;
  dashed?: boolean;
}

interface JointSpec {
  at: PointSpec;
  r: number;
  role: 'ink' | 'cobalt' | 'torch';
}

interface WeightPlateSpec {
  x: number;
  baseY: number;
  travelY: number;
  width: number;
  height: number;
}

interface RigDefinition {
  /** Machine frame / bench / pulleys / floor props (ink secondary opacity) */
  machinePaths: string[];
  /** Static anatomical ink contours (torso, head, planted limbs) */
  bodyPaths: string[];
  /** Static head circles */
  heads: Array<{ cx: number; cy: number; r: number }>;
  /** Sculpted target muscle paths highlighted in cobalt */
  musclePaths: string[];
  /** Secondary synergist accent paths in cobalt at 40% opacity */
  secondaryMusclePaths?: string[];
  /** Torch directional motion arrow paths */
  motionArrows: string[];
  /** Animated biomechanical limb, lever, bar, or sled segments */
  segments: SegmentSpec[];
  /** Animated cable lines (cobalt) */
  cables?: SegmentSpec[];
  /** Animated joint/cuff/handle circles */
  joints: JointSpec[];
  /** Optional moving weight stack block */
  weightPlate?: WeightPlateSpec;
}

const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

function evalBasePoint(pt: BasePointSpec, p: number): { x: number; y: number } {
  'worklet';
  const dx = pt.dx ?? 0;
  const dy = pt.dy ?? 0;
  if (pt.kind === 'fixed') {
    return { x: pt.x + dx, y: pt.y + dy };
  }
  if (pt.kind === 'linear') {
    return {
      x: pt.xA + (pt.xB - pt.xA) * p + dx,
      y: pt.yA + (pt.yB - pt.yA) * p + dy,
    };
  }
  const rad = ((pt.degA + (pt.degB - pt.degA) * p) * Math.PI) / 180;
  return {
    x: pt.px + Math.cos(rad) * pt.len + dx,
    y: pt.py + Math.sin(rad) * pt.len + dy,
  };
}

function evalPoint(pt: PointSpec, p: number): { x: number; y: number } {
  'worklet';
  if (pt.kind !== 'chainedPolar') {
    return evalBasePoint(pt, p);
  }
  const parentPos = evalBasePoint(pt.parent, p);
  const rad = ((pt.degA + (pt.degB - pt.degA) * p) * Math.PI) / 180;
  return {
    x: parentPos.x + Math.cos(rad) * pt.len + (pt.dx ?? 0),
    y: parentPos.y + Math.sin(rad) * pt.len + (pt.dy ?? 0),
  };
}

function KineticSegment({
  progress,
  spec,
  inkColor,
  cobaltColor,
}: {
  progress: SharedValue<number>;
  spec: SegmentSpec;
  inkColor: string;
  cobaltColor: string;
}) {
  const animatedProps = useAnimatedProps<LineProps>(() => {
    const p = progress.get();
    const start = evalPoint(spec.from, p);
    const end = evalPoint(spec.to, p);
    return {
      x1: start.x,
      y1: start.y,
      x2: end.x,
      y2: end.y,
    };
  });

  const stroke =
    spec.role === 'cobalt' || spec.role === 'cable' ? cobaltColor : inkColor;
  const strokeOpacity = spec.role === 'machine' ? 0.55 : 1;
  const strokeWidth = spec.width ?? (spec.role === 'cable' ? 1.8 : 4.4);

  return (
    <AnimatedLine
      animatedProps={animatedProps}
      stroke={stroke}
      strokeOpacity={strokeOpacity}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeDasharray={spec.dashed ? '3 2.5' : undefined}
    />
  );
}

function KineticJoint({
  progress,
  spec,
  inkColor,
  cobaltColor,
  torchColor,
  bgColor,
}: {
  progress: SharedValue<number>;
  spec: JointSpec;
  inkColor: string;
  cobaltColor: string;
  torchColor: string;
  bgColor: string;
}) {
  const animatedProps = useAnimatedProps<CircleProps>(() => {
    const p = progress.get();
    const pos = evalPoint(spec.at, p);
    return {
      cx: pos.x,
      cy: pos.y,
    };
  });

  const stroke =
    spec.role === 'cobalt' ? cobaltColor : spec.role === 'torch' ? torchColor : inkColor;
  const fill = spec.role === 'cobalt' ? cobaltColor : bgColor;

  return (
    <AnimatedCircle
      animatedProps={animatedProps}
      r={spec.r}
      fill={fill}
      stroke={stroke}
      strokeWidth={1.7}
    />
  );
}

function KineticWeightPlate({
  progress,
  spec,
  cobaltColor,
  inkColor,
}: {
  progress: SharedValue<number>;
  spec: WeightPlateSpec;
  cobaltColor: string;
  inkColor: string;
}) {
  const animatedProps = useAnimatedProps<RectProps>(() => {
    const p = progress.get();
    return {
      y: spec.baseY - spec.travelY * p,
    };
  });

  return (
    <AnimatedRect
      animatedProps={animatedProps}
      x={spec.x}
      width={spec.width}
      height={spec.height}
      rx={1.5}
      fill={cobaltColor}
      fillOpacity={0.28}
      stroke={inkColor}
      strokeWidth={1.2}
    />
  );
}

function KineticMuscleGlow({
  progress,
  d,
  cobaltColor,
}: {
  progress: SharedValue<number>;
  d: string;
  cobaltColor: string;
}) {
  const animatedProps = useAnimatedProps<PathProps>(() => {
    const p = progress.get();
    return {
      fillOpacity: 0.16 + p * 0.24,
    };
  });

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      d={d}
      fill={cobaltColor}
      stroke={cobaltColor}
      strokeWidth={1.5}
      strokeLinejoin="round"
    />
  );
}

// ============================================================================
// 21 OFFICIAL BIOMECHANICAL ENGRAVING RIGS + DEFAULT FALLBACK
// Coordinate canvas: viewBox="0 0 200 160" | Floor baseline: y = 140
// ============================================================================

const RIG_CATALOG: Record<OfficialAnimationAssetKey | 'default', RigDefinition> = {
  // 1. Elevação Lateral Polia (Caneleira)
  'fig_elevacao-lateral-polia-caneleira': (() => {
    const shoulder: BasePointSpec = { kind: 'fixed', x: 112, y: 54 };
    const wrist: BasePointSpec = {
      kind: 'polar',
      px: 112,
      py: 54,
      len: 42,
      degA: 102,
      degB: 174,
    };
    const pulley: BasePointSpec = { kind: 'fixed', x: 42, y: 120 };
    return {
      machinePaths: [
        'M 26 24 V 140 M 40 24 V 140 M 22 24 H 46',
        'M 28 112 H 38 M 28 118 H 38 M 28 124 H 38',
        'M 42 120 m -4 0 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0',
      ],
      heads: [{ cx: 124, cy: 36, r: 7.5 }],
      bodyPaths: [
        'M 114 46 L 134 46 L 132 88 L 116 88 Z',
        'M 118 88 L 115 138 M 130 88 L 134 138',
        'M 134 52 L 140 84',
      ],
      musclePaths: ['M 107 49 Q 112 43 118 50 Q 117 61 108 60 Z'],
      secondaryMusclePaths: ['M 115 44 L 122 40 L 125 46 Z'],
      motionArrows: ['M 82 88 A 40 40 0 0 1 64 56', 'M 61 61 L 64 54 L 69 59'],
      cables: [{ from: pulley, to: wrist, role: 'cable', width: 1.7 }],
      segments: [{ from: shoulder, to: wrist, role: 'ink', width: 4.5 }],
      joints: [
        { at: shoulder, r: 3.2, role: 'cobalt' },
        { at: wrist, r: 3.4, role: 'cobalt' },
      ],
      weightPlate: { x: 27, baseY: 100, travelY: 16, width: 12, height: 8 },
    };
  })(),

  // 2. Polia Baixa em Pé (Low-to-High Fly)
  'fig_polia-baixa-em-pe': (() => {
    const leftShoulder: BasePointSpec = { kind: 'fixed', x: 88, y: 54 };
    const rightShoulder: BasePointSpec = { kind: 'fixed', x: 112, y: 54 };
    const leftHand: BasePointSpec = { kind: 'linear', xA: 56, yA: 94, xB: 92, yB: 62 };
    const rightHand: BasePointSpec = { kind: 'linear', xA: 144, yA: 94, xB: 108, yB: 62 };
    const leftPulley: BasePointSpec = { kind: 'fixed', x: 28, y: 122 };
    const rightPulley: BasePointSpec = { kind: 'fixed', x: 172, y: 122 };
    return {
      machinePaths: [
        'M 22 26 V 140 M 178 26 V 140',
        'M 28 122 m -4 0 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0',
        'M 172 122 m -4 0 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0',
      ],
      heads: [{ cx: 100, cy: 36, r: 7.5 }],
      bodyPaths: [
        'M 88 48 L 112 48 L 108 90 L 92 90 Z',
        'M 93 90 L 86 138 M 107 90 L 116 138',
      ],
      musclePaths: [
        'M 89 51 Q 99 49 99 62 Q 90 64 89 51 Z',
        'M 111 51 Q 101 49 101 62 Q 110 64 111 51 Z',
      ],
      motionArrows: [
        'M 64 82 Q 74 66 88 57',
        'M 82 56 L 89 56 L 86 62',
        'M 136 82 Q 126 66 112 57',
        'M 118 56 L 111 56 L 114 62',
      ],
      cables: [
        { from: leftPulley, to: leftHand, role: 'cable', width: 1.6 },
        { from: rightPulley, to: rightHand, role: 'cable', width: 1.6 },
      ],
      segments: [
        { from: leftShoulder, to: leftHand, role: 'ink', width: 4.3 },
        { from: rightShoulder, to: rightHand, role: 'ink', width: 4.3 },
      ],
      joints: [
        { at: leftHand, r: 3.1, role: 'cobalt' },
        { at: rightHand, r: 3.1, role: 'cobalt' },
      ],
    };
  })(),

  // 3. Chest Fly (Peck Deck)
  'fig_chest-fly-peck-deck': (() => {
    const leftShoulder: BasePointSpec = { kind: 'fixed', x: 86, y: 58 };
    const rightShoulder: BasePointSpec = { kind: 'fixed', x: 114, y: 58 };
    const leftPad: BasePointSpec = {
      kind: 'polar',
      px: 84,
      py: 56,
      len: 32,
      degA: 158,
      degB: 62,
    };
    const rightPad: BasePointSpec = {
      kind: 'polar',
      px: 116,
      py: 56,
      len: 32,
      degA: 22,
      degB: 118,
    };
    return {
      machinePaths: [
        'M 92 44 H 108 V 96 H 92 Z',
        'M 84 100 H 116 V 108 H 84 Z M 100 108 V 140',
        'M 68 36 H 132 M 100 36 V 44',
      ],
      heads: [{ cx: 100, cy: 33, r: 7 }],
      bodyPaths: [
        'M 86 50 H 114 L 110 92 H 90 Z',
        'M 91 104 L 84 138 M 109 104 L 116 138',
      ],
      musclePaths: [
        'M 87 53 Q 99 51 99 66 Q 89 67 87 53 Z',
        'M 113 53 Q 101 51 101 66 Q 111 67 113 53 Z',
      ],
      motionArrows: [
        'M 58 80 Q 72 90 90 88',
        'M 85 85 L 91 88 L 85 92',
        'M 142 80 Q 128 90 110 88',
        'M 115 85 L 109 88 L 115 92',
      ],
      segments: [
        { from: { kind: 'fixed', x: 76, y: 36 }, to: leftPad, role: 'machine', width: 2.6 },
        { from: { kind: 'fixed', x: 124, y: 36 }, to: rightPad, role: 'machine', width: 2.6 },
        { from: leftShoulder, to: leftPad, role: 'ink', width: 4.3 },
        { from: rightShoulder, to: rightPad, role: 'ink', width: 4.3 },
      ],
      joints: [
        { at: leftPad, r: 3.4, role: 'cobalt' },
        { at: rightPad, r: 3.4, role: 'cobalt' },
      ],
    };
  })(),

  // 4. Rosca Saco (Behind-the-Back Cable Curl)
  'fig_rosca-saco': (() => {
    const shoulder: BasePointSpec = { kind: 'fixed', x: 104, y: 54 };
    const elbow: BasePointSpec = { kind: 'linear', xA: 96, yA: 82, xB: 102, yB: 82 };
    const hand: PointSpec = {
      kind: 'chainedPolar',
      parent: elbow,
      len: 30,
      degA: 98,
      degB: -38,
    };
    const pulley: BasePointSpec = { kind: 'fixed', x: 38, y: 126 };
    return {
      machinePaths: [
        'M 28 32 V 140 M 38 32 V 140 M 24 32 H 42',
        'M 38 126 m -4 0 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0',
      ],
      heads: [{ cx: 108, cy: 36, r: 7.5 }],
      bodyPaths: [
        'M 97 48 L 115 48 L 113 90 L 97 90 Z',
        'M 100 90 L 94 138 M 110 90 L 118 138',
      ],
      musclePaths: ['M 98 58 Q 106 67 100 79 Q 94 70 98 58 Z'],
      motionArrows: ['M 118 106 A 28 28 0 0 0 128 70', 'M 124 75 L 128 68 L 132 75'],
      cables: [{ from: pulley, to: hand, role: 'cable', width: 1.7 }],
      segments: [
        { from: shoulder, to: elbow, role: 'ink', width: 4.5 },
        { from: elbow, to: hand, role: 'ink', width: 4.2 },
      ],
      joints: [
        { at: elbow, r: 3, role: 'ink' },
        { at: hand, r: 3.3, role: 'cobalt' },
      ],
      weightPlate: { x: 27, baseY: 104, travelY: 15, width: 11, height: 8 },
    };
  })(),

  // 5. Rosca Martelo com Halter
  'fig_rosca-martelo-com-halter': (() => {
    const shoulder: BasePointSpec = { kind: 'fixed', x: 94, y: 52 };
    const elbow: BasePointSpec = { kind: 'fixed', x: 94, y: 83 };
    const hand: BasePointSpec = {
      kind: 'polar',
      px: 94,
      py: 83,
      len: 30,
      degA: 82,
      degB: -46,
    };
    const dbTop: BasePointSpec = { ...hand, dy: -7 };
    const dbBot: BasePointSpec = { ...hand, dy: 7 };
    return {
      machinePaths: ['M 44 140 H 156'],
      heads: [{ cx: 96, cy: 34, r: 7.5 }],
      bodyPaths: [
        'M 86 46 L 106 46 L 104 90 L 88 90 Z',
        'M 91 90 L 88 138 M 101 90 L 106 138',
      ],
      musclePaths: [
        'M 94 56 Q 103 68 95 79 Q 90 68 94 56 Z',
        'M 96 84 Q 108 79 112 72 Q 104 86 96 84 Z',
      ],
      motionArrows: ['M 122 104 A 30 30 0 0 0 124 64', 'M 119 69 L 124 62 L 128 69'],
      segments: [
        { from: shoulder, to: elbow, role: 'ink', width: 4.8 },
        { from: elbow, to: hand, role: 'ink', width: 4.3 },
        { from: dbTop, to: dbBot, role: 'cobalt', width: 5 },
      ],
      joints: [
        { at: elbow, r: 3, role: 'ink' },
        { at: dbTop, r: 2.7, role: 'cobalt' },
        { at: dbBot, r: 2.7, role: 'cobalt' },
      ],
    };
  })(),

  // 6. Prensa de Ombro (Pegada Neutra)
  'fig_prensa-de-ombro-pegada-neutra': (() => {
    const leftShoulder: BasePointSpec = { kind: 'fixed', x: 86, y: 66 };
    const rightShoulder: BasePointSpec = { kind: 'fixed', x: 114, y: 66 };
    const leftElbow: BasePointSpec = { kind: 'linear', xA: 68, yA: 78, xB: 78, yB: 46 };
    const rightElbow: BasePointSpec = { kind: 'linear', xA: 132, yA: 78, xB: 122, yB: 46 };
    const leftHand: BasePointSpec = { kind: 'linear', xA: 72, yA: 54, xB: 82, yB: 24 };
    const rightHand: BasePointSpec = { kind: 'linear', xA: 128, yA: 54, xB: 118, yB: 24 };
    return {
      machinePaths: [
        'M 93 52 H 107 V 104 H 93 Z',
        'M 82 106 H 118 V 113 H 82 Z M 100 113 V 140',
        'M 60 140 V 46 M 140 140 V 46',
      ],
      heads: [{ cx: 100, cy: 42, r: 7 }],
      bodyPaths: [
        'M 86 58 H 114 L 110 102 H 90 Z',
        'M 90 108 L 84 138 M 110 108 L 116 138',
      ],
      musclePaths: [
        'M 79 62 Q 86 55 92 63 Q 89 72 80 70 Z',
        'M 121 62 Q 114 55 108 63 Q 111 72 120 70 Z',
      ],
      secondaryMusclePaths: ['M 82 54 L 78 44', 'M 118 54 L 122 44'],
      motionArrows: [
        'M 56 54 V 26 M 52 32 L 56 24 L 60 32',
        'M 144 54 V 26 M 140 32 L 144 24 L 148 32',
      ],
      cables: [
        { from: { kind: 'fixed', x: 60, y: 54 }, to: leftHand, role: 'cobalt', width: 2.2 },
        { from: { kind: 'fixed', x: 140, y: 54 }, to: rightHand, role: 'cobalt', width: 2.2 },
      ],
      segments: [
        { from: leftShoulder, to: leftElbow, role: 'ink', width: 4.3 },
        { from: leftElbow, to: leftHand, role: 'ink', width: 4 },
        { from: rightShoulder, to: rightElbow, role: 'ink', width: 4.3 },
        { from: rightElbow, to: rightHand, role: 'ink', width: 4 },
      ],
      joints: [
        { at: leftHand, r: 3.2, role: 'cobalt' },
        { at: rightHand, r: 3.2, role: 'cobalt' },
      ],
    };
  })(),

  // 7. Leg Press Horizontal
  'fig_leg-press-horizontal': (() => {
    const hip: BasePointSpec = { kind: 'fixed', x: 64, y: 102 };
    const knee: BasePointSpec = { kind: 'linear', xA: 98, yA: 72, xB: 112, yB: 96 };
    const foot: BasePointSpec = { kind: 'linear', xA: 126, yA: 94, xB: 158, yB: 94 };
    const plateTop: BasePointSpec = { ...foot, dx: 4, dy: -16 };
    const plateBot: BasePointSpec = { ...foot, dx: 4, dy: 14 };
    return {
      machinePaths: [
        'M 34 126 H 174 M 42 126 V 140 M 166 126 V 140',
        'M 38 66 L 56 106 L 74 106',
        'M 168 64 V 126',
      ],
      heads: [{ cx: 36, cy: 56, r: 7 }],
      bodyPaths: [
        'M 42 64 L 66 96 L 56 104 L 36 72 Z',
        'M 48 74 L 64 96',
      ],
      musclePaths: ['M 68 92 Q 82 74 98 74 Q 90 96 68 102 Z'],
      secondaryMusclePaths: ['M 58 96 Q 66 94 68 105 Q 58 106 58 96 Z'],
      motionArrows: ['M 134 64 H 164 M 158 60 L 166 64 L 158 68'],
      segments: [
        { from: hip, to: knee, role: 'ink', width: 5.5 },
        { from: knee, to: foot, role: 'ink', width: 4.8 },
        { from: plateTop, to: plateBot, role: 'cobalt', width: 4.2 },
      ],
      joints: [
        { at: knee, r: 3.3, role: 'ink' },
        { at: foot, r: 3.1, role: 'cobalt' },
      ],
    };
  })(),

  // 8. Cadeira Extensora
  'fig_cadeira-extensora': (() => {
    const knee: BasePointSpec = { kind: 'fixed', x: 108, y: 94 };
    const ankle: BasePointSpec = {
      kind: 'polar',
      px: 108,
      py: 94,
      len: 36,
      degA: 94,
      degB: 6,
    };
    return {
      machinePaths: [
        'M 54 50 L 64 100 H 112 M 66 100 V 140 M 108 100 V 140',
        'M 34 40 V 140 M 34 40 H 50',
      ],
      heads: [{ cx: 62, cy: 40, r: 7.5 }],
      bodyPaths: [
        'M 60 50 L 74 52 L 74 96 L 62 96 Z',
        'M 68 94 H 108',
        'M 70 58 L 88 94',
      ],
      musclePaths: ['M 74 86 Q 92 84 106 90 Q 94 97 74 95 Z'],
      motionArrows: ['M 122 126 A 36 36 0 0 0 148 92', 'M 144 97 L 148 90 L 152 97'],
      cables: [{ from: knee, to: ankle, role: 'cobalt', width: 2.2 }],
      segments: [
        { from: { kind: 'fixed', x: 70, y: 94 }, to: knee, role: 'ink', width: 5.5 },
        { from: knee, to: ankle, role: 'ink', width: 4.8 },
      ],
      joints: [
        { at: knee, r: 3.3, role: 'ink' },
        { at: ankle, r: 4, role: 'cobalt' },
      ],
      weightPlate: { x: 26, baseY: 94, travelY: 16, width: 12, height: 8 },
    };
  })(),

  // 9. Cadeira Abdutora
  'fig_cadeira-abdutora': (() => {
    const leftHip: BasePointSpec = { kind: 'fixed', x: 92, y: 94 };
    const rightHip: BasePointSpec = { kind: 'fixed', x: 108, y: 94 };
    const leftKnee: BasePointSpec = {
      kind: 'polar',
      px: 92,
      py: 94,
      len: 34,
      degA: 96,
      degB: 152,
    };
    const rightKnee: BasePointSpec = {
      kind: 'polar',
      px: 108,
      py: 94,
      len: 34,
      degA: 84,
      degB: 28,
    };
    return {
      machinePaths: [
        'M 86 48 H 114 V 96 H 86 Z',
        'M 82 98 H 118 M 100 98 V 140',
        'M 72 94 H 128',
      ],
      heads: [{ cx: 100, cy: 36, r: 7.5 }],
      bodyPaths: [
        'M 88 50 H 112 L 108 94 H 92 Z',
        'M 88 58 L 78 88 M 112 58 L 122 88',
      ],
      musclePaths: [
        'M 84 86 Q 92 84 94 98 Q 84 98 84 86 Z',
        'M 116 86 Q 108 84 106 98 Q 116 98 116 86 Z',
      ],
      motionArrows: [
        'M 76 122 Q 62 116 54 104 M 52 110 L 53 103 L 59 107',
        'M 124 122 Q 138 116 146 104 M 148 110 L 147 103 L 141 107',
      ],
      segments: [
        { from: leftHip, to: leftKnee, role: 'ink', width: 5.2 },
        { from: rightHip, to: rightKnee, role: 'ink', width: 5.2 },
        { from: leftKnee, to: { ...leftKnee, dy: 16 }, role: 'ink', width: 4.2 },
        { from: rightKnee, to: { ...rightKnee, dy: 16 }, role: 'ink', width: 4.2 },
      ],
      joints: [
        { at: leftKnee, r: 3.8, role: 'cobalt' },
        { at: rightKnee, r: 3.8, role: 'cobalt' },
      ],
    };
  })(),

  // 10. Abdominal no Banco Declinado
  'fig_abdominal-no-banco-declinado': (() => {
    const hip: BasePointSpec = { kind: 'fixed', x: 96, y: 100 };
    const shoulder: BasePointSpec = {
      kind: 'polar',
      px: 96,
      py: 100,
      len: 42,
      degA: 24,
      degB: -42,
    };
    const head: BasePointSpec = {
      kind: 'polar',
      px: 96,
      py: 100,
      len: 54,
      degA: 22,
      degB: -45,
    };
    const plate: BasePointSpec = {
      kind: 'polar',
      px: 96,
      py: 100,
      len: 30,
      degA: 6,
      degB: -56,
    };
    return {
      machinePaths: [
        'M 34 74 H 74 L 152 126 M 54 74 V 140 M 136 116 V 140',
        'M 42 74 m -4 0 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0',
      ],
      heads: [],
      bodyPaths: ['M 96 100 L 72 74 L 42 74'],
      musclePaths: ['M 96 92 Q 112 96 122 106 Q 108 109 94 102 Z'],
      motionArrows: ['M 146 98 A 46 46 0 0 0 124 56', 'M 124 63 L 123 55 L 130 58'],
      segments: [
        { from: hip, to: shoulder, role: 'ink', width: 6.2 },
        { from: shoulder, to: plate, role: 'ink', width: 3.8 },
      ],
      joints: [
        { at: head, r: 7, role: 'ink' },
        { at: plate, r: 4.5, role: 'cobalt' },
      ],
    };
  })(),

  // 11. Peck Deck Invertido
  'fig_peck-deck-invertido': (() => {
    const leftShoulder: BasePointSpec = { kind: 'fixed', x: 86, y: 60 };
    const rightShoulder: BasePointSpec = { kind: 'fixed', x: 114, y: 60 };
    const leftHand: BasePointSpec = {
      kind: 'polar',
      px: 86,
      py: 60,
      len: 36,
      degA: 82,
      degB: 168,
    };
    const rightHand: BasePointSpec = {
      kind: 'polar',
      px: 114,
      py: 60,
      len: 36,
      degA: 98,
      degB: 12,
    };
    return {
      machinePaths: [
        'M 92 46 H 108 V 98 H 92 Z',
        'M 84 102 H 116 M 100 102 V 140',
        'M 64 38 H 136',
      ],
      heads: [{ cx: 100, cy: 36, r: 7 }],
      bodyPaths: [
        'M 86 50 H 114 L 110 94 H 90 Z',
        'M 90 104 L 84 138 M 110 104 L 116 138',
      ],
      musclePaths: [
        'M 80 54 Q 90 48 96 58 Q 88 66 80 62 Z',
        'M 120 54 Q 110 48 104 58 Q 112 66 120 62 Z',
        'M 92 54 L 108 54 L 104 72 L 96 72 Z',
      ],
      motionArrows: [
        'M 82 96 A 38 38 0 0 1 50 62 M 47 68 L 49 61 L 55 65',
        'M 118 96 A 38 38 0 0 0 150 62 M 153 68 L 151 61 L 145 65',
      ],
      cables: [
        { from: { kind: 'fixed', x: 74, y: 38 }, to: leftHand, role: 'cobalt', width: 2 },
        { from: { kind: 'fixed', x: 126, y: 38 }, to: rightHand, role: 'cobalt', width: 2 },
      ],
      segments: [
        { from: leftShoulder, to: leftHand, role: 'ink', width: 4.3 },
        { from: rightShoulder, to: rightHand, role: 'ink', width: 4.3 },
      ],
      joints: [
        { at: leftHand, r: 3.2, role: 'cobalt' },
        { at: rightHand, r: 3.2, role: 'cobalt' },
      ],
    };
  })(),

  // 12. Puxada Alta Aberta (Pegada Anatômica)
  'fig_puxada-alta-aberta-pegada-anatomica': (() => {
    const leftShoulder: BasePointSpec = { kind: 'fixed', x: 86, y: 66 };
    const rightShoulder: BasePointSpec = { kind: 'fixed', x: 114, y: 66 };
    const leftElbow: BasePointSpec = { kind: 'linear', xA: 68, yA: 48, xB: 72, yB: 84 };
    const rightElbow: BasePointSpec = { kind: 'linear', xA: 132, yA: 48, xB: 128, yB: 84 };
    const leftHand: BasePointSpec = { kind: 'linear', xA: 56, yA: 30, xB: 62, yB: 60 };
    const rightHand: BasePointSpec = { kind: 'linear', xA: 144, yA: 30, xB: 138, yB: 60 };
    const barCenter: BasePointSpec = { kind: 'linear', xA: 100, yA: 26, xB: 100, yB: 56 };
    const topPulley: BasePointSpec = { kind: 'fixed', x: 100, y: 12 };
    return {
      machinePaths: [
        'M 100 12 V 18 M 80 104 H 120 M 84 114 H 116 M 100 114 V 140',
        'M 100 12 m -4 0 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0',
      ],
      heads: [{ cx: 100, cy: 48, r: 7 }],
      bodyPaths: [
        'M 86 62 H 114 L 108 108 H 92 Z',
        'M 90 110 L 84 138 M 110 110 L 116 138',
      ],
      musclePaths: [
        'M 86 64 Q 82 80 92 94 L 97 72 Z',
        'M 114 64 Q 118 80 108 94 L 103 72 Z',
      ],
      motionArrows: [
        'M 48 34 V 58 M 44 52 L 48 60 L 52 52',
        'M 152 34 V 58 M 148 52 L 152 60 L 156 52',
      ],
      cables: [{ from: topPulley, to: barCenter, role: 'cable', width: 1.7 }],
      segments: [
        { from: leftHand, to: barCenter, role: 'cobalt', width: 3 },
        { from: barCenter, to: rightHand, role: 'cobalt', width: 3 },
        { from: leftShoulder, to: leftElbow, role: 'ink', width: 4.3 },
        { from: leftElbow, to: leftHand, role: 'ink', width: 4 },
        { from: rightShoulder, to: rightElbow, role: 'ink', width: 4.3 },
        { from: rightElbow, to: rightHand, role: 'ink', width: 4 },
      ],
      joints: [
        { at: leftHand, r: 2.8, role: 'cobalt' },
        { at: rightHand, r: 2.8, role: 'cobalt' },
      ],
    };
  })(),

  // 13. Remada Aberta Unilateral (Máquina)
  'fig_remada-aberta-unilateral-maquina': (() => {
    const shoulder: BasePointSpec = { kind: 'fixed', x: 82, y: 64 };
    const hand: BasePointSpec = { kind: 'linear', xA: 46, yA: 66, xB: 84, yB: 72 };
    const elbow: BasePointSpec = { kind: 'linear', xA: 64, yA: 66, xB: 108, yB: 60 };
    const pivotTop: BasePointSpec = { kind: 'fixed', x: 42, y: 32 };
    return {
      machinePaths: [
        'M 42 32 V 140 M 64 60 L 76 96 M 74 102 H 112 M 96 102 V 140',
        'M 42 32 m -4 0 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0',
      ],
      heads: [{ cx: 74, cy: 44, r: 7.5 }],
      bodyPaths: [
        'M 72 56 L 94 58 L 98 100 L 78 100 Z',
        'M 86 100 L 106 138 M 96 100 L 116 138',
      ],
      musclePaths: [
        'M 82 58 L 98 60 L 96 86 L 84 82 Z',
        'M 78 52 L 92 56 L 86 64 Z',
      ],
      motionArrows: ['M 54 48 H 96 M 90 44 L 98 48 L 90 52'],
      cables: [{ from: pivotTop, to: hand, role: 'cobalt', width: 2.4 }],
      segments: [
        { from: shoulder, to: elbow, role: 'ink', width: 4.5 },
        { from: elbow, to: hand, role: 'ink', width: 4.1 },
      ],
      joints: [
        { at: elbow, r: 3, role: 'ink' },
        { at: hand, r: 3.3, role: 'cobalt' },
      ],
    };
  })(),

  // 14. Puxada Alta com Triângulo (Pegada Anatômica)
  'fig_puxada-alta-com-triangulo-pegada-anatomica': (() => {
    const shoulder: BasePointSpec = { kind: 'fixed', x: 86, y: 60 };
    const elbow: BasePointSpec = { kind: 'linear', xA: 104, yA: 48, xB: 78, yB: 82 };
    const hand: BasePointSpec = { kind: 'linear', xA: 118, yA: 34, xB: 104, yB: 66 };
    const pulley: BasePointSpec = { kind: 'fixed', x: 120, y: 14 };
    return {
      machinePaths: [
        'M 120 14 V 140 M 104 98 H 126 M 66 106 H 104 M 84 106 V 140',
        'M 120 14 m -4 0 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0',
      ],
      heads: [{ cx: 80, cy: 40, r: 7.5 }],
      bodyPaths: [
        'M 76 52 L 94 56 L 98 104 L 78 104 Z',
        'M 90 104 L 116 104 L 118 138',
      ],
      musclePaths: ['M 79 62 Q 94 68 92 92 Q 78 88 79 62 Z'],
      motionArrows: ['M 134 36 V 66 M 130 60 L 134 68 L 138 60'],
      cables: [{ from: pulley, to: hand, role: 'cable', width: 1.7 }],
      segments: [
        { from: shoulder, to: elbow, role: 'ink', width: 4.5 },
        { from: elbow, to: hand, role: 'ink', width: 4.1 },
      ],
      joints: [
        { at: elbow, r: 3, role: 'ink' },
        { at: hand, r: 3.5, role: 'cobalt' },
      ],
      weightPlate: { x: 124, baseY: 96, travelY: 16, width: 12, height: 8 },
    };
  })(),

  // 15. Tríceps Máquina (Mergulho)
  'fig_triceps-maquina-mergulho': (() => {
    const shoulder: BasePointSpec = { kind: 'fixed', x: 86, y: 58 };
    const elbow: BasePointSpec = { kind: 'linear', xA: 72, yA: 56, xB: 86, yB: 82 };
    const hand: BasePointSpec = { kind: 'linear', xA: 98, yA: 72, xB: 98, yB: 102 };
    const leverPivot: BasePointSpec = { kind: 'fixed', x: 58, y: 74 };
    return {
      machinePaths: [
        'M 68 48 V 104 H 104 M 84 104 V 140 M 44 40 V 140',
        'M 58 74 m -3.5 0 a 3.5 3.5 0 1 0 7 0 a 3.5 3.5 0 1 0 -7 0',
      ],
      heads: [{ cx: 88, cy: 38, r: 7.5 }],
      bodyPaths: [
        'M 76 50 H 96 L 94 102 H 76 Z',
        'M 86 102 L 116 106 L 118 138',
      ],
      musclePaths: ['M 76 58 Q 70 72 80 82 Q 86 72 82 58 Z'],
      motionArrows: ['M 116 70 V 100 M 112 94 L 116 102 L 120 94'],
      cables: [{ from: leverPivot, to: hand, role: 'cobalt', width: 2.6 }],
      segments: [
        { from: shoulder, to: elbow, role: 'ink', width: 4.5 },
        { from: elbow, to: hand, role: 'ink', width: 4.1 },
      ],
      joints: [
        { at: elbow, r: 3, role: 'ink' },
        { at: hand, r: 3.4, role: 'cobalt' },
      ],
      weightPlate: { x: 34, baseY: 96, travelY: 16, width: 12, height: 8 },
    };
  })(),

  // 16. Extensão de Tríceps na Polia (Caneleira Unilateral)
  'fig_extensao-de-triceps-na-polia-caneleira-unilateral': (() => {
    const shoulder: BasePointSpec = { kind: 'fixed', x: 118, y: 54 };
    const elbow: BasePointSpec = { kind: 'fixed', x: 114, y: 84 };
    const wrist: BasePointSpec = {
      kind: 'polar',
      px: 114,
      py: 84,
      len: 30,
      degA: 196,
      degB: 108,
    };
    const highPulley: BasePointSpec = { kind: 'fixed', x: 42, y: 24 };
    return {
      machinePaths: [
        'M 28 20 V 140 M 42 20 V 140 M 24 20 H 46',
        'M 42 24 m -4 0 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0',
      ],
      heads: [{ cx: 118, cy: 36, r: 7.5 }],
      bodyPaths: [
        'M 110 46 H 130 L 128 90 H 112 Z',
        'M 115 90 L 110 138 M 125 90 L 132 138',
      ],
      musclePaths: ['M 120 56 Q 128 69 118 82 Q 112 70 120 56 Z'],
      motionArrows: ['M 74 78 A 34 34 0 0 0 92 118', 'M 86 116 L 94 119 L 92 111'],
      cables: [{ from: highPulley, to: wrist, role: 'cable', width: 1.7 }],
      segments: [
        { from: shoulder, to: elbow, role: 'ink', width: 4.5 },
        { from: elbow, to: wrist, role: 'ink', width: 4.2 },
      ],
      joints: [
        { at: elbow, r: 3, role: 'ink' },
        { at: wrist, r: 3.4, role: 'cobalt' },
      ],
      weightPlate: { x: 28, baseY: 96, travelY: 16, width: 12, height: 8 },
    };
  })(),

  // 17. Cadeira Flexora
  'fig_cadeira-flexora': (() => {
    const knee: BasePointSpec = { kind: 'fixed', x: 108, y: 94 };
    const ankle: BasePointSpec = {
      kind: 'polar',
      px: 108,
      py: 94,
      len: 36,
      degA: 12,
      degB: 108,
    };
    return {
      machinePaths: [
        'M 54 50 L 64 100 H 112 M 66 100 V 140 M 108 100 V 140',
        'M 78 86 H 104',
        'M 34 40 V 140 M 34 40 H 50',
      ],
      heads: [{ cx: 62, cy: 40, r: 7.5 }],
      bodyPaths: [
        'M 60 50 L 74 52 L 74 96 L 62 96 Z',
        'M 70 58 L 88 94',
      ],
      musclePaths: ['M 72 95 Q 92 103 106 96 Q 92 94 72 95 Z'],
      secondaryMusclePaths: ['M 102 106 Q 96 118 90 124'],
      motionArrows: ['M 150 96 A 38 38 0 0 1 114 134', 'M 121 131 L 113 134 L 118 127'],
      cables: [{ from: knee, to: ankle, role: 'cobalt', width: 2.2 }],
      segments: [
        { from: { kind: 'fixed', x: 70, y: 94 }, to: knee, role: 'ink', width: 5.5 },
        { from: knee, to: ankle, role: 'ink', width: 4.8 },
      ],
      joints: [
        { at: knee, r: 3.3, role: 'ink' },
        { at: ankle, r: 4, role: 'cobalt' },
      ],
      weightPlate: { x: 26, baseY: 94, travelY: 16, width: 12, height: 8 },
    };
  })(),

  // 18. Máquina de Glúteo / Coice Guiado
  'fig_maquina-de-gluteo-coice-guiado': (() => {
    const hip: BasePointSpec = { kind: 'fixed', x: 96, y: 82 };
    const knee: BasePointSpec = { kind: 'linear', xA: 92, yA: 110, xB: 122, yB: 98 };
    const foot: BasePointSpec = { kind: 'linear', xA: 90, yA: 128, xB: 150, yB: 96 };
    return {
      machinePaths: [
        'M 42 54 H 66 L 78 140 M 46 66 L 68 74 M 156 54 V 140',
        'M 42 54 V 140',
      ],
      heads: [{ cx: 56, cy: 46, r: 7 }],
      bodyPaths: [
        'M 64 56 L 98 78 L 92 88 L 58 66 Z',
        'M 64 62 L 54 58',
        'M 90 86 L 88 138',
      ],
      musclePaths: ['M 90 74 Q 106 72 106 86 Q 94 92 90 74 Z'],
      secondaryMusclePaths: ['M 102 86 Q 116 90 122 98'],
      motionArrows: ['M 108 128 Q 134 124 152 104', 'M 146 105 L 153 103 L 151 110'],
      cables: [{ from: { kind: 'fixed', x: 156, y: 96 }, to: foot, role: 'cobalt', width: 2.2 }],
      segments: [
        { from: hip, to: knee, role: 'ink', width: 5.2 },
        { from: knee, to: foot, role: 'ink', width: 4.5 },
      ],
      joints: [
        { at: knee, r: 3, role: 'ink' },
        { at: foot, r: 3.8, role: 'cobalt' },
      ],
    };
  })(),

  // 19. Panturrilha na Máquina em Pé
  'fig_panturrilha-na-maquina-em-pe': (() => {
    const ballOfFoot: BasePointSpec = { kind: 'fixed', x: 108, y: 128 };
    const heel: BasePointSpec = { kind: 'linear', xA: 88, yA: 136, xB: 90, yB: 120 };
    const ankle: BasePointSpec = { kind: 'linear', xA: 98, yA: 124, xB: 100, yB: 112 };
    const shoulderYokeL: BasePointSpec = { kind: 'linear', xA: 86, yA: 46, xB: 86, yB: 36 };
    const shoulderYokeR: BasePointSpec = { kind: 'linear', xA: 114, yA: 46, xB: 114, yB: 36 };
    const torsoTop: BasePointSpec = { kind: 'linear', xA: 100, yA: 48, xB: 100, yB: 38 };
    const headPt: BasePointSpec = { kind: 'linear', xA: 102, yA: 34, xB: 102, yB: 24 };
    const hipPt: BasePointSpec = { kind: 'linear', xA: 100, yA: 88, xB: 100, yB: 78 };
    return {
      machinePaths: [
        'M 70 22 V 140 M 88 128 H 116 V 140 H 88 Z',
      ],
      heads: [],
      bodyPaths: [],
      musclePaths: ['M 92 98 Q 86 108 94 118 Q 102 108 98 96 Z'],
      motionArrows: ['M 128 118 V 92 M 124 98 L 128 90 L 132 98'],
      cables: [
        { from: { kind: 'fixed', x: 70, y: 40 }, to: shoulderYokeL, role: 'cobalt', width: 2.2 },
        { from: shoulderYokeL, to: shoulderYokeR, role: 'cobalt', width: 4.5 },
      ],
      segments: [
        { from: torsoTop, to: hipPt, role: 'ink', width: 6.5 },
        { from: hipPt, to: ankle, role: 'ink', width: 5.2 },
        { from: heel, to: ballOfFoot, role: 'ink', width: 4.5 },
      ],
      joints: [
        { at: headPt, r: 7, role: 'ink' },
        { at: ankle, r: 3.1, role: 'cobalt' },
      ],
    };
  })(),

  // 20. Pallof Press na Polia
  'fig_pallof-press-na-polia': (() => {
    const leftShoulder: BasePointSpec = { kind: 'fixed', x: 96, y: 54 };
    const rightShoulder: BasePointSpec = { kind: 'fixed', x: 122, y: 54 };
    const handle: BasePointSpec = { kind: 'linear', xA: 108, yA: 68, xB: 136, yB: 78 };
    const leftElbow: BasePointSpec = { kind: 'linear', xA: 90, yA: 72, xB: 114, yB: 68 };
    const rightElbow: BasePointSpec = { kind: 'linear', xA: 128, yA: 72, xB: 130, yB: 72 };
    const midPulley: BasePointSpec = { kind: 'fixed', x: 34, y: 74 };
    return {
      machinePaths: [
        'M 24 22 V 140 M 34 22 V 140 M 20 22 H 38',
        'M 34 74 m -4 0 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0',
      ],
      heads: [{ cx: 109, cy: 36, r: 7.5 }],
      bodyPaths: [
        'M 95 48 H 123 L 119 92 H 99 Z',
        'M 101 92 L 94 138 M 117 92 L 125 138',
      ],
      musclePaths: [
        'M 101 66 H 117 V 86 H 101 Z',
        'M 96 68 L 101 68 L 101 88 L 98 86 Z',
      ],
      motionArrows: ['M 122 92 L 146 98 M 139 100 L 148 98 L 142 92'],
      cables: [{ from: midPulley, to: handle, role: 'cable', width: 1.8 }],
      segments: [
        { from: leftShoulder, to: leftElbow, role: 'ink', width: 4.1 },
        { from: leftElbow, to: handle, role: 'ink', width: 3.9 },
        { from: rightShoulder, to: rightElbow, role: 'ink', width: 4.1 },
        { from: rightElbow, to: handle, role: 'ink', width: 3.9 },
      ],
      joints: [{ at: handle, r: 3.5, role: 'cobalt' }],
      weightPlate: { x: 23, baseY: 102, travelY: 10, width: 11, height: 8 },
    };
  })(),

  // 21. Extensão de Punho na Polia
  'fig_extensao-de-punho-na-polia': (() => {
    const wrist: BasePointSpec = { kind: 'fixed', x: 112, y: 84 };
    const handTip: BasePointSpec = {
      kind: 'polar',
      px: 112,
      py: 84,
      len: 24,
      degA: 36,
      degB: -38,
    };
    const lowPulley: BasePointSpec = { kind: 'fixed', x: 164, y: 128 };
    return {
      machinePaths: [
        'M 42 92 H 110 V 100 H 42 Z M 56 100 V 140 M 98 100 V 140',
        'M 164 36 V 140 M 176 36 V 140 M 160 36 H 180',
        'M 164 128 m -4 0 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0',
      ],
      heads: [],
      bodyPaths: ['M 44 64 L 54 84 L 112 84'],
      musclePaths: ['M 60 76 Q 82 72 98 81 Q 82 86 60 83 Z'],
      motionArrows: ['M 140 94 A 28 28 0 0 0 138 62', 'M 134 68 L 138 60 L 143 66'],
      cables: [{ from: lowPulley, to: handTip, role: 'cable', width: 1.7 }],
      segments: [
        { from: { kind: 'fixed', x: 54, y: 84 }, to: wrist, role: 'ink', width: 5.5 },
        { from: wrist, to: handTip, role: 'ink', width: 4.5 },
      ],
      joints: [
        { at: wrist, r: 3.3, role: 'cobalt' },
        { at: handTip, r: 3.1, role: 'cobalt' },
      ],
      weightPlate: { x: 164, baseY: 102, travelY: 14, width: 12, height: 8 },
    };
  })(),

  // Default fallback (Classical Balanced Engraving Athlete)
  default: (() => {
    const lHand: BasePointSpec = { kind: 'linear', xA: 72, yA: 88, xB: 70, yB: 82 };
    const rHand: BasePointSpec = { kind: 'linear', xA: 128, yA: 88, xB: 130, yB: 82 };
    return {
      machinePaths: ['M 56 140 H 144'],
      heads: [{ cx: 100, cy: 36, r: 8 }],
      bodyPaths: [
        'M 84 48 H 116 L 110 92 H 90 Z',
        'M 92 92 L 84 138 M 108 92 L 116 138',
      ],
      musclePaths: ['M 86 52 H 114 L 110 74 H 90 Z'],
      motionArrows: ['M 60 74 V 58 M 57 62 L 60 56 L 63 62'],
      segments: [
        { from: { kind: 'fixed', x: 84, y: 52 }, to: lHand, role: 'ink', width: 4.3 },
        { from: { kind: 'fixed', x: 116, y: 52 }, to: rHand, role: 'ink', width: 4.3 },
      ],
      joints: [
        { at: lHand, r: 3, role: 'cobalt' },
        { at: rHand, r: 3, role: 'cobalt' },
      ],
    };
  })(),
};

function resolveRig(animationAssetKey: string): RigDefinition {
  if (Object.prototype.hasOwnProperty.call(RIG_CATALOG, animationAssetKey)) {
    return RIG_CATALOG[animationAssetKey as OfficialAnimationAssetKey];
  }
  return RIG_CATALOG.default;
}

export function ExerciseMotionFigure({
  animationAssetKey,
  size = 180,
  paused = false,
}: ExerciseMotionFigureProps) {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(progress);
      progress.set(0.55);
      return;
    }

    if (paused) {
      cancelAnimation(progress);
      return;
    }

    progress.set(
      withRepeat(
        withTiming(1, {
          duration: 1550,
          easing: EASE_IN_OUT,
        }),
        -1,
        true
      )
    );

    return () => {
      cancelAnimation(progress);
    };
  }, [paused, progress, reducedMotion]);

  const rig = resolveRig(animationAssetKey);
  const height = Math.round(size * 0.8);

  return (
    <View
      style={[
        styles.frame,
        {
          width: size,
          height,
          backgroundColor: theme.bg.surfaceSubtle,
          borderColor: theme.border.hairline,
        },
      ]}
    >
      <Svg width={size} height={height} viewBox="0 0 200 160">
        {/* Engraving plate border & subtle woodcut ground hatch */}
        <Rect
          x={6}
          y={6}
          width={188}
          height={148}
          rx={6}
          fill="none"
          stroke={theme.ink.primary}
          strokeOpacity={0.12}
          strokeWidth={0.9}
        />
        <Line
          x1={18}
          y1={140}
          x2={182}
          y2={140}
          stroke={theme.ink.primary}
          strokeOpacity={0.28}
          strokeWidth={1.1}
        />
        <Path
          d="M 24 144 L 30 140 M 44 144 L 50 140 M 64 144 L 70 140 M 84 144 L 90 140 M 104 144 L 110 140 M 124 144 L 130 140 M 144 144 L 150 140 M 164 144 L 170 140"
          stroke={theme.ink.primary}
          strokeOpacity={0.16}
          strokeWidth={1}
        />

        <G key={animationAssetKey}>
          {/* Static machine rig / benches / pulleys */}
          {rig.machinePaths.map((d, index) => (
            <Path
              key={`m-${index}`}
              d={d}
              fill="none"
              stroke={theme.ink.primary}
              strokeOpacity={0.44}
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {/* Moving weight stack plate (when applicable) */}
          {rig.weightPlate && (
            <KineticWeightPlate
              progress={progress}
              spec={rig.weightPlate}
              cobaltColor={theme.brand.cobalt}
              inkColor={theme.ink.primary}
            />
          )}

          {/* Static anatomical body contours */}
          {rig.bodyPaths.map((d, index) => (
            <Path
              key={`b-${index}`}
              d={d}
              fill="none"
              stroke={theme.ink.primary}
              strokeWidth={4.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {rig.heads.map((head, index) => (
            <Circle
              key={`h-${index}`}
              cx={head.cx}
              cy={head.cy}
              r={head.r}
              fill={theme.bg.surfaceSubtle}
              stroke={theme.ink.primary}
              strokeWidth={2.4}
            />
          ))}

          {/* Secondary synergist muscles at 40% opacity */}
          {rig.secondaryMusclePaths?.map((d, index) => (
            <Path
              key={`sm-${index}`}
              d={d}
              fill={theme.brand.cobalt}
              fillOpacity={0.18}
              stroke={theme.brand.cobalt}
              strokeOpacity={0.4}
              strokeWidth={1.2}
              strokeLinejoin="round"
            />
          ))}

          {/* Primary target muscle highlight with smooth contraction pulse */}
          {rig.musclePaths.map((d, index) => (
            <KineticMuscleGlow
              key={`pm-${index}`}
              progress={progress}
              d={d}
              cobaltColor={theme.brand.cobalt}
            />
          ))}

          {/* Active tension cables / cam levers */}
          {rig.cables?.map((cable, index) => (
            <KineticSegment
              key={`c-${index}`}
              progress={progress}
              spec={cable}
              inkColor={theme.ink.primary}
              cobaltColor={theme.brand.cobalt}
            />
          ))}

          {/* Moving limb / sled / bar segments */}
          {rig.segments.map((seg, index) => (
            <KineticSegment
              key={`s-${index}`}
              progress={progress}
              spec={seg}
              inkColor={theme.ink.primary}
              cobaltColor={theme.brand.cobalt}
            />
          ))}

          {/* Moving joint / cuff / handle anchors */}
          {rig.joints.map((joint, index) => (
            <KineticJoint
              key={`j-${index}`}
              progress={progress}
              spec={joint}
              inkColor={theme.ink.primary}
              cobaltColor={theme.brand.cobalt}
              torchColor={theme.accent.torch}
              bgColor={theme.bg.surfaceSubtle}
            />
          ))}

          {/* Torch directional motion vectors */}
          {rig.motionArrows.map((d, index) => (
            <Path
              key={`a-${index}`}
              d={d}
              fill="none"
              stroke={theme.accent.torch}
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: radii.lg,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
