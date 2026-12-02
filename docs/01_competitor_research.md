# Pesquisa de Produto, Benchmarking & Microcopy Editorial — AGÔN

> **Escopo:** Auditoria comparativa de concorrentes, diagnóstico de falhas críticas de UX em treino de força (com foco no protocolo **Anterior / Posterior 4x/semana em 0–1 RIR**), arquitetura comportamental aplicada e catálogo oficial de microcopy editorial em PT-BR para o aplicativo Android nativo **AGÔN**.
> **Princípios de referência:** [treino_anterior_e_posterior.md](../assets/references/treino_anterior_e_posterior.md) e [mobile-design-taste-antislop](../.agents/skills/mobile-design-taste-antislop/SKILL.md).

---

## 1. Auditoria Comparativa dos Concorrentes

A avaliação abaixo contrasta seis referências do ecossistema de treino e performance (**Hevy, Strong, Lyfta, Strava, Whoop, Fitbod**) somadas a dois benchmarks de retenção e recuperação fisiológica (**Oura** e **Duolingo**) nos oito eixos críticos para o AGÔN.

| Produto | Logger Ativo (`Anterior \| Carga \| Reps \| ✓`) | Timer Flutuante / Background | Suporte Nativo a Placas (`+0.5`) | RIR (`0–1`) & Warm-up (`W` 50%/80%) | Modelo de Streak | Justiça no Ranking Social | Durabilidade Offline-First | Densidade Visual / Anti-Poluição |
|---|---|---|---|---|---|---|---|---|
| **Hevy** | **Alto.** Colunas claras (`Série \| Anterior \| kg \| Reps \| ✓`) com coluna RPE opcional (6–10). | **Alto.** Dispara ao marcar `✓`; notificação persistente Android com `-15s / +15s / Pular` e suporte Wear OS. | **Inexistente.** Apenas `kg`/`lbs` decimais e calculadora de anilhas de barra livre (*Plate Calculator*). | **Parcial.** Possui tag `W` e calculadora de aquecimento (Pro), mas usa **RPE (6–10)** em vez de RIR direto e não aplica protocolo fixo `50%/80%`. | **Semanal (mín. 1/semana).** Baixa exigência para rotinas 4x/semana; sem escudo explícito de deload. | **Baixa/Média.** Leaderboards em ~38 exercícios comparam carga absoluta (`1RM`), favorecendo peso corporal e veteranos. | **Média (Cloud-First com fila).** Permite logar offline, mas alerta contra fechar/reinstalar e bloqueia feed/sync até reconectar. | **Boa com ruído fora da sessão.** Logger limpo; Home/Social sofre com feed amplo e prompts de upgrade. |
| **Strong** | **Alto.** Planilha enxuta (`Série \| Anterior \| kg \| Reps \| ✓`) com alta velocidade de leitura. | **Médio no Android.** Dispara ao marcar `✓`; barra inferior no app, porém notificações em background Android têm menor polimento que no iOS. | **Inexistente.** Apenas `kg`/`lbs` e calculadora de anilhas de barra (Pro); zero modelo de polias. | **Parcial.** Tag `W` nativa e calculadora de aquecimento configurável (Pro); usa **RPE (6–10)** sem motor automático de progressão `0–1 RIR`. | **Passivo.** Calendário de frequência semanal sem mecânica forte de proteção/recuperação. | **Inexistente.** Uso estritamente individual; sem ligas ou comparações sociais nativas. | **Alta.** Arquitetura historicamente local-first; estável em academias sem sinal, sincronizando depois. | **Alta funcionalidade, baixa direção estética.** Pouca poluição, porém visual utilitário datado e pouca hierarquia tipográfica. |
| **Lyfta** | **Médio-Alto.** Colunas `Anterior \| Peso \| Reps \| ✓` com suporte a múltiplos tipos de série (myo-reps, back-off, drop). | **Bom.** Dispara após série concluída com canal de notificação Android para manter visibilidade fora do app. | **Inexistente.** Trabalha com `kg`/`lbs` e anilhas de barra; máquinas de placa dependem de notas manuais. | **Parcial.** Suporta registro explícito de **RIR e RPE** + tag `W`, porém sem calculadora automática `50% / 80%` acoplada a progressão dupla. | **Básico.** Metas semanais e contadores simples sem protocolo estruturado de deload ou proteção. | **Baixa.** Rankings baseados em volume total, PRs absolutos ou contagem de treinos; vulnerável a inflação de volume. | **Média.** Permite executar rotinas pré-carregadas, mas mídias/vídeos e abas sociais degradam sem rede. | **Média-Baixa.** Excesso de miniaturas, selos coloridos, botões de tipo de série e prompts comerciais elevam carga cognitiva. |
| **Strava** | **Inexistente para força.** Registra atividade agregada (duração/FC) ou recebe resumo via parceiros (Hevy, Fitbod, Whoop). | **Inexistente.** Cronômetro contínuo de corrida/ciclismo, sem pausas automáticas entre séries. | **Inexistente.** Não registra séries, cargas nem equipamentos. | **Inexistente.** Sem séries `W`, RIR ou progressão de carga. | **Semanal (mín. 1 atividade/semana).** Acompanha metas semanais de volume/tempo. | **Assimétrica.** KOMs premiam velocidade absoluta; *Local Legend* (mais passagens em 90 dias) favorece trajetos diários (*commuters*). | **Alta em captura GPS, baixa em leitura social.** Grava atividade offline, mas segmentos/feed dependem da nuvem. | **Média.** Mapas e resumos claros, mas paywalls frequentes e excesso de métricas paralelas poluem a leitura. |
| **Whoop** | **Baixo/Médio (*Strength Trainer*).** Exige seleção de exercício e início/fim manual conectado à pulseira; histórico `Anterior` fica oculto em submenus. | **Fraco.** Cronômetro manual com alto atrito; exige interação extra sem disparo rápido pós-check na notificação Android. | **Inexistente.** Exige peso absoluto (`kg`/`lbs`) para estimar *Muscular Load*; polias sem kg conhecido geram erro ou cálculo mental. | **Inexistente por série.** Apenas RPE global pós-sessão (não altera o *Strain* objetivo); aquecimentos distorcem carga se não separados manualmente. | **Pressão contínua diária.** Ciclos diários de Strain/Recovery/Sleep sem conceito de semana de treino 4x com descanso ativo. | **Média.** Comunidades ranqueiam por *Strain* (personalizado por FC máx) no cardio, mas *Muscular Load* ainda sofre com entradas manuais imprecisas. | **Baixa para força.** A pulseira armazena biometria, mas o *Strength Trainer* falha ou trava sem rede ao iniciar/calcular sessão na nuvem. | **Densa/Analítica.** Excelente para leitura matinal em repouso; alvos pequenos e excesso de texto durante o treino real. |
| **Fitbod** | **Médio (Guiado por IA).** Exibe séries/reps/carga pré-sugeridas e coleta **RIR**; editar desvios manuais em ficha fixa gera atrito. | **Bom.** Timer automático entre séries com alerta em background, porém pouco adaptável como pílula tátil compacta. | **Inexistente.** Opera em `kg`/`lbs` por anilhas/halteres; não modela pinos e meias-placas de polia. | **Parcial (Caixa-Preta).** Usa **RIR** para ajustar o algoritmo e gera aquecimentos opcionais, sem transparência `50%/80%` nem regra determinística de 2 sessões no teto. | **Semanal rígido.** Meta de X treinos/semana (ex: 4x), mas **zera sem margem de proteção** ao falhar uma única semana. | **Inexistente.** Experiência solo; social depende de exportação externa (Strava/redes). | **Média (Contingência).** Possui algoritmo local offline reduzido, porém sofre em redes fracas ("1 barra de sinal") e perde logs não sincronizados se reinstalado. | **Média.** Estética limpa, mas cartões carregados de metadados musculares e barreiras de assinatura competem com o próximo set. |
| **Oura** *(Benchmark)* | *N/A — Wearable passivo.* | *N/A.* | *N/A.* | *N/A — Mede Readiness Score (0–100) e Symptom Radar.* | **Proteção por estado fisiológico.** *Rest Mode* pausa metas de atividade em doença/sobrecarga sem punir histórico. | *N/A — Individual.* | Buffer local no anel com sync posterior. | **Referência em contenção.** Tipografia calma, foco em 1 sinal principal por cartão. |
| **Duolingo** *(Benchmark)* | *N/A — EdTech.* | *N/A.* | *N/A.* | *N/A.* | **Diário + Escudo (*Streak Freeze* / *Repair*).** Introduz folga estruturada (*slack*) e reduz o atrito mínimo para manter consistência sem colapso por falha pontual. | **Ligas por faixa de atividade.** Divisões semanais que agrupam perfis de ritmo semelhante. | Lições em cache offline com fila de XP. | **Lúdico/Saturado.** Alto engajamento, porém excesso de animações e mascotes incompatível com sobriedade sob fadiga de treino. |

