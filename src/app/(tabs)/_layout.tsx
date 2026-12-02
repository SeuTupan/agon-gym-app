import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Tabs } from 'expo-router';
import { CalendarRange, Dumbbell, Trophy, User } from 'lucide-react-native';

import { AgonText } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { concentricRadius, opticalOffsets, radii, spacing } from '@/theme/tokens';

type CustomTabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>>[0];

const TAB_BAR_OUTER_RADIUS = radii.xxl;
const TAB_BAR_PADDING = 6;
const TAB_PILL_RADIUS = concentricRadius(TAB_BAR_OUTER_RADIUS, TAB_BAR_PADDING);

const TAB_META = [
  { name: 'index', label: 'Treino', Icon: Dumbbell },
  { name: 'agora', label: 'Ágora', Icon: Trophy },
  { name: 'chronicle', label: 'Crônica', Icon: CalendarRange },
  { name: 'profile', label: 'Perfil', Icon: User },
] as const;

function FloatingEditorialTabBar({ state, emitter, navigateToTab, insets }: CustomTabBarProps) {
  const { theme } = useTheme();

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}
    >
      <View
        style={[
          styles.bar,
          {
            backgroundColor: theme.bg.surfaceElevated,
            borderColor: theme.border.hairline,
            borderRadius: TAB_BAR_OUTER_RADIUS,
          },
        ]}
      >
        {state.routes.map((route, index) => {
          const meta = TAB_META.find((t) => t.name === route.name) ?? TAB_META[0];
          const isFocused = state.index === index;
          const IconComponent = meta.Icon;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              void Haptics.selectionAsync();
              navigateToTab(route.key);
            }
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={meta.label}
              onPress={onPress}
              style={[
                styles.tabItem,
                {
                  borderRadius: TAB_PILL_RADIUS,
                  backgroundColor: isFocused ? theme.bg.cobaltTint : 'transparent',
                },
              ]}
            >
              <IconComponent
                size={20}
                strokeWidth={opticalOffsets.iconStrokeWidth}
                color={isFocused ? theme.brand.cobalt : theme.ink.secondary}
              />
              <AgonText
                variant="eyebrow"
                tone={isFocused ? 'cobalt' : 'secondary'}
                style={styles.tabLabel}
              >
                {meta.label}
              </AgonText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'none',
      }}
      tabBar={(props) => <FloatingEditorialTabBar {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: 'Treino' }} />
      <Tabs.Screen name="agora" options={{ title: 'Ágora' }} />
      <Tabs.Screen name="chronicle" options={{ title: 'Crônica' }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: 0,
  },
  bar: {
    flexDirection: 'row',
    padding: TAB_BAR_PADDING,
    borderWidth: 1,
    gap: spacing.xs,
  },
  tabItem: {
    flex: 1,
    minHeight: opticalOffsets.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 6,
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.9,
  },
});
