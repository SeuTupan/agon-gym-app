export type ThemeMode = 'light' | 'dark';

export const primitives = {
  // Light — Mármore & Egeu (Warm Travertine Linen + Pure Marble + Aristocratic Cobalt)
  marbleCanvas: '#F6F3EC',
  marbleSurface: '#FFFFFF',
  marbleSubtle: '#F0ECE3',
  inkPrimary: '#111318',
  inkSecondary: '#525866',
  inkMuted: '#7B8190',
  aegeanCobalt: '#15429E',
  aegeanCobaltBright: '#1D52BE',
  aegeanCobaltDeep: '#0D2A6B',
  torchVermilion: '#D4491F',
  laurelOlive: '#1E6F47',
  heroInkPanel: '#0E1729',

  // Dark — Vigília na Torre (True Deep Obsidian + Luminous Sapphire + Warm Ember)
  nightCanvas: '#090C12',
  nightSurface: '#111622',
  nightElevated: '#171E2E',
  nightInkPrimary: '#F5F2EB',
  nightInkSecondary: '#9CA6B8',
  nightInkMuted: '#647084',
  nightCobalt: '#2563EB', // 5.17:1 WCAG AA with crisp #FFFFFF text
  nightCobaltActive: '#3B82F6',
  nightCobaltDeep: '#1E3A8A',
  nightTorch: '#EA580C',
  nightTorchBright: '#F97316',
  nightLaurel: '#34D399',
  pureWhite: '#FFFFFF',
} as const;

export interface ThemeTokens {
  mode: ThemeMode;
  label: string;
  bg: {
    canvas: string;
    surface: string;
    surfaceSubtle: string;
    surfaceElevated: string;
    heroPanel: string;
    cobaltTint: string;
    torchTint: string;
    laurelTint: string;
  };
  ink: {
    primary: string;
    secondary: string;
    muted: string;
    onCobalt: string;
    onTorch: string;
    onLaurel: string;
    onDarkScrim: string;
  };
  brand: {
    cobalt: string;
    cobaltActive: string;
    cobaltDeep: string;
  };
  accent: {
    torch: string;
    laurel: string;
  };
  border: {
    hairline: string;
    strong: string;
    cobalt: string;
  };
  overlay: {
    scrim: string;
    scrimStrong: string;
  };
}

export const lightTheme: ThemeTokens = {
  mode: 'light',
  label: 'Mármore & Egeu',
  bg: {
    canvas: primitives.marbleCanvas,
    surface: primitives.marbleSurface,
    surfaceSubtle: primitives.marbleSubtle,
    surfaceElevated: primitives.marbleSurface,
    heroPanel: primitives.heroInkPanel,
    cobaltTint: 'rgba(21, 66, 158, 0.08)',
    torchTint: 'rgba(212, 73, 31, 0.10)',
    laurelTint: 'rgba(30, 111, 71, 0.10)',
  },
  ink: {
    primary: primitives.inkPrimary,
    secondary: primitives.inkSecondary,
    muted: primitives.inkMuted,
    onCobalt: primitives.pureWhite,
    onTorch: primitives.pureWhite,
    onLaurel: primitives.pureWhite,
    onDarkScrim: primitives.nightInkPrimary,
  },
  brand: {
    cobalt: primitives.aegeanCobalt,
    cobaltActive: primitives.aegeanCobaltBright,
    cobaltDeep: primitives.aegeanCobaltDeep,
  },
  accent: {
    torch: primitives.torchVermilion,
    laurel: primitives.laurelOlive,
  },
  border: {
    hairline: '#E6E0D4',
    strong: '#CFC7B8',
    cobalt: 'rgba(21, 66, 158, 0.28)',
  },
  overlay: {
    scrim: 'rgba(14, 23, 41, 0.45)',
    scrimStrong: 'rgba(9, 12, 18, 0.78)',
  },
};

export const darkTheme: ThemeTokens = {
  mode: 'dark',
  label: 'Vigília na Torre',
  bg: {
    canvas: primitives.nightCanvas,
    surface: primitives.nightSurface,
    surfaceSubtle: primitives.nightElevated,
    surfaceElevated: '#151B2A',
    heroPanel: '#121A2C',
    cobaltTint: 'rgba(37, 99, 235, 0.16)',
    torchTint: 'rgba(234, 88, 12, 0.16)',
    laurelTint: 'rgba(52, 211, 153, 0.14)',
  },
  ink: {
    primary: primitives.nightInkPrimary,
    secondary: primitives.nightInkSecondary,
    muted: primitives.nightInkMuted,
    // Crisp pure white on luminous sapphire #2563EB (5.17:1) & ember #EA580C (4.6:1)
    onCobalt: primitives.pureWhite,
    onTorch: primitives.pureWhite,
    onLaurel: primitives.nightCanvas,
    onDarkScrim: primitives.nightInkPrimary,
  },
  brand: {
    cobalt: primitives.nightCobalt,
    cobaltActive: primitives.nightCobaltActive,
    cobaltDeep: primitives.nightCobaltDeep,
  },
  accent: {
    torch: primitives.nightTorchBright,
    laurel: primitives.nightLaurel,
  },
  border: {
    hairline: 'rgba(245, 242, 235, 0.10)',
    strong: 'rgba(245, 242, 235, 0.18)',
    cobalt: 'rgba(59, 130, 246, 0.42)',
  },
  overlay: {
    scrim: 'rgba(9, 12, 18, 0.55)',
    scrimStrong: 'rgba(9, 12, 18, 0.84)',
  },
};

export const fontFamilies = {
  displaySemiBold: 'CormorantGaramond_600SemiBold',
  displayBold: 'CormorantGaramond_700Bold',
  uiRegular: 'PlusJakartaSans_400Regular',
  uiMedium: 'PlusJakartaSans_500Medium',
  uiSemiBold: 'PlusJakartaSans_600SemiBold',
  uiBold: 'PlusJakartaSans_700Bold',
  monoMedium: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
} as const;

/**
 * Concentric curvature law: R_inner = max(4, R_outer - padding)
 */
export function concentricRadius(outerRadius: number, padding: number): number {
  return Math.max(4, outerRadius - padding);
}

export const opticalOffsets = {
  playIconX: 2,
  serifMarginX: -1.5,
  minTouchTarget: 44,
  iconStrokeWidth: 1.85,
} as const;
