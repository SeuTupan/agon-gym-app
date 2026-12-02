# Bíblia de Design System & Direção de Arte — AGÔN (*Odisseia Litográfica*)

> **Escopo:** Documento canônico de identidade visual, tokens de tema duplo, matriz WCAG AA verificada, tipografia, equilíbrio óptico, curvatura concêntrica, Gestalt e pipeline de arte/Skia/gravuras para o app Android nativo **AGÔN** (React Native + Expo SDK + New Architecture/Fabric + Reanimated 4 + Skia + Lucide).
> **Fontes normativas:** [mobile-design-taste-antislop](../.agents/skills/mobile-design-taste-antislop/SKILL.md), [odyssey-asset-art-pipeline](../.agents/skills/odyssey-asset-art-pipeline/SKILL.md), [native-motion-craft](../.agents/skills/native-motion-craft/SKILL.md) e [treino_anterior_e_posterior.md](../assets/references/treino_anterior_e_posterior.md).

---

## 1. Auditoria Visual das 8 Referências (`ref_01`–`ref_08`)

As 8 imagens em `assets/references/` formam o cânone estético **Odisseia Litográfica**: gravura clássica mediterrânea em tinta nanquim e mármore travertino iluminada por azul cobalto do Egeu e toques raros de vermelhão de tocha. **É terminantemente proibido** misturar essas referências com fotos genéricas de academia, gradientes neon, *glassmorphism* borrado ou renders 3D brilhantes.