### Síntese Competitiva: O Espaço Vazio do AGÔN

1. **Apps de planilha (Strong, Hevy, Lyfta)** resolvem o registro com barra e halteres, mas tratam máquinas de polia com pinos como cidadãos de segunda classe e ignoram a lógica clínica de progressão em `5–6` / `6–8` reps a `0–1 RIR`.
2. **Plataformas de biometria/IA (Whoop, Fitbod)** sequestram a autonomia do atleta: Whoop quebra em subsolos sem sinal e impõe UI travada; Fitbod zera streaks semanais sem escudo e esconde a regra de carga atrás de caixa-preta.
3. **Redes sociais esportivas (Strava, Hevy Social)** distorcem competição comparando força bruta absoluta ou volume repetitivo sem contexto de progressão real.

O **AGÔN** ocupa exatamente essa interseção: **velocidade tátil local-first superior à do Strong + engenharia nativa para polias/placas e dupla progressão 0–1 RIR + retenção compassiva semanal + Ágora justa em 4 ligas + direção editorial austera.**

---

## 2. Falhas Críticas de UX a Superar no AGÔN

### 2.1. Atrito de Máquinas e Polias com Placas (`+0.5` Meia-Placa e Conversão Opcional)

**Diagnóstico da dor real:**
Na ficha oficial **Anterior / Posterior** ([treino_anterior_e_posterior.md](../assets/references/treino_anterior_e_posterior.md)), **até 19 dos 21 exercícios** operam em torres de polia ou máquinas guiadas com potencial uso de pilhas de placas — restando apenas *Rosca Martelo com Halter* e *Abdominal no Banco Declinado* fora de máquinas/polias (exemplos diretos da ficha: *Elevação Lateral Polia*, *Polia Baixa em Pé*, *Chest Fly / Peck Deck*, *Rosca Saco*, *Prensa de Ombro*, *Leg Press Horizontal*, *Cadeira Extensora*, *Cadeira Abdutora*, *Peck Deck Invertido*, *Puxada Alta Aberta*, *Remada Aberta Unilateral*, *Puxada Alta com Triângulo*, *Tríceps Máquina*, *Extensão de Tríceps na Polia*, *Cadeira Flexora*, *Máquina de Glúteo*, *Panturrilha na Máquina*, *Pallof Press* e *Extensão de Punho*).

