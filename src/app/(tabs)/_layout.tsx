import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs, useRouter } from 'expo-router';
import { CalendarRange, Dumbbell, Trophy, User } from 'lucide-react-native';

import { AgonText } from '@/components/ui';
import { useActiveWorkoutStore } from '@/features/workout/activeWorkoutStore';
import { MinimizedWorkoutBar } from '@/features/workout/components/MinimizedWorkoutBar';
import { useTheme } from '@/theme/ThemeProvider';
import { opticalOffsets, radii, spacing } from '@/theme/tokens';

type CustomTabBarProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>
>[0];

const TAB_META = [
  { name: 'index', label: 'Treino', Icon: Dumbbell },
  { name: 'agora', label: 'Ágora', Icon: Trophy },
  { name: 'chronicle', label: 'Crônica', Icon: CalendarRange },
  { name: 'profile', label: 'Perfil', Icon: User },
] as const;

function UnifiedBottomDock({
  state,
  emitter,
  navigateToTab,
  insets,
}: CustomTabBarProps) {
  const { theme, isDark } = useTheme();
  const router = useRouter();
  const activeSession = useActiveWorkoutStore((s) => s.session);
  const expandWorkout = useActiveWorkoutStore((s) => s.expandWorkout);

  const completedSets = activeSession
    ? activeSession.exercises.reduce(
        (acc, ex) => acc + ex.sets.filter((st) => st.completed).length,
        0
      )
    : 0;
  const totalSets = activeSession
    ? activeSession.exercises.reduce((acc, ex) => acc + ex.sets.length, 0)
    : 0;

  return (
    <View
      style={[
        styles.dockOuter,
        {
          backgroundColor: theme.bg.surface,
          borderTopColor: theme.border.hairline,
          paddingBottom: Math.max(insets.bottom, spacing.sm),
          shadowColor: '#000',
          shadowOpacity: isDark ? 0.32 : 0.07,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: -4 },
          elevation: 8,
        },
      ]}
    >
      {/* Smooth scroll-fade mask so cards dissolve gracefully above the dock */}
      <LinearGradient
        pointerEvents="none"
        colors={['transparent', theme.bg.canvas]}
        style={styles.topFadeMask}
      />

      {activeSession && activeSession.isMinimized ? (
        <View style={styles.miniBarWrap}>
          <MinimizedWorkoutBar
            routineCode={activeSession.routineCode}
            routineName={activeSession.routineName}
            startedAtIso={activeSession.startedAt}
            completedSets={completedSets}
            totalSets={totalSets}
            restEndTimestampMs={activeSession.restEndTimestampMs}
            onExpand={() => {
              expandWorkout();
              router.push('/workout/active');
            }}
          />
        </View>
      ) : null}

      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const meta =
            TAB_META.find((t) => t.name === route.name) ?? TAB_META[0];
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
              style={styles.tabItem}
            >
              <View
                style={[
                  styles.iconPill,
                  {
                    backgroundColor: isFocused
                      ? theme.bg.cobaltTint
                      : 'transparent',
                  },
                ]}
              >
                <IconComponent
                  size={20}
                  strokeWidth={
                    isFocused ? 2.15 : opticalOffsets.iconStrokeWidth
                  }
                  color={isFocused ? theme.brand.cobalt : theme.ink.secondary}
                />
              </View>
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
      tabBar={(props) => <UnifiedBottomDock {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: 'Treino' }} />
      <Tabs.Screen name="agora" options={{ title: 'Ágora' }} />
      <Tabs.Screen name="chronicle" options={{ title: 'Crônica' }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  dockOuter: {
    borderTopWidth: 1,
    paddingTop: spacing.xs,
    position: 'relative',
  },
  topFadeMask: {
    position: 'absolute',
    top: -18,
    left: 0,
    right: 0,
    height: 18,
  },
  miniBarWrap: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xs,
  },
  bar: {
    flexDirection: 'row',
    paddingHorizontal: spacing.sm,
    gap: spacing.xs,
  },
  tabItem: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconPill: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.7,
  },
});
