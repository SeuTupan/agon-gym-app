---
name: android-mobile-qa-verification
description: Native Android verification pyramid — TypeScript strict check, Jest domain/offline-sync tests, Maestro E2E flows, and dual-theme optical/performance QA.
---

# Android Mobile QA & Verification (AGÔN)

Apply this skill before marking any sprint or feature complete. Follow *Reconnaissance → Targeted Check → Full Verification* — never declare done without real execution evidence.

## 1. Static & Type Safety Gate

Run at every milestone:
- `npx tsc --noEmit` — zero TypeScript errors (strict mode).
- Lint check — zero critical errors or React Hooks violations.
- Verify no secrets (`.env`, `google-services.json`, `service-account.json`, `*.keystore`) are tracked by Git (`git status --short`).

## 2. Domain & Offline-First Unit Tests (Jest)

Write focused Jest tests in `src/domain/__tests__/` and `src/data/__tests__/` covering every critical invariant:
1. **e1RM & Tonnage:** Accurate Epley/Brzycki e1RM for `kg`/`lb`, plus `plates` mode with `0.5` increments and optional `plate_weight_estimate_kg`.
2. **Warmup (`W`) Calculator:** Auto-suggests `W1` (~50%, 6–8 reps) and `W2` (~80%, 2–3 reps) from prior working load, rounding cleanly to `0.5` plates or `1–2kg`.
3. **Progression Rule (5–6 / 6–8 reps, 0–1 RIR):** Triggers `"↑ Pronto para subir +1 placa ou +2 kg"` only after hitting rep ceiling across 2 consecutive valid sets.
4. **Weekly Streak & Recovery Shield:** Counts consecutive weeks meeting `weekly_goal` (default 4x/week) without punishing rest days; applies recovery shield cleanly.
5. **PR Detection:** Distinguishes weight/plates PR, e1RM PR, and set-volume PR; ignores `W` warmup sets.
6. **Offline Sync Queue:** Logs sets in Airplane Mode into SQLite, survives app restart, and syncs idempotently to Supabase on reconnect without duplicate sets.

## 3. Native Android E2E Flows (Maestro — `.maestro/`)

Maintain readable Maestro YAML flows for real Android device / CI validation:
- `01_auth_invite_code.yaml` — Sign up with invite code and land on Today's Workout.
- `02_active_workout_offline.yaml` — Start Treino A, log `W` + `N` sets in `plates` (`+0.5`) and `kg`, verify rest pill countdown, finish → Crônica do Treino + Share Card preview.
- `03_admin_edit_member_routine.yaml` — Admin edits a friend's routine order/reps/notes and verifies persistence.

## 4. Dual-Theme Optical, Accessibility & Performance Audit

Inspect both **Light (*Mármore & Egeu*)** and **Dark (*Vigília na Torre*)** themes:
- **Contrast:** WCAG AA `>=4.5:1` for text, `>=3:1` for interactive borders/icons.
- **Optical & Geometry:** Concentric radii (`R_inner = max(4, R_outer - padding)`), `tabular-nums` on every live timer/load/rep, touch targets `>=48×48dp`, zero raw emojis as icons.
- **Motion & Hardware:** Verify UI-thread animations stay smooth at 60/120fps on a real Android release build, `BackHandler` prompts before discarding an active workout, and background rest-timer Android notification fires reliably when screen is locked.
