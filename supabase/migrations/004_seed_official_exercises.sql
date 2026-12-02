-- =============================================================================
-- 004_seed_official_exercises.sql
-- AGÔN (Odisseia) — 21 Official Exercises, Treino A & Treino B Templates,
--                   and Bootstrap Invite Code
-- Idempotent migration: safe to re-run without duplicating rows or resetting uses.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Seed 21 Official Exercises (matching treino_anterior_e_posterior.md verbatim)
-- -----------------------------------------------------------------------------
insert into public.exercises (
  slug,
  name_pt,
  name_en,
  primary_muscles,
  secondary_muscles,
  equipment,
  default_load_unit,
  plate_weight_estimate_kg,
  animation_asset_key,
  instructions_pt,
  cues_pt,
  is_official
)
values
  -- Treino A (#1 - #10)
  (
    'elevacao-lateral-polia-caneleira',
    'Elevação Lateral Polia (Caneleira)',
    'Cable Lateral Raise (Ankle Strap)',
    array['deltoids']::text[],
    array['trapezius']::text[],
    'Polia + Caneleira',
    'plates',
    5.00,
    'fig_elevacao-lateral-polia-caneleira',
    'Posicione a polia na altura do punho ou ligeiramente abaixo, prenda a caneleira no antebraço/punho e eleve o braço no plano escapular até a linha do ombro, controlando a descida sem perder a tensão do cabo.',
    array[
      'Plano escapular (cerca de 20° à frente do tronco)',
      'Empurre o peso para longe do corpo, não para cima com o trapézio',
      'Controle a descida por 2 segundos mantendo tensão na polia'
    ]::text[],
    true
  ),
  (
    'polia-baixa-em-pe',
    'Polia Baixa em Pé',
    'Standing Low-to-High Cable Fly',
    array['chest']::text[],
    array['deltoids']::text[],
    'Polia Baixa (Cross Over)',
    'plates',
    5.00,
    'fig_polia-baixa-em-pe',
    'Em pé no centro do cross over com base escalonada firme e peito aberto, puxe as alças das polias baixas para cima e para o centro até a altura do queixo, mantendo leve flexão dos cotovelos.',
    array[
      'Base dos pés firme para estabilizar o tronco',
      'Conduza os bíceps em direção ao peitoral superior',
      'Evite dobrar demais os cotovelos e transforme em movimento de arco'
    ]::text[],
    true
  ),
  (
    'chest-fly-peck-deck',
    'Chest Fly (Peck Deck)',
    'Machine Chest Fly (Pec Deck)',
    array['chest']::text[],
    array['deltoids']::text[],
    'Máquina Peck Deck',
    'plates',
    7.00,
    'fig_chest-fly-peck-deck',
    'Ajuste o banco para que os braços fiquem alinhados com a linha média do peitoral, encoste as escápulas firmemente no apoio e feche os braços à frente com breve pausa no pico de contração.',
    array[
      'Escápulas retraídas e coladas no encosto o tempo todo',
      'Pausa rápida fechando no centro da contração',
      'Controle excêntrico de 2–3 segundos na abertura'
    ]::text[],
    true
  ),
  (
    'rosca-saco',
    'Rosca Saco',
    'Behind-the-Back Cable Curl',
    array['biceps']::text[],
    array['forearm']::text[],
    'Polia Baixa (Barra)',
    'plates',
    5.00,
    'fig_rosca-saco',
    'Fique de costas para a polia baixa com a barra posicionada entre as pernas, mantenha os cotovelos ligeiramente atrás ou ao lado do tronco e flexione os cotovelos sem balançar a lombar.',
    array[
      'Peito aberto e ombros estáveis para trás',
      'Flexione apenas o cotovelo até contrair totalmente o bíceps',
      'Desça controlando até estender quase por completo sob tensão'
    ]::text[],
    true
  ),
  (
    'rosca-martelo-com-halter',
    'Rosca Martelo com Halter',
    'Dumbbell Hammer Curl',
    array['biceps', 'forearm']::text[],
    array[]::text[],
    'Halteres',
    'kg',
    null,
    'fig_rosca-martelo-com-halter',
    'Segure os halteres com pegada neutra (palmas voltadas uma para a outra), mantenha os cotovelos fixos ao lado do tronco e eleve os halteres controlando a descida sem impulso.',
    array[
      'Punho neutro e firme durante todo o percurso',
      'Cotovelos estabilizados sem jogar o ombro para frente',
      'Descida lenta focando braquial e braquiorradial'
    ]::text[],
    true
  ),
  (
    'prensa-de-ombro-pegada-neutra',
    'Prensa de Ombro (Pegada Neutra)',
    'Neutral-Grip Machine Shoulder Press',
    array['deltoids']::text[],
    array['triceps', 'chest']::text[],
    'Máquina Prensa de Ombro',
    'plates',
    7.00,
    'fig_prensa-de-ombro-pegada-neutra',
    'Sente-se com a coluna apoiada no encosto, segure as manoplas na pegada neutra alinhadas à linha das orelhas e empurre para cima sem perder o contato das escápulas no banco.',
    array[
      'Pegada neutra para preservar a articulação do ombro',
      'Antebraços verticais alinhados abaixo das mãos',
      'Desça controlado até a linha das orelhas/queixo'
    ]::text[],
    true
  ),
  (
    'leg-press-horizontal',
    'Leg Press Horizontal',
    'Horizontal Leg Press',
    array['quadriceps']::text[],
    array['gluteal', 'hamstring']::text[],
    'Leg Press Horizontal',
    'plates',
    10.00,
    'fig_leg-press-horizontal',
    'Posicione os pés na largura dos ombros na região médio-alta da plataforma com as pontas voltadas 15°–20° para fora. Desça até a amplitude máxima mantendo o quadril colado no banco e empurre com força.',
    array[
      'Pés médio-altos e pontas 15°–20° para fora',
      'Quadril e lombar colados no banco no fundo do movimento',
      'Joelhos alinhados na direção das pontas dos pés'
    ]::text[],
    true
  ),
  (
    'cadeira-extensora',
    'Cadeira Extensora',
    'Seated Leg Extension',
    array['quadriceps']::text[],
    array[]::text[],
    'Cadeira Extensora',
    'plates',
    7.00,
    'fig_cadeira-extensora',
    'Ajuste o encosto e o rolo sobre a parte distal da canela, segure firmemente nas alças laterais, estenda os joelhos por completo segurando 1 segundo no topo e desça sob controle.',
    array[
      'Pausa firme de 1 segundo no topo da extensão',
      'Quadril travado no assento segurando as alças',
      'Descida controlada sem bater as placas no fundo'
    ]::text[],
    true
  ),
  (
    'cadeira-abdutora',
    'Cadeira Abdutora',
    'Seated Hip Abduction Machine',
    array['gluteal']::text[],
    array[]::text[],
    'Cadeira Abdutora',
    'plates',
    5.00,
    'fig_cadeira-abdutora',
    'Sente-se com tronco ereto ou levemente inclinado à frente apoiando o quadril, realize a abdução dos quadris de forma explosiva-controlada e segure 1 segundo aberto antes de retornar.',
    array[
      'Pausa de 1 segundo na abertura máxima (anti-valgo)',
      'Evite usar impulso da lombar para abrir a carga',
      'Retorne devagar mantendo o glúteo médio ativo'
    ]::text[],
    true
  ),
  (
    'abdominal-no-banco-declinado',
    'Abdominal no Banco Declinado',
    'Decline Bench Crunch',
    array['abs']::text[],
    array['obliques']::text[],
    'Banco Declinado + Anilha',
    'kg',
    null,
    'fig_abdominal-no-banco-declinado',
    'Prenda os pés no apoio do banco declinado, segure uma anilha no peito ou atrás da cabeça e flexione a coluna enrolando o tronco vértebra por vértebra, mantendo tensão constante no abdômen.',
    array[
      'Enrole a coluna torácica e lombar (flexão real de tronco)',
      'Evite puxar com os flexores do quadril mantendo o tronco reto',
      'Use anilha no peito ou atrás da cabeça ao passar de 8 reps'
    ]::text[],
    true
  ),

  -- Treino B (#1 - #11)
  (
    'peck-deck-invertido',
    'Peck Deck Invertido',
    'Reverse Pec Deck Fly',
    array['deltoids']::text[],
    array['upper-back', 'trapezius']::text[],
    'Máquina Peck Deck',
    'plates',
    5.00,
    'fig_peck-deck-invertido',
    'Apoie o peito no encosto da máquina e segure as alças na altura dos ombros com os braços quase estendidos. Abra os braços para trás focando o deltoide posterior sem juntar demais as escápulas no início.',
    array[
      'Ombros baixos e afastados das orelhas',
      'Empurre as mãos em arco para os lados e para trás',
      'Controle o retorno sem deixar os ombros caírem à frente'
    ]::text[],
    true
  ),
  (
    'puxada-alta-aberta-pegada-anatomica',
    'Puxada Alta Aberta (Pegada Anatômica)',
    'Wide-Grip Lat Pulldown (Anatomical Grip)',
    array['upper-back']::text[],
    array['biceps', 'trapezius', 'forearm']::text[],
    'Puxador Alto (Polia)',
    'plates',
    7.00,
    'fig_puxada-alta-aberta-pegada-anatomica',
    'Trave as coxas sob o apoio, segure a barra anatômica aberta com pegada confortável, inicie deprimindo as escápulas e puxe os cotovelos em direção às costelas até o peito alto.',
    array[
      'Deprima os ombros antes de dobrar os cotovelos',
      'Pense em puxar pelos cotovelos em direção ao quadril',
      'Controle total na subida estendendo bem a dorsal'
    ]::text[],
    true
  ),
  (
    'remada-aberta-unilateral-maquina',
    'Remada Aberta Unilateral (Máquina)',
    'Unilateral Wide Machine Row',
    array['upper-back', 'trapezius']::text[],
    array['deltoids', 'biceps', 'forearm']::text[],
    'Máquina de Remada Articulada',
    'plates',
    7.00,
    'fig_remada-aberta-unilateral-maquina',
    'Apoie o peito firmemente na almofada da máquina, estabilize o corpo segurando com a mão livre no apoio e puxe um lado por vez retraindo a escápula ao final do movimento.',
    array[
      'Peito firme e colado no apoio sem girar o tronco',
      'Retraia a escápula no pico da remada',
      'Alongue o ombro à frente na volta de forma controlada'
    ]::text[],
    true
  ),
  (
    'puxada-alta-com-triangulo-pegada-anatomica',
    'Puxada Alta com Triângulo (Pegada Anatômica)',
    'Close-Grip Triangle Lat Pulldown (Anatomical Grip)',
    array['upper-back']::text[],
    array['biceps', 'forearm', 'trapezius']::text[],
    'Puxador Alto + Triângulo',
    'plates',
    7.00,
    'fig_puxada-alta-com-triangulo-pegada-anatomica',
    'Com as coxas bem travadas no apoio, incline levemente o tronco para trás de forma estável e puxe o triângulo anatômico até a parte superior do esterno mantendo os cotovelos próximos ao corpo.',
    array[
      'Tronco levemente inclinado e imóvel durante a série',
      'Conduza os cotovelos para baixo rente às costelas',
      'Estenda os braços no topo sentindo a dorsal alongar'
    ]::text[],
    true
  ),
  (
    'triceps-maquina-mergulho',
    'Tríceps Máquina (Mergulho)',
    'Seated Dip Machine',
    array['triceps']::text[],
    array['chest', 'deltoids']::text[],
    'Máquina de Mergulho (Tríceps)',
    'plates',
    7.00,
    'fig_triceps-maquina-mergulho',
    'Sente-se firme, apoie as mãos nas manoplas com cotovelos próximos ao tronco e empurre para baixo até estender totalmente os tríceps. Suba de forma controlada sem dar tranco no fundo.',
    array[
      'Cotovelos apontando para trás, próximos ao tronco',
      'Ombros encaixados para baixo sem encolher no topo',
      'Descida controlada sem tranco na amplitude máxima'
    ]::text[],
    true
  ),
  (
    'extensao-de-triceps-na-polia-caneleira-unilateral',
    'Extensão de Tríceps na Polia (Caneleira Unilateral)',
    'Unilateral Cable Triceps Extension (Ankle Strap)',
    array['triceps']::text[],
    array[]::text[],
    'Polia Alta + Caneleira',
    'plates',
    5.00,
    'fig_extensao-de-triceps-na-polia-caneleira-unilateral',
    'Prenda a caneleira no punho conectada à polia alta, alinhe o braço paralelo ao cabo mantendo o cotovelo fixo ao lado do tronco e estenda completamente o cotovelo um braço de cada vez.',
    array[
      'Cotovelo fixo sem balançar para frente ou para trás',
      'Alinhe o braço com a linha natural do cabo',
      'Trave o tríceps na extensão completa antes de retornar'
    ]::text[],
    true
  ),
  (
    'cadeira-flexora',
    'Cadeira Flexora',
    'Seated Leg Curl',
    array['hamstring']::text[],
    array['calves']::text[],
    'Cadeira Flexora',
    'plates',
    7.00,
    'fig_cadeira-flexora',
    'Ajuste o encosto e trave o rolo sobre as coxas para estabilizar o quadril. Flexione os joelhos puxando o apoio com força e retorne de forma controlada sem tirar o quadril do banco.',
    array[
      'Quadril bem travado no banco sob a almofada da coxa',
      'Ponta dos pés neutra ou levemente em dorsiflexão',
      'Excêntrica lenta até alongar bem os isquiotibiais'
    ]::text[],
    true
  ),
  (
    'maquina-de-gluteo-coice-guiado',
    'Máquina de Glúteo / Coice Guiado',
    'Guided Glute Kickback Machine',
    array['gluteal']::text[],
    array['hamstring']::text[],
    'Máquina de Glúteo',
    'plates',
    5.00,
    'fig_maquina-de-gluteo-coice-guiado',
    'Apoie o tronco e os antebraços na máquina mantendo a coluna neutra, empurre a plataforma para trás e para cima estendendo o quadril com foco no glúteo máximo sem hiperextender a lombar.',
    array[
      'Core firme para a lombar não arquear no final',
      'Empurre pelo calcanhar focando a contração do glúteo',
      'Controle o retorno mantendo joelho e quadril alinhados'
    ]::text[],
    true
  ),
  (
    'panturrilha-na-maquina-em-pe',
    'Panturrilha na Máquina em Pé',
    'Standing Machine Calf Raise',
    array['calves']::text[],
    array[]::text[],
    'Máquina de Panturrilha em Pé',
    'plates',
    7.00,
    'fig_panturrilha-na-maquina-em-pe',
    'Posicione os ombros sob o apoio e a ponta dos pés na borda do degrau com joelhos estendidos. Desça até o alongamento máximo, faça pausa de 2 segundos embaixo e suba forte até o topo.',
    array[
      'Pausa real de 2 segundos no alongamento completo embaixo',
      'Sem quicar ou usar rebote no tendão de Aquiles',
      'Subida firme mantendo o peso no dedão e na base do pé'
    ]::text[],
    true
  ),
  (
    'pallof-press-na-polia',
    'Pallof Press na Polia',
    'Cable Pallof Press',
    array['obliques', 'abs']::text[],
    array['deltoids']::text[],
    'Polia Média (Alça)',
    'plates',
    5.00,
    'fig_pallof-press-na-polia',
    'Fique de lado para a polia ajustada na altura do esterno, segure a alça junto ao centro do peito com base firme, estenda os braços à frente resistindo à rotação e segure 2 segundos estendido de cada lado.',
    array[
      'Isometria de 2 segundos com braços totalmente estendidos',
      'Resista à torção mantendo quadril e ombros alinhados à frente',
      'Glúteos e abdômen contraídos durante toda a série'
    ]::text[],
    true
  ),
  (
    'extensao-de-punho-na-polia',
    'Extensão de Punho na Polia',
    'Cable Wrist Extension',
    array['forearm']::text[],
    array[]::text[],
    'Polia Baixa (Barra Reta)',
    'plates',
    5.00,
    'fig_extensao-de-punho-na-polia',
    'Com os antebraços apoiados nas coxas ou em um banco diante da polia baixa (pegada pronada), estenda os punhos para cima puxando as costas das mãos em direção aos antebraços e controle a descida.',
    array[
      'Antebraços imóveis para isolar os extensores do punho',
      'Amplitude completa na flexão e extensão do punho',
      'Movimento fluido e controlado protegendo os tendões'
    ]::text[],
    true
  )
on conflict (slug) do update set
  name_pt = excluded.name_pt,
  name_en = excluded.name_en,
  primary_muscles = excluded.primary_muscles,
  secondary_muscles = excluded.secondary_muscles,
  equipment = excluded.equipment,
  default_load_unit = excluded.default_load_unit,
  plate_weight_estimate_kg = excluded.plate_weight_estimate_kg,
  animation_asset_key = excluded.animation_asset_key,
  instructions_pt = excluded.instructions_pt,
  cues_pt = excluded.cues_pt,
  is_official = excluded.is_official;

-- -----------------------------------------------------------------------------
-- 2. Seed Official Template Routines (Treino A & Treino B) + 21 Routine Exercises
-- -----------------------------------------------------------------------------
do $$
declare
  v_routine_a_id uuid;
  v_routine_b_id uuid;
begin
  insert into public.routines (
    owner_id,
    template_key,
    is_template,
    name,
    code,
    description,
    scheduled_days,
    is_active,
    sort_order
  )
  values (
    null,
    'official-a-anterior',
    true,
    'Treino A — Anterior',
    'A',
    'Segunda e Quinta — Pontos fracos e menor fadiga sistêmica abrem a sessão; pernas e core finalizam (0–1 RIR).',
    array[1, 4]::int[],
    true,
    1
  )
  on conflict (template_key) do update set
    is_template = true,
    name = excluded.name,
    code = excluded.code,
    description = excluded.description,
    scheduled_days = excluded.scheduled_days,
    is_active = true,
    sort_order = excluded.sort_order
  returning id into v_routine_a_id;

  insert into public.routines (
    owner_id,
    template_key,
    is_template,
    name,
    code,
    description,
    scheduled_days,
    is_active,
    sort_order
  )
  values (
    null,
    'official-b-posterior',
    true,
    'Treino B — Posterior',
    'B',
    'Terça e Sexta — Deltoide posterior e dorsais abrem com SNC descansado; cadeia posterior, core e punho encerram (0–1 RIR).',
    array[2, 5]::int[],
    true,
    2
  )
  on conflict (template_key) do update set
    is_template = true,
    name = excluded.name,
    code = excluded.code,
    description = excluded.description,
    scheduled_days = excluded.scheduled_days,
    is_active = true,
    sort_order = excluded.sort_order
  returning id into v_routine_b_id;

  -- Treino A exercises (10)
  insert into public.routine_exercises (
    routine_id,
    exercise_id,
    sort_order,
    include_warmup,
    target_sets,
    target_reps_min,
    target_reps_max,
    is_unilateral,
    load_unit,
    rest_seconds,
    notes_fixed
  )
  select
    v_routine_a_id,
    e.id,
    v.sort_order,
    v.include_warmup,
    v.target_sets,
    v.target_reps_min,
    v.target_reps_max,
    v.is_unilateral,
    v.load_unit,
    v.rest_seconds,
    v.notes_fixed
  from (
    values
      (1,  'elevacao-lateral-polia-caneleira', true,  2, 6, 8, true,  'plates', 90,  'Ponto fraco em 1º; fadiga central mínima, zero interferência no peito (use 5–6 se a torre permitir)'),
      (2,  'polia-baixa-em-pe',                true,  2, 6, 8, false, 'plates', 120, 'Prioridade para peitoral superior com o SNC descansado; se a base ficar firme, pode fazer 5–6'),
      (3,  'chest-fly-peck-deck',              false, 2, 5, 6, false, 'plates', 120, 'Fecha peitoral com máxima estabilidade; controle na volta (2–3s) e pausa rápida fechando'),
      (4,  'rosca-saco',                       true,  2, 5, 6, false, 'plates', 90,  'De costas para a polia baixa com a barra entre as pernas; bíceps sobe para o pico de energia sem atrapalhar peito/pernas'),
      (5,  'rosca-martelo-com-halter',         false, 2, 5, 6, false, 'kg',     90,  'Controle excêntrico, foco em braquial e braquiorradial; dá descanso local ao deltoide anterior'),
      (6,  'prensa-de-ombro-pegada-neutra',    false, 3, 5, 6, false, 'plates', 150, 'Deltoide anterior recuperado após o bloco de bíceps; pegada neutra para poupar o ombro'),
      (7,  'leg-press-horizontal',             true,  2, 5, 6, false, 'plates', 180, 'Maior fadiga sistêmica do dia; pés médio-altos, pontas 15°–20° para fora, quadril colado no banco'),
      (8,  'cadeira-extensora',                false, 2, 5, 6, false, 'plates', 120, 'Pausa de 1s no topo (fortalece vasto medial para estabilidade patelar)'),
      (9,  'cadeira-abdutora',                 false, 3, 6, 8, false, 'plates', 90,  'Sempre depois do Leg Press para não fadigar o glúteo médio antes de empurrar; 1s de pausa aberto (anti-valgo)'),
      (10, 'abdominal-no-banco-declinado',     false, 2, 5, 8, false, 'kg',     90,  'Por último para não fatigar o core antes; enrole o tronco e segure anilha no peito ou atrás da cabeça ao passar de 8 reps')
  ) as v (sort_order, slug, include_warmup, target_sets, target_reps_min, target_reps_max, is_unilateral, load_unit, rest_seconds, notes_fixed)
  join public.exercises e on e.slug = v.slug
  on conflict (routine_id, sort_order) do update set
    exercise_id = excluded.exercise_id,
    include_warmup = excluded.include_warmup,
    target_sets = excluded.target_sets,
    target_reps_min = excluded.target_reps_min,
    target_reps_max = excluded.target_reps_max,
    is_unilateral = excluded.is_unilateral,
    load_unit = excluded.load_unit,
    rest_seconds = excluded.rest_seconds,
    notes_fixed = excluded.notes_fixed;

  delete from public.routine_exercises
  where routine_id = v_routine_a_id
    and sort_order > 10;

  -- Treino B exercises (11)
  insert into public.routine_exercises (
    routine_id,
    exercise_id,
    sort_order,
    include_warmup,
    target_sets,
    target_reps_min,
    target_reps_max,
    is_unilateral,
    load_unit,
    rest_seconds,
    notes_fixed
  )
  select
    v_routine_b_id,
    e.id,
    v.sort_order,
    v.include_warmup,
    v.target_sets,
    v.target_reps_min,
    v.target_reps_max,
    v.is_unilateral,
    v.load_unit,
    v.rest_seconds,
    v.notes_fixed
  from (
    values
      (1,  'peck-deck-invertido',                               true,  2, 6, 8,  false, 'plates', 90,  'Ponto fraco em 1º; fadiga central baixíssima, aquece a cintura escapular e equilibra postura'),
      (2,  'puxada-alta-aberta-pegada-anatomica',               true,  2, 5, 6,  false, 'plates', 150, 'Prioridade de dorsal com pegada e SNC 100% descansados; controle total na subida'),
      (3,  'remada-aberta-unilateral-maquina',                  false, 3, 5, 6,  true,  'plates', 150, 'Peito firme no apoio; quebra a fadiga local entre as duas puxadas verticais'),
      (4,  'puxada-alta-com-triangulo-pegada-anatomica',        false, 2, 5, 6,  false, 'plates', 150, 'Tronco levemente inclinado e estável; fecha costas com melhor rendimento após alternar o plano'),
      (5,  'triceps-maquina-mergulho',                          true,  2, 5, 6,  false, 'plates', 120, 'Sobe do fim do treino para alta tensão mecânica antes da fadiga de pernas; desça controlado sem tranco no fundo'),
      (6,  'extensao-de-triceps-na-polia-caneleira-unilateral', false, 2, 6, 8,  true,  'plates', 90,  'Fecha o bloco de tríceps com o foco ainda alto; use 5–6 se o salto de placa permitir execução limpa'),
      (7,  'cadeira-flexora',                                   true,  3, 5, 6,  false, 'plates', 120, 'Abre cadeia posterior de pernas com apoio estável; excêntrica controlada sem tirar o quadril do banco'),
      (8,  'maquina-de-gluteo-coice-guiado',                    false, 2, 6, 8,  true,  'plates', 90,  'Extensão de quadril guiada para fortalecer glúteo máximo (anti-valgo)'),
      (9,  'panturrilha-na-maquina-em-pe',                      false, 3, 5, 8,  false, 'plates', 90,  'Pausa de 2s no alongamento embaixo (alta tensão no alongamento + mobilidade de tornozelo)'),
      (10, 'pallof-press-na-polia',                             false, 2, 8, 10, true,  'plates', 90,  'Isométrico (2s estendido) para estabilização lombo-pélvica sem prejudicar cargas anteriores'),
      (11, 'extensao-de-punho-na-polia',                        false, 2, 8, 10, false, 'plates', 90,  'Obrigatoriamente por último para preservar a pegada nas costas e proteger os tendões do antebraço')
  ) as v (sort_order, slug, include_warmup, target_sets, target_reps_min, target_reps_max, is_unilateral, load_unit, rest_seconds, notes_fixed)
  join public.exercises e on e.slug = v.slug
  on conflict (routine_id, sort_order) do update set
    exercise_id = excluded.exercise_id,
    include_warmup = excluded.include_warmup,
    target_sets = excluded.target_sets,
    target_reps_min = excluded.target_reps_min,
    target_reps_max = excluded.target_reps_max,
    is_unilateral = excluded.is_unilateral,
    load_unit = excluded.load_unit,
    rest_seconds = excluded.rest_seconds,
    notes_fixed = excluded.notes_fixed;

  delete from public.routine_exercises
  where routine_id = v_routine_b_id
    and sort_order > 11;
end;
$$;

-- -----------------------------------------------------------------------------
-- 3. Bootstrap Invite Code (idempotent, preserves existing uses_count)
-- -----------------------------------------------------------------------------
insert into public.invite_codes (
  code,
  created_by,
  max_uses,
  uses_count,
  expires_at,
  is_active
)
values (
  'AGON-ODISSEIA-2026',
  null,
  50,
  0,
  null,
  true
)
on conflict (code) do update set
  max_uses = greatest(public.invite_codes.max_uses, excluded.max_uses),
  is_active = true;
