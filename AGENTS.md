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

4. **Design System Aconchegante & Natural (`verve store`):**
   - Use os tokens definidos em `frontend/src/index.css` (`cream #F7F3EE`, `surface #FFFDFB`, `espresso #261F1B`, `taupe #6E6259`, `sand-border #E7DDD3`, `terracotta #B45F3E`, `danger #C2413B`, `success #2F7D57`) e a fonte moderna `Plus Jakarta Sans`.
   - Mantenha uma estética moderna, quente e aconchegante (fotografia com luz natural dourada, cantos arredondados macios `rounded-xl`/`rounded-3xl`, sombras suaves, sem concreto frio, sem fonte serifada rígida e sem rodapé pesado em telas de autenticação).

5. **Validação obrigatória antes de concluir:**
   - Execute `dotnet build backend/VerveStore.sln` e `npm --prefix frontend run build` sem erros e verifique que `.env` não está sendo versionado.