Em academias brasileiras, torres raramente têm padronização real de peso entre marcas (polia simples vs. dupla/roldana móvel) e frequentemente exibem numeração sequencial (`1, 2, 3...` placas) em vez de quilogramas confiáveis. Além disso, o salto de `1 placa` inteira (frequentemente `5 kg` a `10 kg`) em isoladores como *Elevação Lateral Polia* ou *Extensão de Tríceps na Polia* inviabiliza manter `5–6` reps limpas sem roubar — problema citado explicitamente na ficha técnica. Quando o atleta usa o pino intermediário, contrapeso de borracha ou anilha auxiliar no pino, precisa digitar `12.5` em apps desenhados para `kg` ou sujar o campo de notas.

**Solução de UX no AGÔN:**
* **Seletor Nativo de Unidade por Exercício (`Placas` | `kg`):** Cada exercício do catálogo guarda sua unidade canônica padrão (ex.: polias e máquinas nascem em `Placas`; *Rosca Martelo com Halter* nasce em `kg`; *Abdominal no Banco Declinado* aceita peso adicional em `kg`), alternável em 1 toque no cabeçalho do exercício.
* **Controles Táteis `±1` e Botão Dedicado `+0.5`:** Na linha ativa ou no teclado compacto inferior, oferecer botões `>= 48×48dp` de `-1`, `+1` e toggle direto `+½` (`+0.5`), com disparo háptico fino (`Haptics.selectionAsync()`). Exibição tabular limpa: `12 pl` ou `12,5 pl`.
* **Estimativa Opcional de `kg / placa` para Tonelagem:** Nas configurações rápidas do exercício (sheet secundário, nunca poluindo o logger ativo), o atleta pode definir *Opcional: peso por placa (ex.: 5 kg)* ou deixar como *Não informado*.
  * Se informado, o AGÔN calcula **tonelagem estimada** (`placas × kg_por_placa × reps`) para o resumo da Crônica.
  * **Regra de integridade:** Recordes pessoais (`PR`) de exercícios em `Placas` são comparados primariamente na unidade `Placas` (e `e1RM` em placas), nunca misturando polia de roldana dupla com carga absoluta de outros usuários na Ágora.

---

### 2.2. Regra de Progressão (`5–6` / `6–8` em `0–1 RIR`) e Calculadora Automática de Aquecimento (`W1 / W2`)

**Diagnóstico da dor real:**
Treinar em faixas baixas de repetição (`5–6` ou `6–8` reps) próximas da falha (`0–1 RIR`) exige dois cuidados que nenhum concorrente automatiza juntos:
1. **Aquecimento específico preciso nos exercícios iniciais de cada grupo** (marcados com `W + 2` ou `W + 3` na ficha: *Elevação Lateral Polia*, *Polia Baixa em Pé*, *Rosca Saco*, *Leg Press Horizontal*, *Peck Deck Invertido*, *Puxada Alta Aberta*, *Tríceps Máquina*, *Cadeira Flexora*): séries de aquecimento muito pesadas ou com repetições altas roubam desempenho da primeira série válida; séries leves demais não preparam a coordenação neural nem os tendões.
2. **Dupla progressão determinística com proteção contra salto excessivo de carga:** Subir peso cedo demais após um único bom dia quebra a técnica; demorar demais estagna o estímulo.

**Solução de UX no AGÔN:**
* **Calculadora Automática `W1` e `W2`:** Sempre que o exercício possui tag `W` habilitada, o AGÔN lê a carga da **primeira série válida da sessão anterior** (ou carga-alvo definida) e pré-preenche automaticamente duas linhas `W` visualmente recuadas e diferenciadas:
  * `W1`: **`~50%` da carga válida · `6–8 reps`** (fáceis, foco em lubrificação articular e padrão motor).
  * `W2`: **`~80%` da carga válida · `2–3 reps`** (rápidas e explosivas, ativação neural sem fadiga metabólica).
  * **Arredondamento Inteligente por Unidade:** Em `Placas`, arredonda para a meia-placa (`0.5`) mais próxima (mínimo `1 pl`); em `kg`, arredonda para o incremento configurado (padrão `2 kg` para halteres/compostos ou `1 kg` para isoladores).
  * **Isolamento Estatístico:** Séries marcadas como `W` **nunca** entram na contagem de *Séries Válidas*, **não** disparam cálculo de PR/e1RM e **não** distorcem o indicador de `RIR`.
* **Motor de Dica de Progressão (`0–1 RIR` × 2 Sessões):**
  * Cada série válida concluída permite registro rápido de **RIR (`0`, `1`, `2+`)** em um pill compacto sem abrir modal.
  * **Gatilho de Sobrecarga:** Quando o atleta atinge o **teto da faixa prescrita** (ex.: `6` reps na faixa `5–6`, ou `8` reps na faixa `6–8`) em suas séries válidas com **`RIR <= 1` registrado por 2 sessões consecutivas** daquele treino (A ou B), o AGÔN exibe um sinal editorial discreto no cabeçalho do exercício e pré-sugere a nova carga em modo *ghost* (`+1 placa` ou `+2 kg`).
  * **Fallback de Salto Alto em Polia:** Se após subir `+1 placa` o atleta registrar `< 5 reps` com `0 RIR` (salto mecânico excessivo), o sistema preserva a indicação da regra prática da ficha: permite alternar a meta temporária daquele exercício para `6–8 reps` com a placa anterior antes da próxima tentativa de salto (ex.: `Elevação Lateral Polia` e `Extensão de Tríceps na Polia`).

---