| Arquivo | Sujeito Inspecionado | Paleta Dominante | Tratamento Gráfico (Tinta / Hachura / Retícula) | Âncora Emocional | Atribuição Exata no Produto (Tela / Componente) |
|---|---|---|---|---|---|
| `ref_01.jpg` | Hoplita de perfil à direita com elmo coríntio negro, manoplas escuras e manto creme com faixa de meandro grego (*greek key*) azul; ao fundo, torre costeira sobre falésia calcária, mar Egeu com três trirremes e flores brancas/vermelhas na base. | Azul cobalto saturado (céu/mar), travertino creme (manto/falésia/torre), preto nanquim (armadura/sombras), verde-oliva (folhagem), toques mínimos de vermelho nas flores. | Litografia em linha clara de alto contraste com hachura orgânica e granulação sutil de papel impresso no céu azul. | Vigilância estoica, serenidade estratégica e preparo antes do combate físico. | **Header editorial do Perfil do Atleta** e **Tela de Boas-vindas / Hero principal**, usando a metade esquerda de mar e céu como área negativa para tipografia e o hoplita ancorado à direita. |
| `ref_02.jpg` | Torre de vigia em pedra rústica clara no topo de rochedo em sombra sólida escalonada; no topo, braseiro com chama alta em laranja/âmbar ao lado de vigia encapuzado em azul; segundo farol distante à direita sob céu crepuscular azul-índigo com linha rosada/âmbar no horizonte. | Azul crepuscular/índigo texturizado, laranja-vermelhão de chama (`#D9481E`/`#F97316`), âmbar incandescente, pedra calcária e silhueta preta absoluta (`#0A0D14`). | Retícula quadriculada fina (*dithered mosaic grain*) no céu crepuscular contrastando com massas pretas chapadas e traço gravado vivo no fogo. | Constância noturna, vigília ativa e dever ininterrupto (*"a chama permanece acesa"*). Base conceitual do tema escuro *Vigília na Torre*. | **Símbolo Central da Ofensiva / Streak Semanal** (Hero card da Ofensiva e banner de meta semanal) em 3 estados:<br>1. **Chama Ativa:** braseiro aceso em `accent.torch` (`4/4` ou ritmo no prazo).<br>2. **Âmbar em Risco:** chama reduzida/alerta no último dia útil ou escudo pendente.<br>3. **Crepúsculo Frio / Extinta:** braseiro sem chama sobre torre crepuscular fria. |
| `ref_03.jpg` | Guerreiro sentado de perfil com elmo coríntio branco esculpido, manopla segurando espada vertical escura, manto branco com barra e ornamentos florais em cobalto; pilastra azul com arabescos à esquerda e leão de mármore com olhos âmbar sobre pedestal à direita. | Mármore/creme claro dominante, azul cobalto heráldico, preto nanquim profundo nos vãos e lâmina, mínimo ponto âmbar no olho do leão. | Xilogravura / calcografia clássica de linhas finas paralelas e hachura cruzada (*cross-hatching*) em tecidos, crina e relevos. | Honra conquistada pelo rigor, nobreza atlética e consagração de marco histórico. | **Modal / Tela de Recorde Pessoal (PR Desbloqueado)** e **Banner de Honra do Perfil** (emblemas de marca histórica de carga, placas, `e1RM` e volume de série). |
| `ref_04.jpg` | Hoplita em armadura escura, capa cobalto esvoaçante, túnica branca e lança, montando cavalo negro empinado diante da base canelada de uma coluna dórica de mármore; céu cobalto pleno e amplo à direita; único ponto vermelho no freio do cavalo. | Azul cobalto pleno (céu/capa), preto nanquim denso (cavalo/armadura), mármore travertino (coluna/solo), micro-ponto vermelho. | Gravura em nanquim de altíssimo contraste com caneluras verticais rítmicas na coluna e hachura muscular densa no cavalo negro. | Ímpeto competitivo, liderança e disputa fraterna na arena comum. | **Header do Pódio da Ágora (Ranking)** e **Brasão de Leaderboard** (área negativa cobalto à direita reservada para posição, pontuação semanal e delta de colocação). |
| `ref_05.jpg` | Caminho sinuoso de terra clara atravessando prados verdes e dois lagos cobalto até colina murada e monumental torre-arco de pedra sob céu cobalto com grande cúmulo branco à esquerda; pequeno hoplita no canto inferior direito rodeado por papoulas vermelhas. | Azul cobalto (céu/lagos/manto), verde prado/oliva, travertino (caminho/torre), branco creme (nuvem), vermelho vivo pontuado nas papoulas. | Litografia panorâmica narrativa com hachura texturizada em nuvens, encosta e alvenaria, criando forte profundidade do primeiro plano ao ápice. | Jornada contínua, paciência construtiva e ascensão rumo a metas de longo prazo. | **Header da Crônica (Progresso, Jornada & Metas)** e **Visão de Consistência / Ciclos de Carga** ao longo das semanas. |
| `ref_06.jpg` | Cavaleiro alado montado em postura ascendente, isolado sobre fundo branco puro e composto exclusivamente por retícula/pontilhismo azul. *(Contém marca d'água `@dmclogs` no canto inferior direito do arquivo-fonte — proibida em produção.)* | Monocromático azul cobalto/ardósia sobre fundo branco/papel limpo (invertido ou tintado em cobalto/creme no tema escuro). | *Dithering* / retícula de meio-tom (*halftone dot matrix*) geométrica de alta legibilidade mesmo em escala reduzida. | Emblema heráldico, selo leve de conquista e pausa contemplativa. | **Selos de Conquista / Badges**, **Empty States** (lista vazia, busca sem retorno) e **silhueta heráldica de marca d'água em Share Cards 9:16**, sempre via ativo limpo sem marca d'água em `assets/art/seal_winged_rider_halftone.png`. |
| `ref_07.jpg` | Cúmulos monumentais de nuvens brancas em contra-plongée contra céu azul cobalto luminoso, construídos integralmente por retícula pontilhada e hachura diagonal. | Azul cobalto luminoso (`#1D56D8` / `#0D3B9E`) e branco/mármore claro (`#FBF9F4` / `#F4F0E6`). | *Ben-Day halftone* serigráfico e hachura diagonal controlada por densidade de pontos, sem bordas suaves digitais. | Clareza diurna, amplitude respiratória pós-sessão e leveza editorial. | **Headers Hero do Tema Claro (*Mármore & Egeu*)**, **Banners de Resumo Semanal / Ofensiva** e referência direta para o shader sutil de *Ben-Day halftone* no Skia. |
| `ref_08.png` | Mockup web da marca *Metricra* (logo, colunas "Navigation", "Solutions", "Resources", "Company" e ícones sociais Instagram/LinkedIn/X) sobre litografia costeira azul-sobre-creme com barco, montanhas e santuário de cúpula e campanário sobre falésia à direita. | Papel creme/travertino envelhecido (`#F4F0E6`) com tinta azul mediterrânea em gradação tonal delicada. | Gravura arquitetônica e costeira de traço fino (*fine-line etching*), densa na linha da costa inferior e arejada no céu superior. | Atmosfera mediterrânea silenciosa que sustenta dados sem competir com a leitura. | **ESTRITAMENTE APENAS BACKGROUND (BACKGROUND ONLY).** Excluir e descartar **100%** da UI e textos da *Metricra* (logo, cabeçalhos, links de rodapé e ícones sociais). Nunca importar `ref_08.png` no bundle; substituir em produção pelo ativo limpo **`assets/art/bg_coastal_lithograph.png`** em baixa opacidade (`8%–14%` claro / `6%–10%` escuro) atrás da **Crônica do Treino**, **Login / Boas-vindas** e **Share Cards 9:16**. |

> [!CAUTION]
> **Regra Inviolável sobre `ref_08.png` e `ref_06.jpg`:**
> 1. `ref_08.png` existe no repositório **exclusivamente** como referência da gravura costeira de fundo. Qualquer componente, build ou share card que exiba fragmentos do rodapé *Metricra* ("Navigation", "Solutions", "Resources", "Company", ícones sociais) é considerado falha bloqueante de QA. O app consome somente `assets/art/bg_coastal_lithograph.png` limpo.
> 2. `ref_06.jpg` contém marca d'água `@dmclogs` no arquivo de referência; o app consome somente a derivação limpa `assets/art/seal_winged_rider_halftone.png`.

---

## 2. Arquitetura de Tokens em 3 Camadas (`primitive → semantic → component`)

Todos os tokens residem exclusivamente em `src/theme/tokens.ts`. **Nenhum componente em `src/features/` ou `src/components/` pode conter hexadecimais ou `rgba(...)` hardcoded.**

### 2.1 Camada 1 — `primitive` (Paleta Bruta Sem Semântica de UI)

```ts
export const primitive = {
  marble: {
    50: '#FBF9F4',   // Mármore polido / superfície clara
    100: '#F4F0E6',  // Mármore travertino / canvas diurno (nunca #FFFFFF full-screen)
    200: '#EAE3D5',  // Travertino sulcado / superfície sutil
  },
  vigil: {
    950: '#0A0D14',  // Noite mediterrânea OLED-friendly / canvas noturno (nunca #000000)
    900: '#121722',  // Pedra da torre na vigília / superfície noturna
    850: '#1A2130',  // Patamar elevado da torre / superfície elevada noturna
  },
  ink: {
    950: '#111318',  // Nanquim sólido (texto primário claro)
    700: '#4A505C',  // Ardósia média (texto secundário claro)
    500: '#7C828E',  // Grafite atenuado (muted claro)
    50: '#F3EFE6',   // Pergaminho claro (texto primário escuro)
    300: '#9BA5B8',  // Névoa prateada (texto secundário escuro)
    550: '#636E82',  // Cinza crepuscular (muted escuro)
  },
  cobalt: {
    700: '#0D3B9E',  // Cobalto Egeu (brand claro)
    600: '#1D56D8',  // Cobalto vivo (brand bright claro)
    500: '#3B82F6',  // Cobalto vigília (brand escuro)
    900: '#1E3A8A',  // Cobalto profundo (fill/superfície escura)
  },
  torch: {
    600: '#D9481E',  // Vermelhão de tocha (accent claro)
    500: '#F97316',  // Chama viva (accent escuro)
  },
  laurel: {
    700: '#2F6B48',  // Louro / oliva (accent claro)
    400: '#34D399',  // Louro luminoso (accent escuro)
  },
  hairline: {
    darkOnLight: 'rgba(17, 19, 24, 0.10)',
    lightOnDark: 'rgba(243, 239, 230, 0.09)',
  },
  overlay: {
    lightCobaltTint: 'rgba(13, 59, 158, 0.10)',
    lightTorchTint: 'rgba(217, 72, 30, 0.12)',
    lightLaurelTint: 'rgba(47, 107, 72, 0.12)',
    darkCobaltTint: 'rgba(59, 130, 246, 0.16)',
    darkTorchTint: 'rgba(249, 115, 22, 0.16)',
    darkLaurelTint: 'rgba(52, 211, 153, 0.16)',
  },
} as const;
```

### 2.2 Camada 2 — `semantic` (Contrato Dual-Theme)

#### Tema Claro — *Mármore & Egeu* (Padrão Diurno / Editorial)

| Token Semântico | Valor Exato | Origem `primitive` | Papel Estrito |
|---|---|---|---|
| `bg.canvas` | `#F4F0E6` | `marble.100` | Fundo raiz de todas as telas (mármore travertino; proibido `#FFFFFF` em tela cheia) |
| `bg.surface` | `#FBF9F4` | `marble.50` | Cards principais, folhas e blocos de exercício elevados sobre o canvas |
| `bg.surfaceSubtle` | `#EAE3D5` | `marble.200` | Faixas secundárias, campos numéricos, header de tabela e estado inativo |
| `bg.surfaceElevated` | `#FBF9F4` | `marble.50` | Alias tipado p/ modais/sheets no tema claro (mantém contrato único com tema escuro) |
| `ink.primary` | `#111318` | `ink.950` | Títulos, nomes de exercício, cargas, reps e texto principal |
| `ink.secondary` | `#4A505C` | `ink.700` | Subtítulos, histórico `"ANTERIOR"`, notas de execução, labels pequenos legíveis |
| `ink.muted` | `#7C828E` | `ink.500` | **Restrito:** metadados não críticos, ícones secundários e texto `>=18pt` (`>=14pt bold`) |
| `brand.cobalt` | `#0D3B9E` | `cobalt.700` | CTA primário, destaque de músculo alvo, tab ativa, foco e links essenciais |
| `brand.cobaltBright` | `#1D56D8` | `cobalt.600` | Estado *pressed* de CTA cobalto, curvas de progresso e realces iluminados |
| `brand.cobaltSurface` | `#0D3B9E` | `cobalt.700` | Fill sólido de botões primários (com texto `ink.onBrand`) |
| `accent.torch` | `#D9481E` | `torch.600` | **Uso exclusivo:** Ofensiva/Streak ativa, PR desbloqueado, alerta `0 RIR` |
| `accent.laurel` | `#2F6B48` | `laurel.700` | Série concluída (`✓`), progressão positiva (`+1 placa / +2 kg`) |
| `border.hairline` | `rgba(17, 19, 24, 0.10)` | `hairline.darkOnLight` | Contorno `1px` estrutural (substitui sombras borradas) |
| `ink.onBrand` | `#FBF9F4` | `marble.50` | Texto/ícone sobre `brand.cobalt`, `brand.cobaltBright` e `accent.laurel` |
| `ink.onTorchLarge` | `#FBF9F4` | `marble.50` | Apenas ícones e texto `>=14pt bold` / `>=18pt` sobre `#D9481E` |
| `tint.cobalt` | `rgba(13, 59, 158, 0.10)` | `overlay.lightCobaltTint` | Fundo suave de indicador ativo e pills cobalto |
| `tint.torch` | `rgba(217, 72, 30, 0.12)` | `overlay.lightTorchTint` | Fundo suave de badges `PR` / `0 RIR` (combinado com texto `ink.primary`) |
| `tint.laurel` | `rgba(47, 107, 72, 0.12)` | `overlay.lightLaurelTint` | Flash/fundo suave de linha concluída e progressão |

#### Tema Escuro — *Vigília na Torre* (Noturno / OLED-Friendly)

| Token Semântico | Valor Exato | Origem `primitive` | Papel Estrito |
|---|---|---|---|
| `bg.canvas` | `#0A0D14` | `vigil.950` | Fundo raiz noturno (noite mediterrânea; proibido `#000000` chapado com neon) |
| `bg.surface` | `#121722` | `vigil.900` | Cards principais e containers de exercício |
| `bg.surfaceElevated` | `#1A2130` | `vigil.850` | Modais, bottom sheets, pills flutuantes, inputs e chips elevados |
| `bg.surfaceSubtle` | `#1A2130` | `vigil.850` | Alias tipado p/ degrau secundário no tema escuro |
| `ink.primary` | `#F3EFE6` | `ink.50` | Títulos, nomes de exercício, cargas, reps e texto principal |
| `ink.secondary` | `#9BA5B8` | `ink.300` | Subtítulos, histórico `"ANTERIOR"`, notas e micro-labels que exigem AA |
| `ink.muted` | `#636E82` | `ink.550` | **Restrito:** metadados não críticos, ícones secundários e texto `>=18pt` (`>=14pt bold`) |
| `brand.cobalt` | `#3B82F6` | `cobalt.500` | Ícones ativos, músculo alvo, arcos de descanso, borda de foco e links em `canvas`/`surface` |
| `brand.cobaltDeep` | `#1E3A8A` | `cobalt.900` | **Exclusivamente fill/superfície** (botões profundos, pills selecionados, trilhas) — nunca texto |
| `brand.cobaltSurface` | `#1E3A8A` | `cobalt.900` | Fill sólido preferencial de botões com texto `#F3EFE6` (`9.03:1`), ou `#3B82F6` com texto `#0A0D14` (`5.28:1`) |
| `accent.torch` | `#F97316` | `torch.500` | **Uso exclusivo:** Ofensiva/Streak ativa, PR desbloqueado, alerta `0 RIR` |
| `accent.laurel` | `#34D399` | `laurel.400` | Série concluída (`✓`), progressão positiva (`+1 placa / +2 kg`) |
| `border.hairline` | `rgba(243, 239, 230, 0.09)` | `hairline.lightOnDark` | Contorno `1px` estrutural de separação entre degraus tonais |
| `ink.onBrand` | `#0A0D14` | `vigil.950` | Texto/ícone obrigatório sobre preenchimento sólido `#3B82F6`, `#F97316` ou `#34D399` |
| `ink.onBrandDeep` | `#F3EFE6` | `ink.50` | Texto/ícone obrigatório sobre `brand.cobaltDeep` (`#1E3A8A`) |
| `tint.cobalt` | `rgba(59, 130, 246, 0.16)` | `overlay.darkCobaltTint` | Fundo suave de indicador ativo e pills cobalto (combinado com texto `ink.primary`) |
| `tint.torch` | `rgba(249, 115, 22, 0.16)` | `overlay.darkTorchTint` | Fundo suave de badges `PR` / `0 RIR` |
| `tint.laurel` | `rgba(52, 211, 153, 0.16)` | `overlay.darkLaurelTint` | Flash/fundo suave de linha concluída e progressão |

### 2.3 Camada 3 — `component` (Tokens Mapeados por Componente)

Nenhum componente lê cores primitivas; ele consome a camada `component` ou `semantic`:

```ts
export const createComponentTokens = (s: SemanticTheme) => ({
  screen: {
    background: s.bg.canvas,
    horizontalPadding: 16,
  },
  card: {
    defaultBg: s.bg.surface,
    subtleBg: s.bg.surfaceSubtle,
    elevatedBg: s.bg.surfaceElevated,
    border: s.border.hairline,
    borderWidth: 1,
    radius: 20,
    padding: 12,
    innerRadius: 8, // max(4, 20 - 12)
  },
  exerciseCard: {
    bg: s.bg.surface,
    border: s.border.hairline,
    radius: 20,
    padding: 12,
    noteBg: s.bg.surfaceSubtle,
    noteText: s.ink.secondary,
  },
  setRow: {
    defaultBg: 'transparent',
    completedBg: s.tint.laurel,       // rgba(47,107,72,0.12) light | rgba(52,211,153,0.16) dark
    warmupBadgeBg: s.bg.surfaceSubtle,
    warmupBadgeText: s.ink.secondary,
    checkFillDone: s.accent.laurel,
    checkIconDone: s.ink.onBrand,       // #FBF9F4 light | #0A0D14 dark
    checkBorderIdle: s.ink.secondary, // >=3:1 não-textual (nunca usar hairline aqui)
    inputBg: s.bg.surfaceSubtle,
    inputFocusBorder: s.brand.cobalt, // >=3:1
    radius: 12,
    padding: 4,
    innerRadius: 8, // max(4, 12 - 4)
  },
  button: {
    primaryBg: s.mode === 'light' ? s.brand.cobalt : s.brand.cobaltDeep,
    primaryPressedBg: s.mode === 'light' ? s.brand.cobaltBright : s.brand.cobalt,
    primaryText: s.mode === 'light' ? s.ink.onBrand : s.ink.onBrandDeep, // #FBF9F4 light | #F3EFE6 dark
    primaryPressedText: s.ink.onBrand,                                   // #FBF9F4 light | #0A0D14 dark
    secondaryBg: s.bg.surface,
    secondaryBorder: s.ink.secondary,
    secondaryText: s.ink.primary,
    minHeight: 48,
    radius: 12,
  },
  badge: {
    cobaltBg: s.tint.cobalt,
    cobaltIcon: s.brand.cobalt,
    cobaltText: s.mode === 'light' ? s.brand.cobalt : s.ink.primary, // 7.86:1 light | 12.81:1 dark
    torchBg: s.tint.torch,
    torchIcon: s.accent.torch,
    torchText: s.mode === 'light' ? s.ink.primary : s.accent.torch,   // 15.08:1 light | 5.14:1 dark
    laurelBg: s.tint.laurel,
    laurelIcon: s.accent.laurel,
    laurelText: s.accent.laurel,                                      // 5.08:1 light | 6.83:1 dark
  },
  tabBar: {
    bg: s.bg.surfaceElevated,
    border: s.border.hairline,
    activeIndicatorBg: s.tint.cobalt,
    activeIcon: s.brand.cobalt,
    activeLabel: s.mode === 'light' ? s.brand.cobalt : s.ink.primary,
    inactiveIcon: s.ink.secondary,
    inactiveLabel: s.ink.secondary,
    radius: 28,
    padding: 6,
    innerRadius: 22, // max(4, 28 - 6)
  },
  restPill: {
    bg: s.bg.surfaceElevated,
    border: s.brand.cobalt,
    arcTrack: s.border.hairline,
    arcActive: s.brand.cobalt,
    arcWarning: s.accent.torch,
    text: s.ink.primary,
    radius: 24,
    padding: 6,
    innerRadius: 18, // max(4, 24 - 6)
  },
  sheet: {
    bg: s.bg.surfaceElevated,
    border: s.border.hairline,
    handle: s.ink.muted,
    topRadius: 28,
    padding: 16,
    innerRadius: 12, // max(4, 28 - 16)
  },
});
```

---

## 3. Matriz de Contraste WCAG AA (Verificada)

Todos os índices abaixo foram calculados matematicamente segundo a fórmula de luminância relativa **WCAG 2.1** (`L = 0.2126·R + 0.7152·G + 0.0722·B`), incluindo composição alfa real para fundos tintados e `border.hairline`.

- **Meta Texto Normal (`<18pt` / `<14pt bold`):** `>= 4.50:1` (**AA**), `>= 7.00:1` (**AAA**).
- **Meta Texto Grande (`>=18pt` ou `>=14pt bold`) e Ícones/Controles de UI (WCAG 1.4.11):** `>= 3.00:1`.

### 3.1 Tema Claro — *Mármore & Egeu* (Foreground sobre Superfícies)

| Token Foreground | Hex | Sobre `bg.canvas` (`#F4F0E6`) | Sobre `bg.surface` (`#FBF9F4`) | Sobre `bg.surfaceSubtle` (`#EAE3D5`) | Veredito WCAG & Regra de Uso |
|---|---|---|---|---|---|
| `ink.primary` | `#111318` | **16.33:1** (AAA) | **17.66:1** (AAA) | **14.55:1** (AAA) | Aprovado irrestrito para qualquer tamanho de texto e ícone. |
| `ink.secondary` | `#4A505C` | **7.12:1** (AAA) | **7.70:1** (AAA) | **6.34:1** (AA) | Aprovado irrestrito; padrão obrigatório para rótulos pequenos (`11–13dp`), placeholders e notas. |
| `ink.muted` | `#7C828E` | **3.39:1** (Falha AA texto normal) | **3.67:1** (Falha AA texto normal) | **3.02:1** (Limite 3:1) | **ALERTA:** Proibido para texto normal `<18pt` crítico. Usar **exclusivamente** para metadados não críticos, texto `>=18pt` (`>=14pt bold`) ou ícones decorativos/secundários. |
| `brand.cobalt` | `#0D3B9E` | **8.64:1** (AAA) | **9.34:1** (AAA) | **7.70:1** (AAA) | Aprovado irrestrito (AAA) para texto, links, ícones e músculos primários. |
| `brand.cobaltBright` | `#1D56D8` | **5.47:1** (AA) | **5.91:1** (AA) | **4.87:1** (AA) | Aprovado (AA) em todas as superfícies claras. |
| `accent.torch` | `#D9481E` | **3.77:1** (Falha AA texto normal) | **4.08:1** (Falha AA texto normal) | **3.36:1** (Passa 3:1 UI/Grande) | **ALERTA:** Passa `>=3.0:1` para ícones de chama, traços, bordas e títulos/números `>=18pt` (`>=14pt bold`), **mas falha `4.5:1` em texto corrido `<14pt`**. Em badges `11–12dp` (`PR`, `0 RIR`), usar fundo tintado + ícone `#D9481E` + texto `#111318` (`15.08:1`). |
| `accent.laurel` | `#2F6B48` | **5.56:1** (AA) | **6.02:1** (AA) | **4.96:1** (AA) | Aprovado (AA) em todas as superfícies claras para texto e ícones de progresso/conclusão. |
| `border.hairline` | `rgba(17,19,24,0.10)` | **1.23:1** | **1.23:1** | **1.22:1** | Separação estrutural passiva apenas. Controles interativos (checkbox idle, input focado) devem usar borda `ink.secondary` (`>=6.34:1`) ou `brand.cobalt` (`>=7.70:1`). |

### 3.2 Tema Escuro — *Vigília na Torre* (Foreground sobre Superfícies)

| Token Foreground | Hex | Sobre `bg.canvas` (`#0A0D14`) | Sobre `bg.surface` (`#121722`) | Sobre `bg.surfaceElevated` (`#1A2130`) | Veredito WCAG & Regra de Uso |
|---|---|---|---|---|---|
| `ink.primary` | `#F3EFE6` | **16.94:1** (AAA) | **15.62:1** (AAA) | **14.03:1** (AAA) | Aprovado irrestrito para qualquer tamanho de texto e ícone. |
| `ink.secondary` | `#9BA5B8` | **7.84:1** (AAA) | **7.23:1** (AAA) | **6.49:1** (AA) | Aprovado irrestrito; padrão obrigatório para rótulos pequenos legíveis e histórico. |
| `ink.muted` | `#636E82` | **3.78:1** (Falha AA texto normal) | **3.49:1** (Falha AA texto normal) | **3.13:1** (Passa 3:1 UI/Grande) | **ALERTA:** Proibido para texto normal `<18pt` essencial, placeholders ou rótulos de erro. Usar **apenas** em metadados não críticos, ícones de apoio ou texto `>=18pt` (`>=14pt bold`). |
| `brand.cobalt` | `#3B82F6` | **5.28:1** (AA) | **4.87:1** (AA) | **4.38:1** (Passa 3:1 UI/Grande) | **ALERTA PARCIAL:** AA em `canvas` e `surface`; sobre `bg.surfaceElevated` (`#1A2130`) fica em `4.38:1` — usar apenas em ícones, bordas de foco ou texto `>=14pt bold` / `>=18pt`. Para texto pequeno ativo sobre superfície elevada/tintada, usar `ink.primary (#F3EFE6)`. |
| `brand.cobaltDeep` | `#1E3A8A` | **1.88:1** (Falha total) | **1.73:1** (Falha total) | **1.55:1** (Falha total) | **PROIBIDO como texto ou ícone sobre superfícies escuras.** Uso exclusivo como fill/background com texto `#F3EFE6` (`9.03:1`). |
| `accent.torch` | `#F97316` | **6.93:1** (AA) | **6.40:1** (AA) | **5.74:1** (AA) | Aprovado (AA) sobre todas as superfícies escuras para texto, badges e ícones. |
| `accent.laurel` | `#34D399` | **10.11:1** (AAA) | **9.33:1** (AAA) | **8.38:1** (AAA) | Aprovado irrestrito (AAA) em todas as superfícies escuras. |
| `border.hairline` | `rgba(243,239,230,0.09)` | **1.21:1** | **1.25:1** | **1.28:1** | Separação estrutural passiva apenas. Controles interativos devem usar `ink.secondary` ou `brand.cobalt`. |

### 3.3 Texto sobre Preenchimentos Sólidos e Badges Tintados (Light & Dark)

| Tema | Fundo (Fill / Pill Tintado) | Texto / Ícone Aplicado | Razão Verificada | Veredito |
|---|---|---|---|---|
| **Claro** | `brand.cobalt` (`#0D3B9E`) | `#FBF9F4` (`marble.50`) | **9.34:1** | **AAA** (Botão primário padrão) |
| **Claro** | `brand.cobaltBright` (`#1D56D8`) | `#FBF9F4` (`marble.50`) | **5.91:1** | **AA** (Botão primário pressed) |
| **Claro** | `accent.laurel` (`#2F6B48`) | `#FBF9F4` (`marble.50`) | **6.02:1** | **AA** (Check de série concluída) |
| **Claro** | `accent.torch` (`#D9481E`) | `#FBF9F4` (`4.08:1`) / `#111318` (`4.33:1`) | **4.08:1 / 4.33:1** | **Somente ícones ou texto `>=14pt bold`/`>=18pt`** (nunca pill `11dp` sólido) |
| **Claro** | `overlay.lightTorchTint` (`12%` sobre `#FBF9F4`) | `#111318` texto / `#D9481E` ícone | **15.08:1** (texto) / **3.48:1** (ícone) | **AAA + 3:1 UI** (Padrão para badges `PR` e `0 RIR`) |
| **Claro** | `overlay.lightCobaltTint` (`10%` sobre `#FBF9F4`) | `#0D3B9E` | **7.86:1** | **AAA** |
| **Claro** | `overlay.lightLaurelTint` (`12%` sobre `#FBF9F4`) | `#2F6B48` | **5.08:1** | **AA** |
| **Escuro** | `brand.cobaltDeep` (`#1E3A8A`) | `#F3EFE6` (`ink.50`) | **9.03:1** | **AAA** (Botão primário padrão no tema escuro) |
| **Escuro** | `brand.cobalt` (`#3B82F6`) | `#0A0D14` (`vigil.950`) | **5.28:1** | **AA** (**Proibido `#F3EFE6` sobre `#3B82F6`**: dá apenas `3.21:1`!) |
| **Escuro** | `accent.torch` (`#F97316`) | `#0A0D14` (`vigil.950`) | **6.93:1** | **AA** (**Proibido `#F3EFE6` sobre `#F97316`**: dá apenas `2.44:1`!) |
| **Escuro** | `accent.laurel` (`#34D399`) | `#0A0D14` (`vigil.950`) | **10.11:1** | **AAA** (**Proibido `#F3EFE6` sobre `#34D399`**: dá apenas `1.68:1`!) |
| **Escuro** | `overlay.darkCobaltTint` (`16%` sobre `#121722`) | `#F3EFE6` texto / `#3B82F6` ícone | **12.81:1** (texto) / **4.00:1** (ícone) | **AAA + 3:1 UI** |
| **Escuro** | `overlay.darkTorchTint` (`16%` sobre `#121722`) | `#F97316` | **5.14:1** | **AA** |
| **Escuro** | `overlay.darkLaurelTint` (`16%` sobre `#121722`) | `#34D399` | **6.83:1** | **AA** |

> [!IMPORTANT]
> **WCAG 1.4.1 (Cor não é sinal único):** Estados críticos durante o treino (`W` aquecimento, `✓` série concluída, `0 RIR`, `PR`, `↑ Pronto para subir`) **sempre** combinam cor semântica + ícone `lucide-react-native` ou prefixo textual explícito + variação de borda/peso tipográfico.

---

## 4. Tipografia, Peso Óptico, Curvatura Concêntrica & Gestalt

### 4.1 Escala Tipográfica Canônica

Três famílias tipográficas carregadas nativamente (`expo-font` / build nativo):
1. **`Cormorant Garamond`** (`SemiBold 600`, `Bold 700`): Títulos monumentais de tela, cabeçalhos editoriais sobre arte, celebrações de PR e Share Cards (`tracking: -0.02em`). Uso contido — nunca em tabelas de treino ou botões de ação rápida.
2. **`Plus Jakarta Sans`** (`Regular 400`, `Medium 500`, `SemiBold 600`, `Bold 700`): Toda a UI funcional, nomes de exercício, notas de execução, labels e navegação. Corpo mínimo funcional `14–16dp`; **nunca** texto corrido abaixo de `12dp`.
3. **`JetBrains Mono`** (`Medium 500`, `SemiBold 600`, `Bold 700`): Cargas (`kg` / `lb` / `placas` em passos de `0.5`), repetições, `e1RM`, tonelagem, cronômetros, pílula de descanso e posições da Ágora. **`fontVariant: ['tabular-nums']` é obrigatório** em todo número dinâmico ou alinhado em coluna.

| Token Tipográfico | Família | Tamanho (`dp`) | Line Height (`dp`) | Peso | Letter Spacing | `tabular-nums` | Uso Canônico |
|---|---|---|---|---|---|---|---|
| `display.monument` | `Cormorant Garamond` | `36` | `40` | `700` | `-0.72` (`-0.02em`) | Não | Título hero de Crônica, Boas-vindas, PR desbloqueado, Share Card 9:16 |
| `display.title` | `Cormorant Garamond` | `28` | `32` | `600` | `-0.56` (`-0.02em`) | Não | Cabeçalho principal de telas (`Treino`, `Ágora`, `Crônica`, `Perfil`) |
| `display.section` | `Cormorant Garamond` | `22` | `26` | `600` | `-0.44` (`-0.02em`) | Não | Sub-seções editoriais e títulos de sheet/modal |
| `ui.title` | `Plus Jakarta Sans` | `18` | `24` | `700` | `-0.18` | Opcional | Nome do exercício no `ExerciseCard`, títulos de modal operacional |
| `ui.bodyStrong` | `Plus Jakarta Sans` | `16` | `22` | `600` | `0` | Opcional | Botões primários (`minHeight: 48dp`), itens de lista prioritários |
| `ui.body` | `Plus Jakarta Sans` | `15` | `21` | `400` | `0` | Opcional | Notas do treino, descrições e mensagens de feedback |
| `ui.meta` | `Plus Jakarta Sans` | `13` | `18` | `500` | `0.1` | Se numérico | Histórico `"ANTERIOR"`, texto secundário legível em `ink.secondary` |
| `ui.eyebrow` | `Plus Jakarta Sans` | `11` | `14` | `600` | `1.1` (`0.9–1.2`) | Não | Micro-rótulos em caixa alta (`TREINO A · ANTERIOR`, `SÉRIE`, `KG`, `REPS`) |
| `mono.heroStat` | `JetBrains Mono` | `28` | `32` | `700` | `-0.5` | **Sim (Obrigatório)** | Tonelagem total, streak `4/4`, cronômetro hero de sessão, `e1RM` PR |
| `mono.input` | `JetBrains Mono` | `16` | `20` | `600` | `0` | **Sim (Obrigatório)** | Inputs de carga/placa e repetições dentro da `SetRow` e `RestPill` |
| `mono.compact` | `JetBrains Mono` | `13` | `18` | `500` | `0` | **Sim (Obrigatório)** | Coluna `ANTERIOR` (`60 × 6`), badges de série `W` / `1` / `2`, deltas `%` |

### 4.2 Regras de Equilíbrio Óptico (*Optical > Mathematical Alignment*)

1. **Compensação de glifos assimétricos (`+1.5dp` a `+2dp`):** Ícones triangulares ou direcionais como `Play` dentro de botões circulares ou quadrados (`Iniciar Treino`, retomar timer) possuem maior massa visual à esquerda. Aplicar `transform: [{ translateX: 1.5 }]` (ou `+2dp` em botões `>= 56dp`) para centragem óptica real.
2. **Alinhamento óptico de margem em serifas (`Cormorant Garamond`):** Títulos grandes (`28–36dp`) em serifa clássica recuam visualmente por causa do *sidebearing* esquerdo das hastes e serifas (`A`, `T`, `V`, `C`, `O`). Aplicar `marginLeft: -1.5` quando alinhados acima de parágrafos ou rótulos `Plus Jakarta Sans` para que a borda esquerda leia perfeitamente aprumada.
3. **Micro-rótulos em caixa alta (`11–12dp`):** Sempre usar `fontWeight: '600'`, `textTransform: 'uppercase'`, `letterSpacing` entre `0.9` e `1.2`, e cor `ink.secondary` (nunca `ink.muted` se o rótulo for funcional). Como letras maiúsculas não usam descendentes, compensar `paddingBottom` com `-1dp` se parecerem deslocadas para cima dentro de pills de altura compacta.
4. **Estabilidade numérica (`tabular-nums` + largura mínima):** Em cronômetros (`MM:SS`), `RollingNumberTicker` e células de placa (`12.5`), combinar `fontVariant: ['tabular-nums']` com `minWidth` por coluna (`SetRow`) para impedir qualquer tremor horizontal durante a contagem segundo a segundo.

### 4.3 Lei da Curvatura Concêntrica (`R_inner = max(4, R_outer - padding)`)

Todo componente aninhado dentro de um container arredondado **deve** calcular seu raio pelo helper único `concentricRadius(outerRadius, padding)`:

```ts
export const concentricRadius = (outerRadius: number, padding: number): number =>
  Math.max(4, outerRadius - padding);
```

| Contexto / Container | `R_outer` (`dp`) | `padding` (`dp`) | `R_inner` Calculado (`dp`) | Elementos Internos Regidos |
|---|---|---|---|---|
| **Card Padrão / `ExerciseCard`** | `20` | `12` | **`8`** | Caixa de notas de execução, pills internos, botões compactos do card |
| **Card Editorial Espaçado** | `24` | `16` | **`8`** | Bloco de arte interna, botão primário dentro do card |
| **Card Compacto c/ Inputs Secos** | `20` | `16` | **`4`** | Campos numéricos retangulares crisp (`kg` / `reps`) |
| **Bottom Sheet (Folha Inferior)** | `28` (topo) | `16` | **`12`** | Sub-cards internos de filtro, opções de exercício ou descanso |
| **Sub-elemento dentro de Sheet (`12dp`)** | `12` | `8` | **`4`** | Chips de filtro ou botão interno dentro do card da folha |
| **Modal Editorial / PR Unlocked** | `24` | `16` | **`8`** | Moldura da litografia `ref_03` e par de botões de ação |
| **Barra de Tab Flutuante** | `28` | `6` | **`22`** | Indicador ativo da aba selecionada (`Treino`, `Ágora`, `Crônica`, `Perfil`) |
| **`ExpandableRestPill`** | `24` | `6` | **`18`** | Botões internos `-15s` / `+15s` / `Pular` e trilho do anel radial |
| **`SetRow` (Linha de Série)** | `12` | `4` | **`8`** | Checkbox de conclusão (`✓`), badge de série (`W`/`1`/`2`), campos internos |
| **Badge / Pill Externa** | `8` | `4` | **`4`** | Micro-indicador ou divisor interno |

### 4.4 Grid de Proximidade Gestalt, Elevação Hairline & Iconografia Única

- **Grid Base `4dp / 8dp` (Leis de Proximidade e Região Comum):**
  - Rótulo ↔ valor acoplado (`"e1RM"` → `"104 kg"`): **`2–4dp`**
  - Campos irmãos no mesmo grupo (`SetRow` colunas, chips horizontais): **`12dp`**
  - Blocos irmãos / cards de exercícios adjacentes na mesma rotina: **`16dp`**
  - Separação entre seções distintas da tela (`Header Hero` → `Resumo` → `Lista`): **`24–32dp`**
  - Margem lateral padrão de tela: **`16dp`** (`20dp` em telas editoriais como Crônica/Boas-vindas).
  - **Ergonomia de academia (uma mão):** Todos os alvos interativos têm área mínima **`>= 48×48dp`** (usando `hitSlop` generoso em botões visuais menores como `+0.5` / `-0.5` / check).
- **Modelo de Elevação por Degrau Tonal + Borda `1px` Hairline:**
  - Proibido usar sombras difusas e pesadas do Android (`elevation: 8+` ou `shadowRadius` largo). A hierarquia figura-fundo nasce do contraste entre superfícies (`#F4F0E6` → `#FBF9F4` ou `#0A0D14` → `#121722` → `#1A2130`) arrematadas por `1px` (`StyleSheet.hairlineWidth` / `1dp`) em `border.hairline`.
  - Exceção controlada apenas nos dois elementos verdadeiramente flutuantes sobre rolagem (`tabBar` e `ExpandableRestPill`): contorno nítido `1px` + sombra mínima apenas de ancoragem (`elevation: 2` / opacidade `<= 0.08` no claro; apenas borda nítida no escuro).
- **Família Única de Ícones (`lucide-react-native`):**
  - Uso exclusivo de **`lucide-react-native`** em todo o aplicativo.
  - Espessura de traço travada em **`strokeWidth={1.85}`** (dentro da faixa canônica `1.75–2px`) para harmonizar com a linha litográfica das gravuras e o peso `Medium/SemiBold` de `Plus Jakarta Sans`.
  - **Zero emojis** como ícones funcionais de interface (nunca usar 🔥, 🏆, 💪, ✅ em botões, tabs ou badges — usar `Flame`, `Trophy`, `Dumbbell`, `Check`, `Shield`, `ArrowUpRight`, `Timer`, `Play` do `lucide-react-native`).

---

## 5. Pipeline de Arte, Shaders Skia & Gravuras Animadas

### 5.1 Convenção de Ativos em `assets/art/` e Protocolo `image-generator`

As imagens originais em `assets/references/` servem como matrizes visuais. O bundle do aplicativo consome ativos limpos e otimizados em `assets/art/`:

| Arquivo de Produção (`assets/art/`) | Origem / Referência | Proporção | Uso no App |
|---|---|---|---|
| `bg_coastal_lithograph.png` | Derivado limpo de `ref_08.png` (**0% UI Metricra**) | `16:9` / `9:16` | Textura costeira em baixa opacidade atrás da Crônica do Treino, Login/Boas-vindas e Share Cards 9:16 |
| `hero_hoplite_coast.webp` | `ref_01.jpg` | `4:5` | Hero do Perfil do Atleta e Boas-vindas |
| `streak_watchtower_active.webp` | `ref_02.jpg` | `4:5` | Ofensiva ativa (braseiro em chamas) |
| `streak_watchtower_amber.webp` | Derivado de `ref_02.jpg` | `4:5` | Ofensiva em risco no último dia (brasa âmbar baixa) |
| `streak_watchtower_cold.webp` | Derivado de `ref_02.jpg` | `4:5` | Ofensiva apagada (torre fria sob crepúsculo) |
| `honor_warrior_lion.webp` | `ref_03.jpg` | `9:16` | Modal de PR desbloqueado e Banner de Honra |
| `agora_podium_rider.webp` | `ref_04.jpg` | `4:5` | Header do Pódio da Ágora |
| `chronicle_journey_tower.webp` | `ref_05.jpg` | `9:16` | Header da Crônica (Progresso & Jornada) |
| `seal_winged_rider_halftone.png` | Derivado limpo de `ref_06.jpg` (**sem `@dmclogs`**) | `1:1` | Selos, conquistas, empty states e marca d'água no Share Card |
| `hero_clouds_halftone.webp` | `ref_07.jpg` | `4:5` | Banner de resumo semanal e headers diurnos |

**Protocolo obrigatório para gerar/refinar qualquer peça via subagente nativo `image-generator`:**
1. **Subject & Composition (em inglês):** Um motivo clássico mediterrâneo único, com área negativa limpa reservada para overlay tipográfico.
2. **Medium & Technique:** Xilogravura/litografia em nanquim de alto contraste ou retícula *Ben-Day halftone* coerente com `ref_01`–`ref_07`.
3. **Exact Palette Lock:** Travertine `#F4F0E6`, ink `#111318`, Aegean cobalt `#0D3B9E`, torch vermilion `#D9481E` (pontual), olive `#2F6B48`.
4. **Negative Constraints:** Proibir explicitamente *neon glow*, *glossy 3D CGI*, fotos de academia moderna, textos/tipografias embutidos e marcas d'água.
5. **Aspect Ratio & Post-Check:** Informar proporção exata (`9:16`, `16:9`, `1:1`), salvar em `assets/art/` e inspecionar visualmente via `read_file` antes do merge.

### 5.2 Shaders Skia (`@shopify/react-native-skia`)

O Skia atua em três pontos cirúrgicos, mantendo **60/120fps na UI thread** (sem recalcular shaders pesados a cada frame dentro de `FlashList`):

1. **Shader de Grão de Mármore & Retícula *Ben-Day* (`LithographGrainOverlay`):**
   - `Skia.RuntimeEffect.Make(...)` em SkSL combinando ruído pseudo-aleatório de grão fino (fibra de papel litográfico) + grade rotacionada sutil (`45°`) de pontos *Ben-Day* modulada por luminância.
   - **Uniforms canônicos:** `uResolution (vec2)`, `uDotScale (float, default 3.5)`, `uGrainAlpha (float: 0.045 claro / 0.025 escuro)`, `uInkColor (vec3: #111318 claro / #3B82F6 escuro)`.
   - **Escopo estrito:** Apenas sobre cabeçalhos hero com arte (`ref_01`–`ref_07`), textura costeira `bg_coastal_lithograph.png` e exportação estática do **Share Card 9:16** (nunca sobre linhas da `SetRow` durante rolagem).
2. **Anel Radial da `ExpandableRestPill`:**
   - `Canvas` + `Path` arco `sweepAngle` derivado de `useSharedValue` (sem re-render React), stroke `3dp`, ponta arredondada (`strokeCap="round"`), cor `brand.cobalt` com transição para `accent.torch` nos últimos `10s`.
3. **Pulso de Brasa em PR (`PRTorchReveal`):**
   - Anel/aura sutil em `accent.torch` apenas no evento raro de PR desbloqueado (respeitando `useReducedMotion()`).

### 5.3 Mapeamento `react-native-body-highlighter`

Para a visualização anatômica frontal e posterior do atleta (`react-native-body-highlighter`), usar exatamente os tokens duais por intensidade:

| Nível / Papel Anatômico | Tema Claro (*Mármore & Egeu*) | Tema Escuro (*Vigília na Torre*) | Regra de Composição |
|---|---|---|---|
| **Silhueta Inativa (Base)** | Fill `#EAE3D5` (`bg.surfaceSubtle`) · Borda `#4A505C` | Fill `#1A2130` (`bg.surfaceElevated`) · Borda `#636E82` | Mármore neutro sem peso visual competitivo |
| **Sinergista / Secundário (`intensity: 1`)** | `rgba(13, 59, 158, 0.40)` (`brand.cobalt` a `40%`) | `rgba(59, 130, 246, 0.40)` (`brand.cobalt` a `40%`) | Coerente com `<ExerciseMotionFigure />` |
| **Alvo Primário (`intensity: 2`)** | `#0D3B9E` (`brand.cobalt`) | `#3B82F6` (`brand.cobalt`) | Foco inequívoco da leitura rápida |
| **Sobrecarga / PR / Pico Semanal (`intensity: 3`)** | `#D9481E` (`accent.torch`) | `#F97316` (`accent.torch`) | Reservado apenas para PR recente ou alerta de volume/0-RIR |

### 5.4 Estilo & Catálogo `<ExerciseMotionFigure />` (21 Exercícios Oficiais A/B)

Cada um dos **21 exercícios oficiais** da ficha Anterior/Posterior recebe uma gravura vetorial dedicada renderizada por `<ExerciseMotionFigure />`:
- **Estética:** Gravura anatômica de alto contraste alinhada às litografias do projeto — corpo em contorno limpo `1.8dp` (`#111318` no tema claro, `#F3EFE6` no tema escuro), traços finos de hachura/equipamento (`ink.secondary`), **músculo alvo primário em `brand.cobalt` (`#0D3B9E` / `#3B82F6`)**, **músculos secundários em `brand.cobalt` a `40%` de opacidade**, e vetor tracejado de trajetória da carga/polia.
- **Execução:** SVG animado via Reanimated 4 (`useAnimatedProps` na UI thread) ou Lottie `< 50KB/asset`, seguindo a cadência biomecânica real (ex.: concêntrica fluida + pausa de `1s`–`2s` quando prescrita + excêntrica controlada de `2–3s`). Quando `useReducedMotion()` está ativo, congela na fase de pico com seta vetorial estática. Exercícios extras do `free-exercise-db` usam fallback animado de 2 quadros com o mesmo tratamento de nanquim + cobalto.

#### Inventário Oficial dos 21 Exercícios (`Treino A` 1–10 + `Treino B` 1–11)

| Rotina | # | `exercise_key` | Nome Oficial (PT-BR) | Primário (`100%` Cobalto) | Secundários (`40%` Cobalto) | Movimento Animado (`<ExerciseMotionFigure />`) |
|---|---|---|---|---|---|---|
| **A** | 1 | `cable_lateral_raise_cuff` | Elevação Lateral Polia (Caneleira) | Deltoide lateral | Supraespinhal, trapézio superior | Cabo da polia baixa cruza à frente; abdução do braço até 90° e retorno controlado |
| **A** | 2 | `standing_low_cable_fly` | Polia Baixa em Pé | Peitoral superior (clavicular) | Deltoide anterior, bíceps (estab.) | Polias baixas bilaterais sobem em arco convergente até a linha clavicular |
| **A** | 3 | `peck_deck_chest_fly` | Chest Fly (Peck Deck) | Peitoral maior (esternal) | Deltoide anterior | Braços articulados fecham no plano horizontal com pausa curta fechando e volta `2–3s` |
| **A** | 4 | `behind_back_cable_curl` | Rosca Saco | Bíceps braquial (cabeça longa) | Braquial, braquiorradial | Atleta de costas para a polia baixa com barra entre as pernas; flexão de cotovelo sem avançar ombro |
| **A** | 5 | `dumbbell_hammer_curl` | Rosca Martelo com Halter | Braquial e braquiorradial | Bíceps braquial | Pegada neutra em halteres; flexão e excêntrica controlada mantendo punho alinhado |
| **A** | 6 | `neutral_grip_shoulder_press` | Prensa de Ombro (Pegada Neutra) | Deltoide anterior e lateral | Tríceps braquial, trapézio | Empurrão vertical guiado em pegada neutra até extensão limpa sem hiperextensão lombar |
| **A** | 7 | `horizontal_leg_press` | Leg Press Horizontal | Quadríceps | Glúteo máximo, adutor magno | Carro desliza horizontalmente; pés médio-altos abertos `15°–20°`, quadril fixo no banco |
| **A** | 8 | `seated_leg_extension` | Cadeira Extensora | Quadríceps (vasto medial) | Reto femoral | Extensão de joelhos com **pausa visível de `1s` no topo** da contração |
| **A** | 9 | `hip_abduction_machine` | Cadeira Abdutora | Glúteo médio e mínimo | Tensor da fáscia lata | Abdução lateral das coxas com **pausa visível de `1s` na abertura máxima** |
| **A** | 10 | `decline_bench_crunch` | Abdominal no Banco Declinado | Reto abdominal | Oblíquos | Flexão segmentada/enrolamento do tronco no banco declinado (com opção de anilha) |
| **B** | 1 | `reverse_peck_deck_fly` | Peck Deck Invertido | Deltoide posterior | Romboides, trapézio médio | Abertura horizontal reversa no apoio peitoral aquecendo cintura escapular |
| **B** | 2 | `wide_anatomical_lat_pulldown` | Puxada Alta Aberta (Pegada Anatômica) | Latíssimo do dorso | Redondo maior, bíceps, romboides | Barra aberta em pegada anatômica desce ao peito superior com subida controlada |
| **B** | 3 | `single_arm_machine_row` | Remada Aberta Unilateral (Máquina) | Trapézio médio, romboides, dorsal | Deltoide posterior, bíceps | Peito apoiado no suporte; retração escapular e tração unilateral alternada |
| **B** | 4 | `v_bar_anatomical_pulldown` | Puxada Alta com Triângulo (Pegada Anatômica) | Latíssimo do dorso (fibras médias/baixas) | Braquial, romboides | Tronco levemente inclinado; triângulo anatômico puxado em direção ao esterno |
| **B** | 5 | `machine_triceps_dip` | Tríceps Máquina (Mergulho) | Tríceps braquial | Peitoral inferior, deltoide anterior | Pressão vertical descendente nas alavancas sem tranco no fundo da amplitude |
| **B** | 6 | `single_arm_cable_triceps_cuff` | Extensão de Tríceps na Polia (Caneleira Unilateral) | Tríceps braquial (cabeça lateral/longa) | Ancôneo | Cotovelo fixo ao lado do tronco; extensão pura com caneleira sem barra/corda |
| **B** | 7 | `seated_leg_curl` | Cadeira Flexora | Isquiotibiais | Gastrocnêmio | Flexão de joelho com quadril preso pelo apoio superior e retorno excêntrico lento |
| **B** | 8 | `glute_kickback_machine` | Máquina de Glúteo / Coice Guiado | Glúteo máximo | Isquiotibiais | Extensão guiada de quadril para trás mantendo tronco estabilizado no apoio |
| **B** | 9 | `standing_calf_raise_machine` | Panturrilha na Máquina em Pé | Gastrocnêmio | Sóleo | Flexão plantar ampla com **pausa visível de `2s` no alongamento inferior** |
| **B** | 10 | `cable_pallof_press` | Pallof Press na Polia | Transverso abdominal e oblíquos (anti-rotação) | Glúteo médio, eretores | Empurrão horizontal do cabo à frente do esterno com **isometria visível de `2s` estendido** |
| **B** | 11 | `cable_wrist_extension` | Extensão de Punho na Polia | Extensores do punho / antebraço | Braquiorradial | Antebraço apoiado; extensão dorsal controlada do punho no cabo da polia |
