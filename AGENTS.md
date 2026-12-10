# Regras Obrigatórias — Verve Store

Antes de criar ou alterar qualquer arquivo neste repositório, siga rigorosamente estas regras (detalhes completos em `docs/REGRAS_DO_PROJETO.md`):

1. **Variáveis de ambiente centralizadas no `.env`:**
   - **Nunca** coloque senhas, connection strings com credenciais, chaves JWT ou tokens em `appsettings*.json`, `docker-compose.yml` ou no código-fonte.
   - Centralize todas as variáveis no `.env` da raiz (ignorado no Git) e mantenha `.env.example` sempre atualizado com valores fictícios.
   - No front-end Vite, apenas variáveis públicas usam `VITE_`. Nunca exponha segredos com `VITE_`.

2. **Segurança em primeiro lugar:**
   - Hash de senhas com BCrypt; JWT com validação completa + Refresh Token com rotação; validação obrigatória no back-end (.NET) para toda entrada do usuário.
   - Apenas queries parametrizadas via EF Core; nunca armazenar número completo ou CVV de cartão; nunca confiar em `userId`/`role` vindos do body.

3. **Código limpo e arquitetura:**
   - Respeite a separação `Domain` / `Application` / `Infrastructure` / `Api`. Controllers devem ser finos e sempre retornar DTOs (nunca entidades do EF Core).
   - No React/TypeScript: modo `strict`, sem `any`, sem duplicação, sem código morto e sem banners/badges de debug ou "conta demo" visíveis na UI do cliente.

4. **Design System Atlético & Natural (`verve athletics` — Roupas & Acessórios Esportivos):**
   - Segmento da loja: **fitness, corrida, treino, athleisure, calçados e acessórios esportivos** (garrafas térmicas, mochilas, bonés dry-fit, meias de compressão, etc.).
   - Use os tokens definidos em `frontend/src/index.css` (`cream #F5F5F2`, `surface #FFFFFF`, `espresso #171A18`, `taupe #5B635E`, `sand-border #E2E5E0`, destaque Forest Green `#1E4D3B`, `danger #C23B3B`, `success #1E7A4C`) e a fonte moderna `Plus Jakarta Sans`.
   - Mantenha uma estética esportiva limpa, luminosa, moderna e aconchegante (estilo On Running / Alo / Track&Field, cantos arredondados `rounded-xl`/`rounded-3xl`, sem visual escuro agressivo de academia genérica e sem rodapé pesado em telas de autenticação).

5. **Validação obrigatória antes de concluir:**
   - Execute `dotnet build backend/VerveStore.sln` e `npm --prefix frontend run build` sem erros e verifique que `.env` não está sendo versionado.
