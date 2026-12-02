import { Easing } from 'react-native-reanimated';

export const SPRING_SNAPPY = {
  damping: 20,
  stiffness: 320,
  mass: 0.8,
} as const;

export const SPRING_SHEET = {
  damping: 24,
  stiffness: 220,
  mass: 0.9,
} as const;

export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
export const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

export const DURATION = {
  press: 120,
  micro: 160,
  themeCrossfade: 220,
} as const;

export const PRESS_SCALE = 0.97;
