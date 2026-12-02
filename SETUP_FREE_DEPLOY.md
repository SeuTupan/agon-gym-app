# AGÔN (Odisseia) — Guia de Deploy & Operação 100% Gratuita

Este guia descreve como operar, distribuir e atualizar o **AGÔN** para você e seus amigos **sem cartão de crédito** e **sem Google Play Console**, usando a infraestrutura gratuita já configurada neste repositório.

---

## 1. Arquitetura 100% Gratuita

| Camada | Serviço | Plano | Uso no AGÔN |
| :--- | :--- | :--- | :--- |
| **Banco, Auth, Realtime & Storage** | Supabase (`sa-east-1`) | Free | Perfis, fichas, treinos, 4 ligas justas, reações em tempo real e bucket privado `progress-photos` |
| **Keep-Alive do Banco** | GitHub Actions | Free | `.github/workflows/supabase-keepalive.yml` faz ping a cada 3 dias para evitar pausa por inatividade |
| **Push Notifications Android** | Firebase Cloud Messaging (FCM v1) | Spark (Free) | Notificações remotas via Expo Push + canais locais de descanso |
| **Atualizações OTA (JS/UI)** | Expo EAS Update | Free | Correções de UI, novas telas e ajustes sem reinstalar o APK |
| **Build & Auto-Update de APK** | GitHub Actions + GitHub Releases | Free | `.github/workflows/android-release.yml` compila, assina com o keystore persistente e publica o APK; o app baixa e abre o instalador nativo |

---

## 2. Primeiro Acesso & Promoção da Conta Admin

1. **Abra o app AGÔN** (ou rode localmente com `npx expo start --android`).
2. Na tela de acesso, selecione **Convite** e cadastre sua conta usando o código inicial:
   - Código de convite inicial: `AGON-ODISSEIA-2026`
3. Assim que sua conta for criada, **Treino A (Anterior)** e **Treino B (Posterior)** com os **21 exercícios oficiais** são clonados automaticamente para o seu perfil.
4. Para ativar o **Painel do Admin** na sua conta, abra o **SQL Editor** do seu projeto Supabase e execute o conteúdo de `supabase/seed_admin.sql` substituindo `<ADMIN_EMAIL>` pelo seu e-mail de cadastro:
   ```sql
   UPDATE public.profiles p
   SET role = 'admin'
   FROM auth.users u
   WHERE p.id = u.id
     AND lower(u.email) = lower('<SEU_EMAIL>');
   ```
5. Toque em **Sincronizar** na aba **Perfil** — o botão **Abrir Painel do Admin** aparecerá imediatamente.

---

## 3. Como Convidar Amigos & Editar Fichas pelo Painel Admin

1. Acesse **Perfil → Abrir Painel do Admin**.
2. Na aba **Convites**, gere um novo código (ex.: `AGON-AMIGOS-01`) e envie o APK + o código para seus amigos.
3. Na aba **Atletas**, toque em qualquer amigo para:
   - Ver adesão dos últimos 14 dias e alertas de atenção/platô;
   - **Clonar Treino A/B Oficial** ou criar novas fichas personalizadas;
   - Reordenar, adicionar/remover exercícios, ativar aquecimento `W`, alterar `placas`/`kg`, séries, descanso e notas fixas;
   - Tocar em **Publicar** — a ficha do amigo exibirá o selo **Admin** assim que sincronizar.
4. Use as abas **Desafios** e **Avisos** para publicar metas semanais na Ágora e avisos de versão.

---

## 4. Como Publicar Atualizações Rápidas (OTA — Sem Reinstalar APK)

Sempre que alterar apenas código TypeScript, telas, estilos ou regras de negócio (sem adicionar novas bibliotecas nativas):

```bash
npx eas update --branch production --message "Melhorias na Ágora e logger"
```

Na próxima abertura do app (ou tocando em **Perfil → Verificar Atualizações**), todos os amigos recebem o aviso **Atualização pronta — Reiniciar agora**.

---

## 5. Como Publicar Nova Versão Nativa APK (Auto-Update via GitHub Releases)

Sempre que adicionar módulos nativos ou quiser lançar uma nova versão do APK:

1. Atualize `"version"` (ex.: `"1.1.0"`) e incremente `"android.versionCode"` (ex.: `2`) em `app.json`.
2. Faça commit na `main`, crie a tag semântica `v*` e envie para o GitHub:
   ```bash
   git add app.json
   git commit -m "chore(release): bump version to 1.1.0"
   git push origin main
   git tag v1.1.0
   git push origin v1.1.0
   ```
3. O workflow `.github/workflows/android-release.yml` executará automaticamente no GitHub Actions:
   - Restaura `google-services.json` e o keystore persistente via GitHub Secrets;
   - Compila e assina `agon-v1.1.0.apk` com a mesma chave (permitindo atualização **in-place** sem perder dados do SQLite/MMKV);
   - Publica o APK em **GitHub Releases**.
4. Dentro do app, `src/services/apkUpdater.ts` detecta a nova tag `v1.1.0`, exibe o banner **Nova versão disponível**, baixa o APK com barra de progresso e abre o instalador nativo do Android.

---

## 6. Validação Local & QA

```bash
# 1. Testes unitários do motor de domínio (placas +0,5, e1RM, W1/W2, PRs, streak, semver)
npm test

# 2. Verificação estrita de tipos TypeScript
npx tsc --noEmit

# 3. Saúde de dependências e plugins nativos Expo SDK 58
npx expo-doctor

# 4. Testes E2E no dispositivo/emulador Android via Maestro
maestro test .maestro/
```

---

## 7. Segurança & Privacidade

- **Nunca** faça commit de `.env`, `.env.local`, `google-services.json`, `agon-release.p12`, `assets/references/` ou `supabase/seed_admin.local.sql` (todos protegidos no `.gitignore`).
- Fotos corporais em **Medidas & Fotos** são gravadas exclusivamente no bucket privado `progress-photos` sob `<auth.uid()>/...`, protegido por Row Level Security no Postgres e no Storage.
