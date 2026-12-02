---
name: mobile-design-taste-antislop
description: Design system, optical balance, dual-theme tokens (Mármore & Egeu / Vigília na Torre), concentric radii, Gestalt spacing, and anti-slop UI rules for the native Android AGÔN app.
---

# Mobile Design Taste & Anti-Slop (AGÔN)

Apply this skill whenever designing, building, or reviewing any screen, card, sheet, or token in AGÔN.

## 1. Dual-Theme Token Architecture (3 Layers)

Use strict 3-layer tokens (`primitive → semantic → component`) in `src/theme/tokens.ts`. Never hardcode raw hex values inside components.

### Light Theme — *Mármore & Egeu* (Daytime / Editorial Default)
- `bg.canvas`: `#F4F0E6` (travertine marble — explicit brief, never pure `#FFFFFF` full-screen)
- `bg.surface`: `#FBF9F4` | `bg.surfaceSubtle`: `#EAE3D5`
- `ink.primary`: `#111318` | `ink.secondary`: `#4A505C` | `ink.muted`: `#7C828E`
- `brand.cobalt`: `#0D3B9E` | `brand.cobaltBright`: `#1D56D8`
- `accent.torch`: `#D9481E` (exclusively for active Streak, PRs, 0-RIR alerts)
- `accent.laurel`: `#2F6B48` (completed set / positive progression)
- `border.hairline`: `rgba(17, 19, 24, 0.10)`

### Dark Theme — *Vigília na Torre* (Night / OLED-Friendly)
- `bg.canvas`: `#0A0D14` (deep Mediterranean night — never flat `#000` with neon)
- `bg.surface`: `#121722` | `bg.surfaceElevated`: `#1A2130`
- `ink.primary`: `#F3EFE6` | `ink.secondary`: `#9BA5B8` | `ink.muted`: `#636E82`
- `brand.cobalt`: `#3B82F6` | `brand.cobaltDeep`: `#1E3A8A`
- `accent.torch`: `#F97316` | `accent.laurel`: `#34D399`
- `border.hairline`: `rgba(243, 239, 230, 0.09)`

## 2. Typography & Tabular Precision

- **Display / Screen Titles / Achievements:** `Cormorant Garamond` or `Instrument Serif` (SemiBold/Bold, tracking `-0.02em`), used sparingly for monumental editorial weight.
- **UI / Body / Labels:** `Plus Jakarta Sans` or `Inter` (minimum 14–16dp body; never sub-12dp body copy).
- **Dynamic Numbers (Loads, Plates, Reps, Timers, Rankings):** `JetBrains Mono` or `Plus Jakarta Sans` with **`fontVariant: ['tabular-nums']` mandatory** so timers and counters never jitter horizontally.
- **Small Uppercase Labels (11–12dp):** `fontWeight: '600'`, `letterSpacing: 0.9` to `1.2`.

## 3. Optical Balance, Concentric Radii & Gestalt

- **Optical > Mathematical Alignment:** Shift asymmetric glyphs (e.g., Play triangle inside circular buttons) `+1.5dp` to `+2dp` right so they read visually centered.
- **Concentric Curvature Law:** Every nested element inside a rounded container MUST obey:
  `R_inner = Math.max(4, R_outer - padding)`
  (Example: card `borderRadius: 20` + `padding: 12` → inner button/pill `borderRadius: 8`, never `20`).
- **Gestalt Proximity Grid (4dp / 8dp base):** Label-to-value `2–4dp`; sibling fields in one group `12dp`; distinct sections `24–32dp`.
- **Figure-Ground Restraint:** Prefer tonal surface steps + `1px` crisp hairline borders over heavy drop shadows or stacked dividers.
- **Single Vector Icon Family:** Use `lucide-react-native` exclusively with uniform `1.75px`–`2px` stroke. Never mix filled packs or system emojis as UI icons.

## 4. Anti-Slop & Redundancy Test (Every Screen)

Before finalizing any screen, run these checks:
1. **Weight Hierarchy:** If every card has the same visual weight, the screen is slop. Establish 1 clear focal hero per view.
2. **No Decorative Chrome:** Let typography, proportion, surface contrast, and lithographic art carry the screen. No neon gradients, no captions stating the obvious under artwork, no empty decorative boxes.
3. **One-Handed Gym Ergonomics:** All interactive controls >= `48×48dp` (use `hitSlop` if visual icon is smaller) reachable in the thumb zone. No desktop pointer affordances.
4. **WCAG AA Contrast:** Text >= `4.5:1` (`3:1` large/display) in both Light and Dark themes. Never rely on color alone for PR/set/RIR states.
5. **Editorial PT-BR Voice:** Terse, scannable under physical fatigue, epic-minimalist (e.g., `"NOVO MARCO · e1RM +4,2%"`, `"A CHAMA PERMANECE ACESA · 4/4"`). Never cheesy motivational clichés.
