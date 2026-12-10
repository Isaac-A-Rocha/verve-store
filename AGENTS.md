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

4. **Design System Editorial (`VERVE STUDIO`):**
   - Use os tokens definidos em `frontend/src/index.css` (`canvas #FAF9F6`, `surface #FFFFFF`, `ink #111111`, `line #E5E1D8`, `danger #B91C1C`, `success #166534`) e a tipografia `Instrument Serif` + `Plus Jakarta Sans`.
   - Mantenha a estética editorial de marca real de vestuário (fotografia realista, bordas `2px`, espaçamento generoso, sem visual de template genérico ou rodapé pesado em telas de autenticação).

5. **Validação obrigatória antes de concluir:**
   - Execute `dotnet build backend/VerveStore.sln` e `npm --prefix frontend run build` sem erros e verifique que `.env` não está sendo versionado.
