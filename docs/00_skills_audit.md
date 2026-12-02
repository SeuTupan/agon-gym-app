# Auditoria e Curadoria de Skills — AGÔN (Odisseia)

> **Contexto:** App Android 100% nativo em React Native + Expo SDK (New Architecture / Fabric) + TypeScript strict + Reanimated 4 + Gesture Handler + Skia + Expo Router + SQLite/MMKV + Supabase, com estética *Odisseia Litográfica* (Tema Claro *Mármore & Egeu* e Tema Escuro *Vigília na Torre*).

## 1. Metodologia de Inspeção Real

Todas as 13 fontes foram inspecionadas diretamente (árvore de arquivos e `SKILL.md`/`README.md` reais via GitHub API para os 10 repositórios + inspeção web das 3 bibliotecas/catálogos), sem clones temporários remanescentes. Cada fonte foi pontuada de **0 a 5** em 5 critérios objetivos:

1. **Aderência Mobile:** Aplicabilidade direta ou tradução limpa para React Native + Reanimated + Skia + Android.
2. **Sinal vs. Ruído:** Densidade de heurísticas acionáveis vs. adjetivos genéricos ou bloat de outras stacks.
3. **Alinhamento Estético:** Reforço de peso óptico, micro-interações táteis e estética editorial anti-slop.
4. **Não-Redundância:** Contribuição única que outra fonte superior já não entregue melhor.
5. **Impacto Real:** Ganho direto no logger de treino, gráficos Skia, arquitetura React Native ou pipeline visual.

---

## 2. Matriz de Avaliação (13 Fontes)

