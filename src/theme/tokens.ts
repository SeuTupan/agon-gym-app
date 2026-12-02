export type ThemeMode = 'light' | 'dark';

export const primitives = {
  marbleCanvas: '#F4F0E6',
  marbleSurface: '#FBF9F4',
  marbleSubtle: '#EAE3D5',
  inkPrimary: '#111318',
  inkSecondary: '#4A505C',
  inkMuted: '#7C828E',
  aegeanCobalt: '#0D3B9E',
  aegeanCobaltBright: '#1D56D8',
  torchVermilion: '#D9481E',
  laurelOlive: '#2F6B48',

  nightCanvas: '#0A0D14',
  nightSurface: '#121722',
  nightElevated: '#1A2130',
  nightInkPrimary: '#F3EFE6',
  nightInkSecondary: '#9BA5B8',
  nightInkMuted: '#636E82',
  nightCobalt: '#3B82F6',
  nightCobaltDeep: '#1E3A8A',
  nightTorch: '#F97316',
  nightLaurel: '#34D399',
} as const;

export interface ThemeTokens {
  mode: ThemeMode;
  label: string;
  bg: {
    canvas: string;
    surface: string;
    surfaceSubtle: string;
    surfaceElevated: string;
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
    cobaltTint: 'rgba(13, 59, 158, 0.08)',
    torchTint: 'rgba(217, 72, 30, 0.11)',
    laurelTint: 'rgba(47, 107, 72, 0.11)',
  },
  ink: {
    primary: primitives.inkPrimary,
    secondary: primitives.inkSecondary,
    muted: primitives.inkMuted,
    onCobalt: primitives.marbleSurface,
    onTorch: primitives.marbleSurface,
    onLaurel: primitives.marbleSurface,
    onDarkScrim: primitives.nightInkPrimary,
  },
  brand: {
    cobalt: primitives.aegeanCobalt,
    cobaltActive: primitives.aegeanCobaltBright,
    cobaltDeep: primitives.aegeanCobalt,
  },
  accent: {
    torch: primitives.torchVermilion,
    laurel: primitives.laurelOlive,
  },
  border: {
    hairline: 'rgba(17, 19, 24, 0.10)',
    strong: 'rgba(17, 19, 24, 0.18)',
    cobalt: 'rgba(13, 59, 158, 0.28)',
  },
  overlay: {
    scrim: 'rgba(10, 13, 20, 0.42)',
    scrimStrong: 'rgba(10, 13, 20, 0.72)',
  },
};

export const darkTheme: ThemeTokens = {
  mode: 'dark',
  label: 'Vigília na Torre',
  bg: {
    canvas: primitives.nightCanvas,
    surface: primitives.nightSurface,
    surfaceSubtle: primitives.nightElevated,
    surfaceElevated: primitives.nightElevated,
    cobaltTint: 'rgba(59, 130, 246, 0.14)',
    torchTint: 'rgba(249, 115, 22, 0.15)',
    laurelTint: 'rgba(52, 211, 153, 0.14)',
  },
  ink: {
    primary: primitives.nightInkPrimary,
    secondary: primitives.nightInkSecondary,
    muted: primitives.nightInkMuted,
    // WCAG AA verified: dark ink #0A0D14 on #3B82F6 (5.28:1), #F97316 (6.93:1), #34D399 (10.11:1)
    onCobalt: primitives.nightCanvas,
    onTorch: primitives.nightCanvas,
    onLaurel: primitives.nightCanvas,
    onDarkScrim: primitives.nightInkPrimary,
  },
  brand: {
    cobalt: primitives.nightCobalt,
    cobaltActive: primitives.nightCobalt,
    cobaltDeep: primitives.nightCobaltDeep,
  },
  accent: {
    torch: primitives.nightTorch,
    laurel: primitives.nightLaurel,
  },
  border: {
    hairline: 'rgba(243, 239, 230, 0.09)',
    strong: 'rgba(243, 239, 230, 0.18)',
    cobalt: 'rgba(59, 130, 246, 0.36)',
  },
  overlay: {
    scrim: 'rgba(10, 13, 20, 0.50)',
    scrimStrong: 'rgba(10, 13, 20, 0.80)',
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
  xxl: 28,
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
  minTouchTarget: 48,
  iconStrokeWidth: 1.85,
} as const;
