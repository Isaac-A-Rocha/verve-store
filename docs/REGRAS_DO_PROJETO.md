# Regras do Projeto — Verve Store

Este documento define os padrões obrigatórios de engenharia, configuração, segurança, código limpo e design para todo o desenvolvimento do e-commerce **Verve Store** (`React + TypeScript + Tailwind CSS` e `ASP.NET Core .NET 9 + EF Core + SQL Server`).

---

## 1. Variáveis de Ambiente e Segredos (`.env`)

1. **Zero segredos no código ou em arquivos versionados:**
   - **Nunca** coloque senhas de banco, connection strings com credenciais, chaves JWT (`SecretKey`), tokens de API, chaves de gateway de pagamento ou URLs privadas em `appsettings.json`, `appsettings.Development.json`, `docker-compose.yml`, componentes React ou commits do Git.
2. **Centralização no `.env` da raiz:**
   - Todas as variáveis de ambiente (back-end, front-end e Docker) devem ser centralizadas no arquivo **`.env` na raiz do repositório** (`verve-store/.env`).
   - O arquivo `.env` deve estar sempre listado no `.gitignore` e **nunca** pode ser commitado.
3. **Template obrigatório (`.env.example`):**
   - Sempre que uma nova variável de ambiente for adicionada ao projeto, ela deve ser documentada imediatamente no arquivo **`.env.example`** com um valor de exemplo fictício e seguro.
4. **Validação *Fail-Fast* na inicialização:**
   - A API `.NET` deve validar na subida se variáveis críticas (`ConnectionStrings__DefaultConnection`, `Jwt__SecretKey` com mínimo de 32 caracteres) estão presentes e encerrar com mensagem clara caso estejam ausentes.
5. **Front-end (`VITE_*`):**
   - No React/Vite, apenas variáveis públicas podem receber o prefixo `VITE_` (ex.: `VITE_API_URL`). **Nunca** exponha segredos, chaves privadas ou tokens administrativos com prefixo `VITE_`.

---

## 2. Segurança e LGPD

1. **Autenticação e Senhas:**
   - Senhas devem ser armazenadas exclusivamente com hash forte (**BCrypt**, work factor `>= 11`). Nunca salvar ou logar senhas em texto puro.
   - Access Tokens JWT devem ter expiração curta (ex.: `60 min`) e usar **Refresh Tokens** persistidos no banco com rotação e revogação no logout.
   - O algoritmo e a assinatura JWT (`Issuer`, `Audience`, `Lifetime`, `IssuerSigningKey`) devem ser sempre validados no back-end.
2. **Validação Server-Side Obrigatória:**
   - Validações no front-end servem apenas para UX. Toda regra (CPF, e-mail, senha, estoque, preço, cupom, endereço) deve ser validada novamente no back-end `.NET`.
3. **Proteção de Dados e SQL:**
   - Usar exclusivamente queries parametrizadas via **Entity Framework Core** (nunca concatenar SQL manualmente).
   - **Nunca** armazenar número completo ou CVV de cartão de crédito no banco de dados.
   - Mascarar dados sensíveis quando exibidos em recibos e logs; não logar tokens, senhas ou payloads com dados pessoais sensíveis.