### 2.3. Punição Injusta de Streak Diário em Treinos 4x/Semana

**Diagnóstico da dor real:**
A rotina **Anterior / Posterior** é explicitamente **4x/semana** (Segunda/Terça e Quinta/Sexta), exigindo **3 dias de recuperação** para ressíntese de glicogênio, recuperação neural e reparo tecidual. Sistemas de streak diário (como círculos de atividade diária ou apps de hábito genérico) punem o descanso fisiológico obrigatório. Por outro lado, o streak semanal frouxo de 1 treino/semana (Hevy/Strava) não cria comprometimento suficiente para quem segue um ciclo de 4 sessões, enquanto o streak semanal sem proteção (Fitbod) zera todo o histórico na primeira semana de gripe, viagem ou deload — disparando o abandono completo (*what-the-hell effect*).

**Solução de UX no AGÔN — Streak Semanal + Chama da Torre + 1 Escudo:**
* **Unidade Canônica = Semana de Treino (`4/4` configurável):** O progresso avança em **semanas concluídas**, não em dias consecutivos. O usuário cumpre suas 4 sessões dentro da janela de Segunda a Domingo, mantendo liberdade para mover dias (ex.: treinar Quarta e Sábado) sem punição.
* **Chama da Torre (Baseada em `ref_02.jpg`):** Símbolo único de consistência com três estados inequívocos (cor + ícone/silhueta + texto, respeitando WCAG AA):
  1. **Ativa (`accent.torch` `#D9481E` / `#F97316`):** Meta semanal em dia ou já batida (`4/4`).
  2. **Em Risco (Âmbar de alerta + silhueta pulsante discreta):** Faltam sessões para fechar a semana e os dias restantes até Domingo estão no limite exato (ex.: faltam 2 treinos e só restam Sábado e Domingo), ou já é o último dia útil da janela.
  3. **Apagada (Crepúsculo frio `#636E82`):** A semana fechou abaixo da meta sem uso do Escudo; o contador volta ao reinício limpo sem mensagens dramáticas ou culpabilizantes.
* **1 Escudo de Recuperação / Deload:**
  * Inspirado no *Streak Freeze* do Duolingo e no *Rest Mode* do Oura Ring.
  * **Capacidade máxima: 1 Escudo armazenado.** Sem acúmulo infinito de itens que banalizam a meta.
  * **Forja do Escudo:** Conquistado após **4 semanas consecutivas completas (`4/4`)**.
  * **Uso:** Pode ser ativado manualmente como **Semana de Deload / Recuperação** (reduzindo cobrança de carga e preservando a sequência semanal da Chama) ou acionado preventivamente caso uma semana termine com ao menos 1 sessão ou justificativa de pausa registrada antes da virada de Domingo. A semana protegida aparece marcada com selo de Escudo na linha do tempo: preserva o número da ofensiva sem falsear o histórico de treinos realizados.

---

### 2.4. Rankings Injustos por Peso Absoluto (4 Ligas da Ágora)

**Diagnóstico da dor real:**
Comparar carga absoluta no Supino ou no Leg Press (modelo Hevy/Lyfta) mistura indivíduos de `62 kg` e `105 kg`, iniciantes e atletas de 8 anos de treino, além de máquinas de polia com sistemas de cabos completamente distintos (`1:1` vs. `2:1`). Isso transforma o ranking em exposição de ego e desmotiva justamente quem mais precisa de aderência nos primeiros meses.

**Solução de UX no AGÔN — As 4 Ligas da Ágora (`ref_04.jpg`):**
A Ágora divide a competição semanal/mensal em **4 Ligas independentes**, onde cada métrica recompensa um pilar legítimo do treinamento de força:

| Liga | O que mede | Fórmula / Regra de Justiça | Por que elimina viés |
|---|---|---|---|
| **1. Liga da Consistência** | Aderência à meta semanal e ritmo contínuo | Pontua % de sessões cumpridas sobre a meta (`máx 100%/semana`) + bônus por sequência ativa da Chama da Torre. Desempate: séries válidas concluídas. | Um atleta de 60 kg e outro de 100 kg têm exatamente a mesma chance de liderar cumprindo `4/4` semanas. |
| **2. Liga da Progressão Relativa (%)** | Ganho percentual médio de desempenho (`e1RM` ou carga normalizada) sobre a própria linha de base | Média ponderada do delta `%` nos exercícios-chave da rotina ao longo das últimas 4 semanas (`(atual - baseline) / baseline × 100`), com teto anti-anomalia para registros iniciais mal calibrados. | Premia sobrecarga progressiva real. Quem evolui `12 -> 13 placas (+8,3%)` vence quem estagnou em `100 kg`. |
| **3. Liga de Séries Válidas & Tonelagem** | Volume útil de trabalho executado com qualidade | **Ranking principal por Séries Válidas em `0–2 RIR`** (exclui aquecimentos `W` e séries leves demais). Tonelagem aparece como métrica secundária com segregação clara entre peso livre/conhecido e polia estimada. | Impede inflar ranking com polias de roldana dupla ou séries fáceis sem esforço próximo à falha (*junk volume*). |
| **4. Liga Caçador de Recordes** | Marcos legítimos superados no ciclo | Conta PRs válidos registrados na janela (maior carga na faixa prescrita, maior `e1RM` ou mais reps limpas na mesma carga em `0–1 RIR`), limitado a 1 marco pontuável por exercício/semana. | Valoriza cada micro-avanço na faixa `5–6` e `6–8` sem permitir manipulação por incrementos artificiais de `0.1 kg` no mesmo dia. |

---

### 2.5. Operação com Uma Mão Sob Fadiga Física

