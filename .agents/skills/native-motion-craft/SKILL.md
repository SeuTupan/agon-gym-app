---
name: native-motion-craft
description: UI-thread Reanimated 4 springs, interruptible Gesture Handler physics, Skia shaders/progress rings, and choreographed expo-haptics for AGÔN on Android.
---

# Native Motion Craft (Reanimated 4 + Gesture Handler + Skia)

Apply this skill whenever adding animations, gestures, bottom sheets, press feedback, tickers, haptics, or Skia visual effects.

## 1. Frequency Gate (Decide Before Coding)

| Interaction Frequency | Motion Rule |
|---|---|
| **100+ times/day** (bottom tab switch, settings toggle, keyboard) | **No animation** (`animation: 'none'` on peer tabs). Instant response. |
| **Tens/day** (button press, set checkbox, plate +/-) | Near-imperceptible `<=150ms` (`scale: 0.97` on press-in, commit on press-out). |
| **Occasional** (bottom sheets, exercise detail modal, rest pill expand) | Canonical spring (~300ms perceived), 100% interruptible. |
| **Rare / Peak-End** (PR broken, workout completed "Crônica") | Delight budget: rolling odometer + Skia ember/halftone reveal. |

If an animation has no clear purpose (feedback, spatial continuity, state change, or rare delight), do not add it.

## 2. Canonical Project Motion Tokens

Use these exact shared tokens from `src/theme/motion.ts` (never invent ad-hoc curves):

```ts
import { Easing } from 'react-native-reanimated';

export const SPRING_SNAPPY = { damping: 20, stiffness: 320, mass: 0.8 };
export const SPRING_SHEET  = { damping: 24, stiffness: 220, mass: 0.9 };
export const EASE_OUT      = Easing.bezier(0.23, 1, 0.32, 1);
export const EASE_IN_OUT   = Easing.bezier(0.77, 0, 0.175, 1);
```

- Never use `Easing.in(...)` on UI entrances.
- Never enter from `scale(0)` — start from `scale(0.94–0.97)` + `opacity: 0`.
- Add `overshootClamping: true` whenever an element must not cross a hard boundary.

## 3. UI-Thread Discipline (60/120fps Android)

- **Animate only `transform` and `opacity`.** Never animate `width`, `height`, `margin`, `padding`, `flex`, `top`, `left`, Android `elevation`, or blur radius per frame (exception: childless absolute progress fill).
- **Never `setState` in a gesture or scroll handler.** Drive visuals via `useSharedValue` + `useAnimatedStyle` / `useDerivedValue`.
- **Reanimated 4 / Worklets:** Use `scheduleOnRN` (from `react-native-worklets`, replacing deprecated `runOnJS`) ONLY on gesture commit or threshold crossings (`useAnimatedReaction`), never per frame in `onUpdate`.
- **Compiler-safe shared values:** Prefer `.get()` / `.set()` inside worklets/handlers/effects; never read or write shared values during React render.
- **Reduced Motion ships on day 1:** Respect `useReducedMotion()` / `ReduceMotion.System` — keep opacity/color state cues, drop translation/scale/overshoot.

## 4. Two-Phase Interruptible Gestures

Never use `PanResponder`. Wrap root in `GestureHandlerRootView` and split every drag/swipe:
1. **TRACK (finger down):** 1:1 direct mapping to finger (`useSharedValue`), zero spring lag, rubber-band resistance past boundaries.
2. **RELEASE (finger up):** Velocity-seeded spring (`{ ...SPRING_SHEET, velocity: e.velocityY }`). Dismiss on **distance OR velocity** (fast flick dismisses even over short travel). Derive backdrop opacity from drag progress so interruptions never desync.

## 5. Choreographed Haptics (`expo-haptics`)

Fire on the exact visual frame, max 1 per semantic event, always paired with a visual cue:
- Plate / kg increment (`±0.5`, `±1`): `Haptics.selectionAsync()`
- Set completed (`✓`): `Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)` + laurel row flash
- PR unlocked: double impact sequence (`Medium` → `NotificationFeedbackType.Success`) + Skia torch ember pulse

## 6. Signature Native Components

- **`RollingNumberTicker`:** Vertical `translateY` digit columns in Reanimated with `tabular-nums` for tonnage, e1RM, and weekly streak.
- **`ExpandableRestPill`:** Floating bottom pill with `@shopify/react-native-skia` radial countdown arc expanding smoothly on tap to `-15s / +15s / Pular`.
- **Lithographic Texture Shader:** Subtle Skia `RuntimeShader` paper-grain / Ben-Day halftone overlay on light heroes and 9:16 share cards.
