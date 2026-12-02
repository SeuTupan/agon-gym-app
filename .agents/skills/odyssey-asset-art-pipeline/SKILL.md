---
name: odyssey-asset-art-pipeline
description: Visual art direction bible for AGÔN's ref_01–ref_08 assets, native image-generator prompting, and high-contrast engraving exercise motion figures.
---

# Odyssey Lithographic Art & Asset Pipeline (AGÔN)

Apply this skill when integrating `assets/references/ref_01`–`ref_08`, generating new artwork with AntiGravity's `image-generator` subagent, or crafting exercise motion figures.

## 1. Canonical Reference Map (`assets/references/`)

Treat these 8 files as the visual bible; never mix them with generic fitness stock art or glossy 3D renders:

| File | Subject | Exact Product Role |
|---|---|---|
| `ref_01.jpg` | Hoplite overlooking Aegean sea & cliff tower | Profile / Hero editorial header |
| `ref_02.jpg` | Watchtower with blazing brazier/torch at twilight | **Central Weekly Streak / Ofensiva symbol** (active flame, amber risk on last day, cold twilight when extinguished) |
| `ref_03.jpg` | White-helmeted warrior with sword & marble lion | PR / Record unlocked & Profile honor banner |
| `ref_04.jpg` | Mounted hoplite beside fluted marble column | Ágora (Ranking) podium header & leaderboard crest |
| `ref_05.jpg` | Winding path through poppies to monumental arch-tower | Crônica (Progress, Journey & Goals) header |
| `ref_06.jpg` | Winged knight in blue dithering halftone on white | Badges, empty states, achievement seals, share-card silhouette |
| `ref_07.jpg` | Blue Ben-Day halftone clouds sky | Light-theme hero headers, weekly summary & streak banners |
| `ref_08.png` | Mediterranean coastal blue lithograph over cream | **BACKGROUND TEXTURE ONLY** (low opacity behind "Crônica do Treino", login/welcome, and 9:16 share cards). **Strictly crop/exclude all Metricra footer UI and text.** |

## 2. Generating or Refining Artwork (Native `image-generator`)

Always use AntiGravity's built-in `image-generator` subagent (never third-party cookie/scraping scripts). Structure every brief in English:
1. **Subject & Composition:** Single clear classical Mediterranean motif with negative space reserved for UI text overlays.
2. **Medium & Technique:** High-contrast black ink woodcut/lithograph OR blue Ben-Day halftone/dithering matching `ref_01`–`ref_07`.
3. **Exact Palette Lock:** Travertine marble `#F4F0E6`, deep ink `#111318`, Aegean cobalt `#0D3B9E`, torch vermilion `#D9481E` (sparingly), olive `#2F6B48`.
4. **Negative Constraints:** Explicitly forbid neon glow, glossy 3D CGI, modern gym equipment photos, random embedded text, and watermarks.
5. **Aspect Ratio & Post-Check:** Specify exact ratio (`9:16` share card, `16:9` header, `1:1` badge), save under `assets/art/`, and inspect the output before shipping.

## 3. Exercise Motion Figures (`<ExerciseMotionFigure />`)

- Render the **21 official A/B routine exercises** in clean **high-contrast engraving style**: crisp vector ink strokes (`#111318` light / `#F3EFE6` dark) with the active primary target muscle highlighted in `brand.cobalt` (`#0D3B9E` / `#3B82F6`) and secondary muscles at `40%` opacity.
- Drive joint/limb motion on the UI thread with Reanimated (`useAnimatedProps` on SVG) or lightweight Lottie (<50KB/asset), with a smooth 2-frame animated fallback for the rest of `free-exercise-db`.
- Style `react-native-body-highlighter` with the exact same cobalt/torch tokens (`accent.torch` reserved for PR/overload highlights).