| # | Fonte | Mobile | Sinal | Estética | Não-Red. | Impacto | Média | Decisão | Justificativa Técnica |
|---|---|---:|---:|---:|---:|---:|---:|---|---|
| 1 | `emilkowalski/skills` | 5 | 5 | 5 | 5 | 5 | **5.0** | **INSTALAR / ADOTAR (Core)** | Contém `skills/animate-expo/SKILL.md` nativo p/ Reanimated 4 + Worklets (`scheduleOnRN`, `.get()/.set()`, `expo-haptics`, frequency gate, `animation: 'none'` em tabs) e `skills/gestures/SKILL.md` (modelo 2 fases Track/Release com velocidade). Base de `native-motion-craft`. |
| 2 | `vercel-labs/agent-skills` | 5 | 5 | 4 | 5 | 5 | **4.8** | **INSTALAR / ADOTAR (Core)** | Contém `skills/react-native-skills/SKILL.md` (FlashList, memo, GPU-only, `expo-image`, `Pressable`, React Compiler) e `skills/composition-patterns/SKILL.md` (compound components, zero prop booleana, React 19). Base de `react-native-composition-architecture`. Descartar `deploy-to-vercel` e `react-best-practices` Next.js. |
| 3 | `nagisanzenin/nonhuman` | 5 | 5 | 3 | 5 | 4 | **4.4** | **EXTRAIR & ADAPTAR** | `skills/nonhuman/SKILL.md` e `ponytail.SKILL.md` trazem excelente higiene de engenharia ("reuse helper > stdlib > dep > new code", menor diff correto, nunca cortar validação/RLS/guards). Rejeitar regras de comunicação ("human readability optional", "reply <= 3 linhas"). |
| 4 | `gustavo-henriq/antislop-ui-ux-skill` | 4 | 4 | 5 | 4 | 4 | **4.2** | **EXTRAIR & ADAPTAR** | `skills/deslop/SKILL.md` define o *Redundancy Test* ("cada elemento existe por uma razão perceptível", evitar blocos com peso igual, não narrar em texto o que a hierarquia mostra). Integrado em `mobile-design-taste-antislop`. |
| 5 | `styles.refero.design` | 4 | 4 | 4 | 4 | 3 | **3.8** | **EXTRAIR & ADAPTAR** | Catálogo real de telas mobile/iOS e especificações de estilo (`DESIGN.md`). Extraídos padrões de empty states, cards densos escaneáveis e contraste dark mode OLED em `mobile-design-taste-antislop`. |
| 6 | `google-gemini/demolab` | 3 | 4 | 5 | 3 | 3 | **3.6** | **EXTRAIR & ADAPTAR** | `skills/gemini-frontend-design/SKILL.md` reforça contenção editorial (tipografia, proporção e imagem carregam a UI sem chrome decorativo) e `deep-research` orienta a Fase 1. Alerta de bege genérico reconciliado com o brief explícito de Mármore Travertino (`#F4F0E6`). |
| 7 | `reactbits.dev/get-started/index` | 2 | 4 | 3 | 4 | 3 | **3.2** | **EXTRAIR & ADAPTAR** | Web React/CSS, mas o componente `Counter` (odômetro vertical) traduz-se diretamente para `RollingNumberTicker` em Reanimated (`translateY` + `tabular-nums`) em `native-motion-craft`. |
| 8 | `scrolltide.co/components` | 2 | 3 | 4 | 3 | 3 | **3.0** | **EXTRAIR & ADAPTAR** | Foco em Next.js/GSAP/Three.js, mas a filosofia de shaders GPU sutis e pílulas contextuais foi traduzida para `@shopify/react-native-skia` (`RuntimeShader` de grão/halftone + `ExpandableRestPill`) em `native-motion-craft`. |
| 9 | `leonxlnx/taste-skill` | 1 | 4 | 4 | 3 | 2 | **2.8** | **EXTRAIR & ADAPTAR** | `skills/taste-skill/SKILL.md` v2.5.1 é web-only (1440px, hover, hook Chrome). Extraída apenas a disciplina editorial (sem legendas óbvias sob imagens, margens equilibradas, sem espaços vazios sem propósito, voz coesa) em `mobile-design-taste-antislop`. |
| 10 | `gustavo-henriq/nano-banana-pro-skill` | 2 | 3 | 4 | 1 | 3 | **2.6** | **EXTRAIR & ADAPTAR** | **Script `nanobanana.py` NÃO instalado**: o AntiGravity já possui o subagente nativo `image-generator`, evitando automação frágil por cookies web. Extraído apenas o método de direção de arte estruturada (prompt em inglês, paleta hex, negativos, inspeção visual) em `odyssey-asset-art-pipeline`. |
| 11 | `anthropics/skills` (`webapp-testing`) | 1 | 4 | 2 | 3 | 3 | **2.6** | **EXTRAIR & ADAPTAR** | `skills/webapp-testing/SKILL.md` é 100% Python Playwright/DOM. Descartado Playwright; portado o fluxo *Reconnaissance → Targeted Check → Full Verify* para `android-mobile-qa-verification` (Jest + Maestro E2E + `tsc` + auditoria visual/óptica). |
| 12 | `nextlevelbuilder/ui-ux-pro-max-skill` | 3 | 2 | 3 | 2 | 2 | **2.4** | **EXTRAIR & ADAPTAR** | Contém `data/stacks/react-native.csv` básico (superado pela Vercel) e muito bloat web/marketing (banners sociais, slides, shadcn). Extraída apenas a arquitetura de tokens em 3 camadas (`primitive → semantic → component`) e checklist WCAG 4.5:1 / `BackHandler` / 48dp. |
| 13 | `DavidHDev/vue-bits` | 0 | 3 | 2 | 0 | 0 | **1.0** | **DESCARTAR** | 100% Vue 3 / Nuxt SFC para web e port redundante do `reactbits.dev`. Zero aproveitamento em React Native. |

---

## 3. Resolução de Conflitos entre Fontes