**Diagnóstico da dor real:**
Entre séries de *Leg Press Horizontal* ou *Puxada Alta Aberta* a `0–1 RIR`, o usuário tem tremor pós-esforço, mãos úmidas, campo visual estreitado pelo cansaço e frequentemente segura a garrafa ou barra com a outra mão. Interfaces como o *Whoop Strength Trainer* ou tabelas densas tipo *Lyfta* falham por exigir toques em alvos pequenos (`<36dp`), digitação numérica recorrente e gestos destrutivos fáceis de disparar por acidente.

**Solução de UX no AGÔN (alinhada a `mobile-design-taste-antislop`):**
* **Alvos `>= 48×48dp` em todo controle:** Inclusive nos botões de check `✓`, seletores de `RIR (0 | 1 | 2+)`, steppers `-1 / +1 / +½` e controles do timer de descanso (`hitSlop` expandido quando a geometria visual for mais compacta).
* **Zona do Polegar (55% inferiores):** O teclado tátil de ajuste rápido, a pílula expansível do timer (`ExpandableRestPill`) e o botão de concluir série permanecem ancorados na metade inferior da tela. Ações destrutivas (*Descartar Treino*) exigem sheet de confirmação explícita em dois passos — nunca swipe único direto.
* **Ghost Values & Ancoragem (Zero Digitação Padrão):** Cada linha já nasce pré-preenchida com o valor fantasma da última sessão (ou sugestão de progressão se o critério 2x for atingido) em `ink.muted` com `tabular-nums`. Se o atleta repetiu a carga e bateu as repetições sugeridas, **1 único toque no `✓` registra a série, inicia o timer de descanso e dispara o feedback háptico (`ImpactFeedbackStyle.Medium`)**.
* **Escaneabilidade Estrita:** Máximo de 4 colunas visíveis por série (`Anterior | Carga/Placas | Reps | ✓` + tag compacta de `W` ou `RIR`). Nenhum vídeo automático tocando ao lado dos inputs numéricos; a gravura animada (`<ExerciseMotionFigure />`) fica recolhível no cabeçalho do exercício.

---

## 3. Psicologia Comportamental Aplicada

| Princípio Científico | Mecanismo Cognitivo | Mapeamento Direto na UI do AGÔN | Salvaguarda Anti-Manipulação / Anti-Burnout |
|---|---|---|---|
| **Zeigarnik Effect** *(Zeigarnik, 1927)* | Tarefas iniciadas e inacabadas mantêm tensão cognitiva aberta na memória de trabalho até serem concluídas. | **Anel parcial da semana (`2/4` na Torre)** na Home; checklist de sessão ativa mostrando blocos restantes e progresso de séries válidas (`11/21 séries concluídas`); linha de aquecimento `W1/W2` visível antes da 1ª série válida. | Não mostrar alertas fora de hora sobre tarefas futuras distantes; após encerrar a sessão, fechar o ciclo explicitamente na **Crônica do Treino** para liberar alívio cognitivo. |
| **Endowed Progress Effect** *(Nunes & Drèze, 2006)* | Pessoas persistem mais em metas quando percebem que já percorreram uma fração inicial não nula do caminho. | Ao selecionar a ficha **Anterior / Posterior**, os **21 exercícios, faixas `5–6`/`6–8` e timers (`2–3m` / `1m30–2m`) já vêm estruturados** — o usuário começa com o plano pronto; na 1ª sessão, concluir `W1 + W2` já preenche os primeiros degraus da barra da sessão e estabelece imediatamente sua linha de base na **Liga de Progressão Relativa**. | Nunca criar pontos falsos ou promoções vazias ("Parabéns por abrir o app!"). O avanço inicial vem da calibração real de treino e aquecimento. |
| **Loss Aversion sem Burnout** *(Kahneman & Tversky, 1979; "slack" em Sharif & Shu, 2017)* | A dor da perda pesa ~2x mais que o ganho equivalente, mas perdas irreparáveis causam abandono súbito após a primeira quebra. | **Chama da Torre** com janela semanal (`4/4`), alerta honesto no estado **Em Risco** (último dia útil da semana) e **1 Escudo de Recuperação / Deload** forjado após 4 semanas consistentes. | O Escudo tem custo real (exige 4 semanas `4/4` e limite de 1 em posse). Assim protege contra doença/deload sem transformar a ofensiva em número infinito sem mérito. |
| **Peak-End Rule** *(Kahneman et al., 1993)* | A avaliação retrospectiva de uma experiência intensa é dominada pelo pico emocional e pelos instantes finais, não pela média minuto a minuto. | **Pico:** Momento exato do PR na série (`double haptic` + pulso `accent.torch` + badge `NOVO MARCO` na linha). **Fim:** **Crônica do Treino** imediatamente após encerrar, com `RollingNumberTicker` (tonelagem/séries válidas), síntese factual de conquistas e geração do **Card 9:16** sobre textura litográfica (`ref_08.png`) e mapa muscular cobalto. | Mesmo em treinos difíceis sem PR de carga, a Crônica destaca um dado verdadeiro de fechamento (ex.: consolidação de `0–1 RIR` ou conclusão do bloco posterior) sem entusiasmo artificial. |
| **Social Accountability Construtiva** *(Comparação Social, Festinger 1954; compromisso leve)* | Pares com metas compatíveis elevam consistência por observação mútua, desde que a comparação seja percebida como justa e alcançável. | **Ágora** estruturada nas **4 Ligas** (Consistência, Progressão %, Séries Válidas, Caçador de Recordes) + feed enxuto de sessões com **reações editoriais fechadas** (sem comentários livres intermináveis nem vaidade de peso absoluto). | Permitir modo privado para quem treina solo sem penalizar métricas pessoais; ranking focado no círculo seguido ou grupo da academia. |