4. **Cabeçalhos e CORS:**
   - Manter `CORS` restrito às origens configuradas no `.env` (nunca `AllowAnyOrigin()` junto com credenciais).
   - Aplicar cabeçalhos básicos de segurança HTTP (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`).
5. **Autorização explícita:**
   - Endpoints protegidos devem declarar `[Authorize]` (e `[Authorize(Roles = "Admin")]` no back-office). Nunca confiar em `userId` ou `role` enviados no body da requisição — ler sempre dos claims do JWT.

---

## 3. Código Limpo e Arquitetura

### 3.1 Back-end (`.NET 9` — Clean Architecture)
- **Separação de camadas:**
  - `VerveStore.Domain`: entidades, enums e regras puras de domínio (sem dependência de frameworks).
  - `VerveStore.Application`: casos de uso (Services), DTOs, contratos/interfaces e validações.
  - `VerveStore.Infrastructure`: `AppDbContext`, EF Core, repositórios, hash de senha, JWT e integrações externas.
  - `VerveStore.Api`: controllers finos (apenas orquestram HTTP/DTOs), middlewares, DI e Swagger.
- **Controllers finos:** nenhuma regra de negócio ou query EF Core direta dentro de Controllers.
- **DTOs explícitos:** nunca retornar entidades do EF Core diretamente nos endpoints (evita *over-posting* e vazamento de campos como `PasswordHash`).
- **Async & CancellationToken:** usar `async/await` com `CancellationToken` em operações de I/O e banco.
- **Tratamento global de erros:** lançar exceções de domínio/aplicação (`AppException`) convertidas pelo middleware global em respostas JSON padronizadas em português, sem vazar *stack traces* em produção.

### 3.2 Front-end (`React + TypeScript + Tailwind CSS`)
- **Tipagem estrita:** TypeScript em modo `strict`, proibindo `any` desnecessário.
- **Camadas claras:** chamadas HTTP centralizadas em `src/services/`, estado global enxuto em `src/contexts/`, componentes reutilizáveis em `src/components/` e páginas em `src/pages/`.
- **Funções pequenas e legíveis:** evitar duplicação de código, manter nomes claros e semânticos e remover código morto, `console.log` de debug e variáveis não utilizadas antes do commit.
- **Sem artefatos de dev na UI do cliente:** não exibir banners de "conta demo", badges técnicos ("Autenticado via JWT") ou textos de debug em telas voltadas ao consumidor final.

---

## 4. Design System Atlético & Natural — Verve Athletics

Todo o front-end deve seguir a identidade visual **Atlética, Moderna e Aconchegante** voltada para **roupas e acessórios esportivos** (inspirada em marcas contemporâneas como On Running, Alo, Track&Field e Lululemon):

1. **Paleta de Tokens (`src/index.css` — Modo Claro e Modo Escuro Suave):**
   - **Modo Claro:** fundo `#F5F5F2` (`--color-cream`), cartões `#FFFFFF` (`--color-surface`), texto `#171A18` (`--color-espresso`), secundário `#5B635E` (`--color-taupe`), bordas `#E2E5E0` (`--color-sand-border`), destaque **Forest Green** `#1E4D3B` (`--color-terracotta`, hover `#15392B`, suave `#E8F2EE`).
   - **Modo Escuro Suave (`:root.dark` — sem preto `#000000`):** fundo grafite-musgo `#161A18`, cartões elevados `#1E2421`, inputs `#262E2A`, bordas `#2F3934`, texto off-white `#F1F3F0`, secundário `#A7B0AA`, destaque Forest Green luminoso `#3A8B6B` (hover `#2F7559`, suave `#1D352B`).
   - **Feedback semântico:** erro (`#C23B3B` claro / `#E26D6D` escuro), sucesso (`#1E7A4C` claro / `#42A874` escuro).
   - **Regra:** usar sempre os tokens do tema (nunca cores hex soltas ou `#000000`) para que Light e Dark Mode funcionem automaticamente em todas as telas.
2. **Tipografia:**
   - **Fonte única moderna:** `Plus Jakarta Sans` (pesos `400`, `500`, `600`, `700`, `800`).
3. **Estética e Categorias Esportivas:**
   - Priorizar **fotografia esportiva luminosa e natural** (corrida, treino, athleisure, acessórios técnicos como garrafas térmicas, mochilas, bonés dry-fit, meias e tênis — evitar estética escura/agressiva de academia genérica ou recortes artificiais).
   - Categorias principais do catálogo: **Corrida**, **Treino**, **Athleisure**, **Calçados** e **Acessórios Esportivos**.
   - Cantos arredondados confortáveis (`rounded-3xl` / `rounded-[28px]` em painéis, `rounded-xl` em inputs/botões, `rounded-full` em badges e seletores), sombras suaves e bastante respiro visual.
   - Telas de autenticação (Login, Cadastro Etapa 1, Recuperar Senha) usam **split-screen emoldurado** sem rodapé pesado de e-commerce.
   - Reutilizar os componentes base (`VerveBrand`, `CozyField`, `AuthCozyLayout`, `StoreHeader`) antes de criar variações novas.

---

## 5. Fluxo de Git e Qualidade

1. **Commits claros (Conventional Commits):**
   - Usar prefixos semânticos: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `style:`, `test:`.
2. **Verificação antes de cada commit:**
   - Back-end compilando com **0 erros** (`dotnet build backend/VerveStore.sln`).
   - Front-end passando em `tsc -b && vite build` com **0 erros** (`npm run build`).
   - Conferir `git status` para garantir que `.env`, `bin/`, `obj/`, `node_modules/` e `*.tsbuildinfo` não sejam enviados ao repositório.