| Conflito Detectado | Resolução Aplicada nas 5 Skills |
|---|---|
| Springs `duration/dampingRatio` (`animate-expo`) vs. `damping/stiffness/mass` (Master Prompt) | Unificado em tokens canônicos únicos em `native-motion-craft`: `SPRING_SNAPPY` (`damping: 20, stiffness: 320, mass: 0.8`) e `SPRING_SHEET` (`damping: 24, stiffness: 220, mass: 0.9`), sempre com handoff de `velocity` no release e `overshootClamping` em bordas rígidas. |
| Alerta contra bege genérico (`gemini-frontend-design`) vs. fundo `#F4F0E6` | Autorizado explicitamente como escolha editorial *Mármore Travertino* da paleta *Mármore & Egeu* (nunca `#FFFFFF` puro nem tema neon `#000`). |
| Regras web (`hover`, `1440px`, CSS vars, Tailwind, Playwright, Vue) | Eliminadas integralmente; substituídas por press-in (`scale: 0.97`), alvos `>=48dp`, `StyleSheet.create` tipado, Jest + Maestro Android. |
| `nanobanana.py` (sessão web Gemini) vs. AntiGravity nativo | Substituído pelo subagente nativo `image-generator`, mantendo apenas o protocolo de direção de arte em `odyssey-asset-art-pipeline`. |
| `ref_08.png` (mockup Metricra) | Marcado explicitamente como **APENAS BACKGROUND** (litografia costeira azul sobre creme em baixa opacidade); ignorar qualquer UI/texto do rodapé original. |
| `nonhuman` ("human readability optional", resposta <= 3 linhas) | Descartado o modo de resposta curta; mantida apenas a disciplina de código enxuto, reuso primeiro e proteção absoluta de RLS/validação/offline. |

---

## 4. Skills Consolidadas Instaladas (`.agents/skills/`)

1. `mobile-design-taste-antislop` — Sistema visual Dual-Theme, peso óptico, raios concêntricos, Gestalt, `tabular-nums`, acessibilidade WCAG AA e teste anti-redundância.
2. `native-motion-craft` — Reanimated 4 na UI thread, Gesture Handler em 2 fases, Skia shaders/anéis, haptics coreografados e `RollingNumberTicker`.
3. `react-native-composition-architecture` — Compound Components, camadas `domain/data/features/ui`, performance FlashList/Zustand e higiene de código sem over-engineering.
4. `odyssey-asset-art-pipeline` — Bíblia visual de `ref_01`–`ref_08` (com `ref_08` estritamente background), protocolo `image-generator` e gravuras animadas dos 21 exercícios.
5. `android-mobile-qa-verification` — Pirâmide de QA Android nativo: `tsc`, Jest (domínio/offline/placas), Maestro E2E, contraste e auditoria 60/120fps.

---

## 5. Roteamento Recomendado de Subagentes e Modelos (Master Prompt)

| Subagente | Modelo (`invoke_subagent`) | Justificativa de Esforço |
|---|---|---|
| `@subagent-research` | `pro` | Síntese profunda de 6 concorrentes (Hevy, Strong, Lyfta, Strava, Whoop, Fitbod) e tom de voz PT-BR. |
| `@subagent-art-director` | `pro` | Análise multimodal de `ref_01`–`ref_08`, peso óptico, raios concêntricos e tokens Claro/Escuro. |
| `@subagent-architect` | `pro` | Schema PostgreSQL, políticas RLS com superpoder `admin`, motor offline-first SQLite/MMKV e Auto-Update. |
| `@subagent-motion-ui` | `inherit` | Worklets Reanimated 4, gestos interrompíveis, Skia shaders e biblioteca Compound Components. |
| `@subagent-exercise-engine` | `flash` | Mapeamento `free-exercise-db`, `body-highlighter`, 21 figuras animadas SVG e seed exato A/B. |
| `@subagent-qa-tester` | `flash` | Testes Jest de domínio/sync, fluxos Maestro Android, `tsc --noEmit` e auditoria WCAG/óptica. |
| `browser` (Setup Cloud) | `flash` | Padrão nativo para automação assistida (GitHub, Supabase, Expo/EAS, Firebase FCM). |