---

## 4. Tom de Voz & Catálogo de Microcopy Editorial (PT-BR)

### Diretrizes da Voz Editorial AGÔN

1. **Austera, precisa e clássica — zero clichê fitness:** O tom evoca disciplina de treinamento e sobriedade litográfica. É proibido usar jargão de coach motivacional ou gíria de rede social (*"Bora!", "Tá pago!", "No pain no gain", "Monstro", "Modo turbo", "Foco total!"*).
2. **Zero emojis em toda a UI:** Estados visuais são comunicados exclusivamente por tipografia, cor semântica (`cobalt`, `torch`, `laurel`) e ícones vetoriais `lucide-react-native` (`1.75px`–`2px`).
3. **Escaneável sob fadiga:** Frases curtas (`<= 5` palavras em títulos; `<= 12` palavras em subtítulos). Números sempre em `tabular-nums`, unidades claras (`kg`, `pl`, `RIR`, `s`).
4. **Estrutura de micro-rótulos:** Rótulos superiores em caixa alta (`11–12dp`, `letterSpacing: 0.9–1.2`, `fontWeight: 600`) pareados com dado objetivo separado por ponto médio (`·`).

---

### 4.1. Home / Treino HUD

| Contexto / Slot | Copy Pronta (PT-BR) | Notas de Uso / Limite |
|---|---|---|
| Saudação / Subtítulo da Semana | `SEMANA 06 · 2 DE 4 SESSÕES` | Micro-rótulo superior da Home (`11dp`). |
| Próxima Sessão (Card Hero Treino A) | **Título:** `Treino A — Anterior` / **Meta:** `10 exercícios · 22 séries válidas · 0–1 RIR` / **CTA:** `Iniciar Treino A` | Hierarquia clara; nunca repetir o nome do bloco no subtítulo. |
| Próxima Sessão (Card Hero Treino B) | **Título:** `Treino B — Posterior` / **Meta:** `11 exercícios · 24–25 séries válidas · 0–1 RIR` / **CTA:** `Iniciar Treino B` | Alternância automática sugerida conforme último treino salvo. |
| Sessão Interrompida em Andamento | **Banner:** `TREINO A EM CURSO · 42 MIN` / **CTA:** `Retomar sessão` | Recuperação imediata de estado local offline. |
| Cabeçalho do Exercício no Logger | `1. Elevação Lateral Polia (Caneleira)` / **Tag:** `W + 2 SÉRIES · 6–8 REPS · 0–1 RIR` | Mostra prescrição completa sem abrir menu. |
| Colunas da Tabela de Séries | `SÉRIE` · `ANTERIOR` · `PLACAS` *(ou `CARGA`)* · `REPS` · `RIR` | A última coluna usa apenas ícone check (`lucide` `Check`). |
| Linha Anterior (Ghost Reference) | `12 pl × 7` *(ou `60 kg × 6`)* | Em `ink.muted` (`tabular-nums`); toque único confirma. |
| Pílula de Timer Recolhida (`ExpandableRestPill`) | `DESCANSO · 01:48` | Canto inferior; barra de progresso radial Skia. |
| Pílula de Timer Expandida | `-15s` · `+15s` · `Pular` / **Subtítulo:** `Alvo composto: 2–3 min` *(ou `Isolador: 1m30–2m`)* | Botões `>= 48dp` na Thumb Zone. |
| Fim do Timer (Banner sutil / Háptico) | `DESCANSO CONCLUÍDO · PRÓXIMA SÉRIE` | Desaparece após iniciar ou marcar próxima série. |
| CTA Final da Sessão | `Concluir Treino` | Abre confirmação leve apenas se houver séries vazias. |
| Modal de Saída sem Salvar | **Título:** `Encerrar sem registrar?` / **Corpo:** `As 9 séries marcadas permanecem salvas apenas como rascunho.` / **Ações:** `Continuar treino` · `Descartar rascunho` | Evita perda acidental (erro crítico observado no Whoop). |

---

### 4.2. PR Quebrado (Carga / Placas / e1RM / Volume)

| Contexto / Slot | Copy Pronta (PT-BR) | Notas de Uso |
|---|---|---|
| Toast / Banner Inline na Série (Carga kg) | `NOVO MARCO · MAIOR CARGA (64 kg)` | Dispara junto ao double haptic + pulso `accent.torch`. |
| Toast / Banner Inline na Série (Placas) | `NOVO MARCO · +1 PLACA (14 pl × 6)` | Reconhecimento específico para torres de polia. |
| Toast / Banner Inline (`e1RM` estimado) | `NOVO MARCO · e1RM +4,2% (78,5 kg)` | Quando o aumento veio por mais reps na mesma carga. |
| Toast / Banner Inline (Volume do Exercício) | `MARCO DE VOLUME · 1.440 kg NO BLOCO` | Exibido ao fechar todas as séries válidas do exercício. |
| Selo na Linha da Série (Compacto) | `MARCO` | Tag `11dp` em `accent.torch`; sempre acompanhada de ícone coroa/espada ou seta. |
| Resumo de Múltiplos PRs no Fim do Treino | `3 MARCOS SUPERADOS NESTA SESSÃO` | Alimenta o destaque da Crônica do Treino. |

---

### 4.3. Chama da Torre (Ativa / Em Risco / Apagada / Protegida)

