import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';

import { useTheme } from '@/theme/ThemeProvider';

const HALFTONE_SKSL = `
uniform float2 u_resolution;
uniform float u_spacing;
uniform float u_dotRadius;
uniform float u_alpha;
uniform float3 u_color;

half4 main(float2 fragCoord) {
  float2 cell = mod(fragCoord, u_spacing) - (u_spacing * 0.5);
  float dist = length(cell);
  float mask = 1.0 - smoothstep(u_dotRadius - 0.5, u_dotRadius + 0.5, dist);
  return half4(u_color * (mask * u_alpha), mask * u_alpha);
}
`;

export interface HalftoneOverlayProps {
  spacing?: number;
  dotRadius?: number;
  opacity?: number;
}

export function HalftoneOverlay({
  spacing = 7,
  dotRadius = 1.15,
  opacity = 0.06,
}: HalftoneOverlayProps) {
  const { isDark } = useTheme();

  const effect = useMemo(() => {
    try {
      return Skia.RuntimeEffect.Make(HALFTONE_SKSL);
    } catch {
      return null;
    }
  }, []);

  if (!effect) {
    return null;
  }

  // Cobalt ink in Light mode, warm marble grain in Dark mode
  const rgb: [number, number, number] = isDark
    ? [0.953, 0.937, 0.902]
    : [0.051, 0.231, 0.62];

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Fill>
          <Shader
            source={effect}
            uniforms={{
              u_resolution: [400, 400],
              u_spacing: spacing,
              u_dotRadius: dotRadius,
              u_alpha: opacity,
              u_color: rgb,
            }}
          />
        </Fill>
      </Canvas>
    </View>
  );
}
