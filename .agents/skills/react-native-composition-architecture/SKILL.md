---
name: react-native-composition-architecture
description: Compound component architecture, strict domain/data/UI layering, FlashList and Zustand performance, and lean code hygiene for AGÔN.
---

# React Native Composition & Architecture (AGÔN)

Apply this skill when structuring modules, writing React Native components, managing workout state, or refactoring.

## 1. Strict Layer Separation

Keep responsibilities isolated across four directories:
- `src/domain/` — Pure TypeScript business rules (0 React/RN imports): e1RM formulas, tonnage, `plates` (`0.5` increments + optional kg/plate estimate), warmup `W` 50%/80% calculator, progression rule (rep-ceiling hit 2x), weekly streak & recovery shield.
- `src/data/` — Offline-first persistence (`expo-sqlite` relational mirror, `react-native-mmkv` fast prefs/cache, Supabase client & sync queue).
- `src/features/` — Vertical domain modules (`workout`, `agora`, `chronicle`, `profile`, `admin`, `auth`, `updates`).
- `src/components/ui/` — Reusable Design System primitives consuming `src/theme/tokens.ts`.

## 2. Composition Patterns (Zero Boolean-Prop Explosion)

- **Compound Components over monolithic props:** Build complex UI as composable namespaces sharing typed context `{ state, actions, meta }`:
  - Example: `<ExerciseCard.Root>`, `<ExerciseCard.Header>`, `<ExerciseCard.Notes>`, `<ExerciseCard.SetRow>`, `<ExerciseCard.RestIndicator>`.
- **Explicit variants over boolean flags:** Prefer `<SetBadge variant="warmup" />` or `<PrimaryButton />` over `<Button isWarmup isGhost isCompact />`.
- **Children over `renderX` props:** Compose slots with children when possible.
- **React 19 conventions:** Pass `ref` as a normal prop (no `forwardRef` boilerplate); prefer `use()` where appropriate.

## 3. React Native & Expo Performance Rules

- **Lists:** Use `@shopify/flash-list` (`FlashList`) for scrollable lists (routines, exercise library, Ágora feed, PR wall). Memoize row components (`React.memo`), stabilize callbacks, declare `StyleSheet.create` outside render (zero inline style objects in hot lists).
- **Workout Timer Isolation:** Subscribe to Zustand with atomic selectors (`useWorkoutStore(s => s.elapsedSeconds)` isolated inside `<SessionTimer />`). The 1-second timer tick MUST NEVER re-render exercise cards or set rows.
- **Media & Touch:** Use `expo-image` for all imagery (`ref_01`–`ref_08`, avatars, progress photos). Use `Pressable` or `Gesture.Tap` — never legacy `TouchableOpacity`.
- **Navigation:** Use Expo Router native stack and tabs (`animation: 'none'` on tab switches); handle Android hardware back cleanly (`BackHandler` / `useFocusEffect`) during active workouts so users never lose an in-progress session accidentally.
- **Safe Rendering:** Always wrap text in `<Text>`. Never write `{count && <Text>{count}</Text>}` (crashes RN when `count === 0`); use `{count > 0 ? ... : null}`.

## 4. Lean Code Hygiene & Non-Negotiable Guards

- **Reuse first:** Existing project helper > TypeScript stdlib > installed Expo package > new code. Do not invent speculative abstractions or wrappers for one-off logic.
- **Keep diffs tight and clear:** Avoid dead code, unused props, and redundant conversions.
- **Never cut safety guards:** Always preserve Supabase RLS ownership/admin checks, Zod/runtime input validation at boundaries, atomic SQLite offline writes (never lose logged sets in Airplane Mode), and error boundaries.