| Estado da Torre | Rótulo Superior (`11dp`) | Título Editorial | Subtítulo / Ação |
|---|---|---|---|
| **Ativa (Em curso na semana)** | `CHAMA ACESA · SEMANA 07` | `A chama permanece acesa` | `2 de 4 sessões concluídas nesta semana.` |
| **Ativa (Meta semanal batida)** | `VIGÍLIA CUMPRIDA · 4/4` | `Semana fechada com rigor` | `Sequência de 7 semanas ativa. Descanso preservado.` |
| **Em Risco (Janela apertada)** | `CHAMA EM RISCO · DOMINGO` | `Resta 1 sessão antes do fecho` | `Complete o Treino B hoje ou ative seu Escudo de Recuperação.` |
| **Protegida por Escudo / Deload** | `ESCUDO ATIVO · DELOAD` | `Sequência protegida em vigília` | `Semana de recuperação sem quebra da Torre. Próximo escudo em 4 semanas.` |
| **Apagada (Semana não cumprida)** | `CHAMA APAGADA` | `Ciclo encerrado em 2/4 sessões` | `Retome a base hoje. Uma nova sequência começa no primeiro treino.` |
| **Escudo Forjado (Desbloqueio)** | `ESCUDO FORJADO · 4 SEMANAS` | `Reserva de recuperação disponível` | `1 Escudo pronto para proteger uma semana de doença ou deload.` |

---

### 4.4. Dica de Progressão & Aquecimento (`W1 / W2`)

| Contexto / Gatilho | Rótulo (`11dp`) | Mensagem Direta (PT-BR) | Ação Sugerida |
|---|---|---|---|
| **Teto atingido 2x em `kg` (`0–1 RIR`)** | `PROGRESSÃO DISPONÍVEL` | `6 reps com 0–1 RIR nas duas últimas sessões. Suba para 62 kg.` | Botão pill: `Aplicar 62 kg` |
| **Teto atingido 2x em `Placas` (`0–1 RIR`)** | `PROGRESSÃO DISPONÍVEL` | `Teto de 8 reps em 0–1 RIR confirmado 2x. Avance para 10,5 placas.` *(ou `11 pl`)* | Botão pill: `Aplicar +0.5 pl` *(ou `+1 pl`)* |
| **Salto de placa grande demais (`< 5 reps`)** | `AJUSTE DE POLIA` | `Salto de placa pesado para 5–6 reps limpas. Consolide até 8 reps em 10 pl antes de subir.` | Botão pill: `Usar faixa 6–8 reps` |
| **Pré-preenchimento `W1` e `W2` (Automático)** | `AQUECIMENTO ESPECÍFICO` | `W1: 50% (30 kg × 6–8 fáceis) · W2: 80% (48 kg × 2–3 rápidas)` | Preenchido automaticamente nas linhas `W`. |
| **Pré-preenchimento `W1 / W2` em Placas** | `AQUECIMENTO ESPECÍFICO` | `W1: 6 pl (6–8 fáceis) · W2: 9,5 pl (2–3 rápidas)` | Arredondado para `0.5 pl`; excluído das séries válidas. |
| **Alerta de RIR fora da prescrição** | `INTENSIDADE ABAIXO DO ALVO` | `Série anterior fechada com 3+ RIR. Ajuste a carga para 0–1 RIR.` | Apenas informativo discreto após `2+` reps extras recorrentes. |

---

### 4.5. Estados Vazios (Empty States)

| Tela / Condição | Título Editorial | Corpo Conciso (PT-BR) | CTA Primário |
|---|---|---|---|
| **Home — Primeiro Uso (Sem histórico)** | `A arena aguarda a primeira sessão` | `Seu protocolo Anterior / Posterior 4x já está calibrado. Registre a sessão inicial para fixar suas cargas de referência.` | `Iniciar Treino A` |
| **Histórico do Exercício (1ª vez)** | `Sem registro prévio neste movimento` | `As cargas e placas desta sessão definirão sua âncora de progressão e o cálculo de W1/W2.` | *(Sem CTA extra; foco no input)* |
| **Crônica — Nenhum treino no mês/filtro** | `Nenhuma crônica neste período` | `Conclua uma sessão ou limpe os filtros para inspecionar seu volume e marcos.` | `Limpar filtros` |
| **Ágora — Sem colegas/grupo conectado** | `Sua Ágora ainda está em silêncio` | `Convide parceiros de treino pelo código do grupo para disputar as 4 Ligas da semana.` | `Compartilhar convite` |
| **Fila Offline (Sem internet na academia)** | `MODO OFFLINE ATIVO` / `Treino salvo localmente no aparelho` | `Todas as séries, placas e timers funcionam sem sinal. A sincronização ocorrerá assim que houver rede.` | *(Sem ação bloqueante)* |
| **Busca de Exercícios sem Resultado** | `Nenhum movimento correspondente` | `Revise o termo digitado ou registre como exercício personalizado na rotina.` | `Criar exercício` |

---

### 4.6. Reações da Ágora & Cabeçalhos das 4 Ligas

**Cabeçalhos das Ligas (Ágora):**
* **Aba 1:** `Consistência` — Subtítulo: `Aderência semanal e semanas seguidas na Torre`
* **Aba 2:** `Progressão %` — Subtítulo: `Evolução relativa sobre a própria linha de base`
* **Aba 3:** `Séries Válidas` — Subtítulo: `Volume útil em 0–2 RIR (exclui aquecimentos)`
* **Aba 4:** `Recordes` — Subtítulo: `Marcos superados em carga, placas ou repetições`

**Reações Editoriais (Substituem emojis/curtidas genéricas — até 1–2 palavras + ícone `lucide`):**

| Chave | Rótulo UI (PT-BR) | Contexto Ideal | Notificação Recebida |
|---|---|---|---|
| `honor` | `Honrar marco` | Quando um par quebra PR ou fecha ciclo longo | `Rafael honrou seu marco em Puxada Alta Aberta.` |
| `steadfast` | `Sustentar ritmo` | Treino concluído mantendo sequência 4/4 | `Marina reconheceu sua consistência na Semana 08.` |
| `rigor` | `Rigor técnico` | Sessão fechada integralmente em 0–1 RIR | `Lucas destacou seu rigor no Treino Posterior.` |
| `salute` | `Vigília` | Reconhecimento silencioso de sessão noturna/pesada | `Pedro acompanhou sua vigília de sexta-feira.` |

**Feed da Ágora (Cards Compactos):**
* `ANA PAULA · TREINO A CONCLUÍDO · 22 SÉRIES VÁLIDAS · 2 MARCOS`
* `BRUNO · CHAMA DA TORRE · 12 SEMANAS CONSECUTIVAS (4/4)`
* `CARLA · PROGRESSÃO +6,5% EM CADEIRA EXTENSORA`

---

### 4.7. Atualizações do Admin (Ficha, OTA e Avisos do Sistema)

*(Para fluxos onde o usuário `admin` — configurado em `seed_admin.sql` — publica atualizações da ficha oficial, notas de ciclo ou atualizações do app via `expo-updates`.)*

| Tipo de Aviso | Rótulo Superior (`11dp`) | Título | Corpo / Ação |
|---|---|---|---|
| **Atualização de Ficha A/B pelo Admin** | `ATUALIZAÇÃO DA FICHA · ADMIN` | `Protocolo Anterior / Posterior atualizado` | `Ajuste aplicado em Remada Aberta Unilateral (2–3 séries, 5–6 reps).` / **CTA:** `Revisar alterações` |
| **Novo Ciclo / Diretriz de Deload** | `COMUNICADO DO PROTOCOLO` | `Semana de consolidação sugerida` | `Reduza para 2 séries válidas mantendo carga e técnica limpa antes do próximo avanço.` / **CTA:** `Ativar Escudo da semana` |
| **Nova Versão OTA Pronta (`expo-updates`)** | `ATUALIZAÇÃO DO APLICATIVO` | `Nova versão do AGÔN pronta` | `Melhorias no motor de polias e estabilidade offline. Nenhuma série em curso será perdida.` / **CTA:** `Reiniciar e aplicar` |
| **Manutenção / Sync Concluído após Offline** | `SINCRONIZAÇÃO CONCLUÍDA` | `3 sessões enviadas para a nuvem` | `Seu histórico local, marcos e posição nas Ligas da Ágora estão atualizados.` |

---

### 4.8. Crônica do Treino & Card Compartilhável (`9:16`)

**Títulos Dinâmicos da Crônica (Pós-Treino — Peak-End):**
* *Quando há PR:* `Marco superado no bloco Anterior` / `Novo teto registrado no Posterior`
* *Quando todas as séries válidas foram cumpridas sem PR:* `Volume cumprido com rigor em 0–1 RIR`
* *Quando fecha a semana (`4/4`):* `Semana 09 selada · Chama da Torre mantida`
* *Quando é sessão de recuperação/deload:* `Sessão de manutenção concluída sem desgaste excessivo`

**Rótulos do Resumo na Crônica:**
* `DURAÇÃO` (`58 min`)
* `SÉRIES VÁLIDAS` (`22`) *(subtexto: `+ 8 aquecimentos`)*
* `TONELAGEM ESTIMADA` (`11.480 kg`) *(ou `246 pl · 8.120 kg` quando misto)*
* `INTENSIDADE MÉDIA` (`0,6 RIR`)
* `DESTAQUES DA SESSÃO` (`Leg Press Horizontal · 18 pl × 6 · Novo Marco`)

**Estrutura Textual do Card Compartilhável `9:16` (Sobre arte litográfica `ref_08.png` + mapa muscular cobalto):**
* **Topo Esquerdo:** `AGÔN · CRÔNICA DE TREINO`
* **Topo Direito:** `02 DEZ 2026 · ANTERIOR`
* **Título Monumental (Serif):** `Treino A — Anterior`
* **Bloco de Métricas Tabulares (3 colunas):**
  * `22` / `SÉRIES VÁLIDAS`
  * `11.480 kg` / `VOLUME TOTAL`
  * `2` / `MARCOS`
* **Lista Enxuta (Máx. 3 destaques reais, sem poluir o respiro da gravura):**
  * `Polia Baixa em Pé · 11,5 pl × 7 (MARCO)`
  * `Leg Press Horizontal · 19 pl × 6`
  * `Prensa de Ombro · 14 pl × 6`
* **Rodapé (15% inferior livre de textos críticos para sobreposição limpa em Stories):** `SEMANA 09 · CHAMA ACESA · 0–1 RIR`

---

## 5. Checklist de Higiene de Produto para Implementação

1. **Fonte da verdade local:** Toda série, placa `+0.5`, warm-up `W1/W2` e estado da Chama deve ser gravado primeiro em SQLite/MMKV com sincronização assíncrona resiliente para o Supabase — zero bloqueios de UI por rede fraca na academia.
2. **Segregação de unidades na engenharia de dados:** Armazenar `unit: 'kg' | 'plates'` e `kg_per_plate: number | null` explicitamente por série para jamais corromper históricos quando o usuário trocar de academia ou calibrar uma máquina.
3. **Semântica visual unificada:** Nenhuma string de PR ou alerta de RIR deve depender apenas da cor `accent.torch`; combinar sempre rótulo textual explícito + ícone `lucide` único + feedback háptico correspondente.
