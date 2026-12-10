# Especificação de Requisitos & Arquitetura — Verve Store

Documento consolidado de requisitos funcionais, não-funcionais, jornadas de usuário, modelo de dados, design system e arquitetura técnica para o e-commerce **Verve Store** ([verve-store](https://github.com/Isaac-A-Rocha/verve-store)).

> [!NOTE]
> Todos os fluxos, campos, filtros e tokens de design abaixo foram extraídos diretamente do arquivo Figma (`DRIP STORE - DIGITAL COLLEGE`, 3 Sprints em Desktop `1440px` e Mobile `375px`), adaptados para o e-commerce de **vestuário geral e calçados** (**Verve Store**) na stack **React + .NET + SQL Server**.

---

## 1. Visão Geral e Decisões Definidas

| Item | Definição Fechada |
| :--- | :--- |
| **Nome / Marca** | **Verve Store** (`verve-store`) |
| **Segmento** | E-commerce B2C de **roupas e acessórios esportivos** (corrida, treino, athleisure, calçados e equipamentos — apenas peças novas) |
| **Front-end** | **React + TypeScript + Vite + Tailwind CSS** |
| **Back-end** | **ASP.NET Core Web API (.NET 9)** com arquitetura em camadas (Controllers, Services, Repositories/EF Core) |
| **Banco de Dados** | **SQL Server** + **Entity Framework Core** (suporte a SQL Server local e `docker-compose.yml` com SQL Server 2022) |
| **Identidade Visual** | Design System **Atlético & Natural** (`#F5F5F2`, `#FFFFFF`, `#171A18`, `#1E4D3B` Forest Green, fonte `Plus Jakarta Sans`) |
| **Pagamento e Frete** | Simulados na API .NET (Cartão de Crédito, Boleto e Pix; tabela de frete por CEP/região) + **ViaCEP real** para endereço |
| **Estratégia** | Desenvolvimento **Full-Stack desde a Fase 1** (banco + API .NET + front-end React integrados por entrega) |

### Adaptações em Relação ao Figma Original

1. **Branding:** Substituição de *Drip Store / Digital Store* por **Verve Store** em logo, cabeçalho, rodapé, formulários e recibo.
2. **Categorias Esportivas:** Categorias focadas em fitness e esporte no geral: `Corrida`, `Treino`, `Athleisure`, `Calçados` e `Acessórios Esportivos` (garrafas térmicas, mochilas, bonés dry-fit, meias de compressão, straps/faixas).
3. **Grade de Tamanhos Dinâmica:** No lugar de apenas `39–43`, cada produto define sua grade conforme a categoria: roupas (`PP`, `P`, `M`, `G`, `GG`, `XG`), calças (`36`–`48`), calçados (`34`–`45`) e acessórios (`Único`).
4. **Filtro "Novo / Usado" Removido:** Catálogo exclusivo de peças novas (mais limpo e coerente com a proposta).
5. **Formulários Completos:** Inclusão dos campos **Senha / Confirmar Senha** no cadastro (Etapa 2) e **Número / UF** no endereço de entrega.

---

## 2. Mapa de Fluxos do Sistema

```mermaid
flowchart LR
    Home["Home (Vitrine)"] --> Catalogo["Listagem e Filtros"]
    Home --> Produto["Detalhes do Produto"]
    Catalogo --> Produto
    Produto --> MiniCart["Mini-Cart Modal"]
    MiniCart --> Carrinho["Página do Carrinho"]
    Carrinho --> Auth{"Usuário Logado?"}
    Auth -- Não --> Login["Login / Cadastro"]
    Login --> Checkout["Checkout (Entrega e Pagamento)"]
    Auth -- Sim --> Checkout
    Checkout --> Sucesso["Página de Sucesso e Recibo"]
    Sucesso --> Pedidos["Área do Cliente: Meus Pedidos"]
    Home --> Conta["Área do Cliente (Perfil / Informações)"]
```

---

## 3. Requisitos Funcionais (RF)

### 3.1 Navegação Global, Header e Footer

- **RF-01 — Cabeçalho Responsivo:** Exibir logo **Verve Store**, barra de busca global (`"Pesquisar produto..."`), menu principal (`Home`, `Produtos`, `Categorias`, `Meus Pedidos`), ações de conta (`Cadastre-se` + `Entrar`, ou `Olá <Primeiro Nome>` quando autenticado) e ícone do carrinho com badge numérico em tempo real.
- **RF-02 — Navegação Mobile (`375px`):** Drawer lateral de menu (com links das páginas e, quando logado, `Minhas Informações`, `Meus Pedidos` e `Métodos de Pagamento`) e barra de busca expansível (`Search open`).
- **RF-03 — Rodapé Institucional:** Logo, descrição da loja, redes sociais, coluna **Informação** (`Sobre a Verve Store`, `Segurança`, `Wishlist`, `Blog`, `Trabalhe conosco`, `Meus Pedidos`), coluna **Categorias**, coluna **Contato** e copyright `@ 2026 Verve Store`.

### 3.2 Sprint 1 — Vitrine, Catálogo e Produto

- **RF-04 — Homepage (Hero Carousel):** Carrossel de banners promocionais vindos da API com selo, título, descrição, imagem, botão CTA (`Ver Ofertas`) e paginação por indicadores.
- **RF-05 — Coleções em Destaque (3 Cards):** Cards promocionais de coleções de vestuário com badge de desconto (ex.: `30% OFF`), título, imagem e botão `Comprar` direcionando para a listagem filtrada.
- **RF-06 — Atalhos de Categorias:** Faixa clicável de ícones por categoria (`Camisetas`, `Calças`, `Jaquetas`, `Bonés`, `Tênis`) que abre o catálogo filtrado.
- **RF-07 — Produtos em Alta:** Grade com 8 produtos em destaque (4 colunas desktop / 2 mobile) + link `Ver todos`. Cada card exibe imagem, badge de desconto (quando aplicável), categoria, nome, preço riscado e preço atual.
- **RF-08 — Oferta Especial:** Bloco de destaque único para peça/coleção especial com imagem, selo `Oferta especial`, título, descrição e botão `Ver Oferta`.
- **RF-09 — Busca e Listagem de Produtos:** Exibir termo/categoria pesquisada, contador total (`Resultados para "<termo>" — X produtos`), paginação no servidor e ordenação (`Mais relevantes`, `Menor preço`, `Maior preço`, `Mais recentes`, `Maior desconto`).
- **RF-10 — Filtros Combinados:** Filtragem via query params na API (sidebar no desktop / drawer no mobile) por:
  - **Marca** (multi-seleção);
  - **Categoria / Estilo** (multi-seleção);
  - **Gênero** (`Masculino`, `Feminino`, `Unissex`);
  - **Tamanho** (dinâmico conforme peças disponíveis) e **Faixa de Preço**.
- **RF-11 — Detalhes do Produto:** Breadcrumb, galeria de fotos com setas e miniaturas, título, metadados (`<Categoria> | <Marca> | REF:<SKU>`), avaliação média + estrelas + contagem, preço, descrição, **seletor de tamanho dinâmico** (com bloqueio de esgotados), **seletor de cor** (swatches), botão **`COMPRAR`** e seção **Produtos Relacionados** (4 cards).

### 3.3 Sprint 2 — Carrinho, Checkout e Confirmação

- **RF-12 — Mini-Cart Modal:** Popover no Header listando itens adicionados, valor total e botões `Esvaziar` e `Ver Carrinho`.
- **RF-13 — Página do Carrinho:** Lista/tabela `MEU CARRINHO` com imagem, nome, tamanho, cor, stepper de quantidade (`-` / `+` validando estoque na API), `Remover item`, valor unitário e subtotal.
- **RF-14 — Cupom de Desconto:** Aplicação de código promocional validado no back-end (vigência, percentual ou valor fixo, pedido mínimo e limite de uso).
- **RF-15 — Cálculo de Frete + ViaCEP:** Consulta de CEP integrando **ViaCEP** (para validar CEP e obter cidade/UF) e regra de frete simulada no back-end .NET (valor e prazo estimado, com suporte a frete grátis acima de um valor configurável).
- **RF-16 — Resumo do Pedido:** Card lateral (e versão minimizada/fixa no mobile) exibindo `Subtotal`, `Frete`, `Desconto`, `Total`, parcelamento (`ou 10x de R$ ... sem juros`) e botão `Continuar`.
- **RF-17 — Checkout (Confirmação de Compra):** Formulário com pré-preenchimento dos dados do usuário logado:
  - **Informações Pessoais:** Nome Completo\*, CPF\* (validação de dígitos), E-mail\*, Celular\*;
  - **Informações de Entrega:** CEP\* (autocompletar via ViaCEP), Endereço\*, Número\*, Bairro\*, Cidade\*, UF\*, Complemento;
  - **Informações de Pagamento (simulado na API):** seleção entre **Cartão de Crédito** (Nome, Número, Validade, CVV, parcelas — armazenando apenas titular e últimos 4 dígitos mascarados), **Boleto Bancário** (gera linha digitável simulada) e **Pix** (gera código copia-e-cola simulado).
- **RF-18 — Página de Sucesso e Recibo:** Confirmação com número do pedido gerado, resumo pessoal, endereço, pagamento mascarado (`************2020`), itens, total, botão **`Imprimir Recibo`** (`@media print`) e **`Voltar para Home`**.

### 3.4 Sprint 3 — Autenticação e Área do Cliente

- **RF-19 — Login:** Autenticação via `POST /api/auth/login` (e-mail + senha) com JWT, link `Esqueci minha senha` (fluxo de redefinição com token temporário) e botões preparados para OAuth (Google/Facebook).
- **RF-20 — Criação de Conta (2 Etapas):**
  - *Etapa 1:* E-mail inicial (validando duplicidade na API);
  - *Etapa 2:* Dados pessoais (+ Senha e Confirmação), endereço com autocompletar ViaCEP e checkbox opt-in de ofertas (LGPD).
- **RF-21 — Meus Pedidos:** Histórico paginado de pedidos do cliente com miniatura, `Pedido nº`, itens e badge de status (`Aguardando pagamento`, `Em preparação`, `Produto em trânsito`, `Finalizado`, `Cancelado`).
- **RF-22 — Minhas Informações:** Visualização e edição dos dados pessoais e endereço de entrega padrão.
- **RF-23 — Métodos de Pagamento:** Gerenciamento de cartões salvos de forma mascarada (apenas bandeira, titular e últimos 4 dígitos para simulação de checkout rápido).

### 3.5 Back-office Administrativo

- **RF-24 — Gestão de Catálogo e Estoque (Role `Admin`):** Endpoints protegidos (e painel web simples) para cadastrar/editar produtos, variantes (cor, tamanho, estoque), categorias, marcas, banners e cupons.
- **RF-25 — Gestão de Pedidos (Role `Admin`):** Consultar pedidos e atualizar status (ex.: `Em preparação` → `Produto em trânsito` → `Finalizado`).

---

## 4. Requisitos Não-Funcionais (RNF)

- **RNF-01 — Responsividade:** Fidelidade visual para Mobile (`375px`), Tablet (`768px`) e Desktop (`1440px`).
- **RNF-02 — Segurança e LGPD:** Hash de senha com `BCrypt`/`ASP.NET PasswordHasher`, autenticação JWT com expiração e refresh token, autorização por roles (`Customer` / `Admin`), validação de entrada via FluentValidation/DataAnnotations, e **zero armazenamento** de número completo ou CVV de cartão no SQL Server.
- **RNF-03 — Integridade Transacional:** Criação de pedido com baixa de estoque em transação SQL (`IDbContextTransaction`) para evitar venda acima do estoque disponível.
- **RNF-04 — Performance e Paginação:** Consultas com `AsNoTracking()`, índices SQL em `Slug`, `SkuRef`, `Email`, `OrderNumber`, paginação server-side e lazy loading de imagens no React.
- **RNF-05 — Persistência do Carrinho:** Carrinho no `localStorage` para visitantes, mesclado automaticamente ao carrinho do usuário no SQL Server após login.
- **RNF-06 — Documentação e Testes:** Swagger/OpenAPI habilitado na API .NET, migrations versionadas do EF Core com seed inicial de vestuário real e testes unitários/integração nos serviços críticos (preço, cupom, estoque e checkout).

---

## 5. Modelo de Dados (SQL Server / EF Core)

```mermaid
erDiagram
    USERS ||--o{ ADDRESSES : possui
    USERS ||--o{ ORDERS : realiza
    USERS ||--o{ REVIEWS : escreve
    USERS ||--o{ SAVED_PAYMENT_METHODS : salva
    CATEGORIES ||--o{ PRODUCTS : agrupa
    BRANDS ||--o{ PRODUCTS : fabrica
    PRODUCTS ||--|{ PRODUCT_VARIANTS : possui
    PRODUCTS ||--o{ PRODUCT_IMAGES : exibe
    PRODUCTS ||--o{ REVIEWS : recebe
    ORDERS ||--|{ ORDER_ITEMS : contem
    PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : referencia
    COUPONS ||--o{ ORDERS : aplica

    USERS {
        uniqueidentifier Id PK
        nvarchar FullName
        varchar Cpf UK
        nvarchar Email UK
        varchar Phone
        nvarchar PasswordHash
        varchar Role
        bit MarketingOptIn
        datetime2 CreatedAt
    }
    ADDRESSES {
        uniqueidentifier Id PK
        uniqueidentifier UserId FK
        varchar ZipCode
        nvarchar Street
        varchar Number
        nvarchar Complement
        nvarchar Neighborhood
        nvarchar City
        char State
        bit IsDefault
    }
    PRODUCTS {
        uniqueidentifier Id PK
        uniqueidentifier CategoryId FK
        uniqueidentifier BrandId FK
        varchar SkuRef UK
        nvarchar Name
        varchar Slug UK
        nvarchar Description
        decimal BasePrice
        decimal DiscountPrice
        varchar Gender
        bit IsFeatured
        bit IsActive
    }
    PRODUCT_VARIANTS {
        uniqueidentifier Id PK
        uniqueidentifier ProductId FK
        varchar Size
        nvarchar ColorName
        varchar ColorHex
        int Stock
    }
    ORDERS {
        uniqueidentifier Id PK
        uniqueidentifier UserId FK
        uniqueidentifier CouponId FK
        varchar OrderNumber UK
        varchar Status
        decimal Subtotal
        decimal ShippingCost
        decimal DiscountAmount
        decimal Total
        varchar PaymentMethod
        varchar CardHolderMasked
        varchar CardLast4
        nvarchar ShippingSnapshotJson
        datetime2 CreatedAt
    }
```

---

## 6. Arquitetura Técnica & Estrutura do Repositório

Monorepo organizado em `verve-store/`:

```text
verve-store/
├── docker-compose.yml              # SQL Server 2022 pronto para desenvolvimento local
├── docs/
│   └── REQUISITOS.md               # Esta especificação versionada no Git
├── backend/                        # Solução .NET 9 (VerveStore.sln)
│   └── src/
│       ├── VerveStore.Api/         # Controllers, Middlewares, Swagger, Auth JWT, DI
│       ├── VerveStore.Application/ # DTOs, Services, Validators, Interfaces
│       ├── VerveStore.Domain/      # Entidades, Enums, Regras de Domínio
│       └── VerveStore.Infrastructure/ # AppDbContext, EF Core Migrations, Seed, ViaCEP Client
└── frontend/                       # React 19 + TypeScript + Vite + Tailwind CSS
    └── src/
        ├── api/                    # Cliente HTTP (Axios/Fetch) + interceptors JWT
        ├── components/             # UI base (Button, Input, Badge, Modal, Header, Footer, ProductCard)
        ├── contexts/               # AuthContext, CartContext
        ├── pages/                  # Home, ProductList, ProductDetail, Cart, Checkout, OrderSuccess, Login, Register, Account
        ├── routes/                 # React Router + PrivateRoute / AdminRoute
        └── styles/                 # Tokens CSS extraídos do Figma
```

### Principais Endpoints REST (.NET Web API)

| Módulo | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/forgot-password`, `GET /api/auth/me` |
| **Catálogo** | `GET /api/products` (busca, filtros, ordenação, paginação), `GET /api/products/{slug}`, `GET /api/products/featured`, `GET /api/categories`, `GET /api/brands`, `GET /api/banners` |
| **Frete & Cupom** | `GET /api/shipping/cep/{cep}` (ViaCEP + cálculo), `POST /api/coupons/validate` |
| **Carrinho** | `GET /api/cart`, `POST /api/cart/items`, `PATCH /api/cart/items/{id}`, `DELETE /api/cart/items/{id}`, `DELETE /api/cart` |
| **Pedidos** | `POST /api/orders` (checkout transacional), `GET /api/orders/me`, `GET /api/orders/{orderNumber}` |
| **Perfil** | `GET /api/account/profile`, `PUT /api/account/profile`, `GET /api/account/payment-methods`, `DELETE /api/account/payment-methods/{id}` |
| **Admin** | `CRUD /api/admin/products`, `PATCH /api/admin/orders/{id}/status`, `CRUD /api/admin/coupons` |

---

## 7. Design System (Tokens do Figma)

### Paleta de Cores

| Token | Hex | Uso |
| :--- | :--- | :--- |
| `primary` | `#C92071` | Cor principal, CTAs primários, links ativos |
| `tertiary` | `#991956` | Hover / destaque escuro |
| `secondary` | `#B5B6F2` | Acentos secundários |
| `dark-gray` | `#1F1F1F` | Títulos e fundo do footer |
| `dark-gray-2` | `#474747` | Texto de corpo |
| `dark-gray-3` | `#666666` | Labels e textos auxiliares |
| `light-gray` | `#8F8F8F` | Placeholders e preços riscados |
| `light-gray-2` | `#CCCCCC` | Bordas e divisores |
| `light-gray-3` | `#F5F5F5` | Fundos de seção e inputs |
| `white` | `#FFFFFF` | Cards e fundo principal |
| `warning` | `#F6AA1C` | Botão `COMPRAR`, estrelas e alertas |
| `success` | `#52CA76` | Confirmações e status positivo |
| `error` | `#EE4266` | Erros de formulário e status cancelado |

### Tipografia (`Inter`)

- **Desktop:** `H1` `64px/66px`, `H2` `48px/50px`, `H3` `32px/36px`, `H4` `28px/36px`, `Text Large` `24px`, `Medium` `18px`, `Small` `16px`, `X-Small` `14px`, `Tiny` `12px`.
- **Mobile:** `H1` `48px`, `H2` `32px`, `H3` `24px`, `H4` `22px`, `Text Large` `20px`, `Medium` `16px`, `Small` `14px`, `X-Small / Tiny` `12px`.

---

## 8. Roadmap de Desenvolvimento Full-Stack

1. **Entrega 0 — Fundação do Repositório:** Setup do monorepo (`backend` .NET 9 + EF Core + SQL Server + `docker-compose.yml` + `frontend` React/Vite/Tailwind), Design System, migrations iniciais e seed de produtos de vestuário.
2. **Entrega 1 (Sprint 1) — Vitrine & Catálogo:** API de catálogo/filtros/busca + Header/Footer, Home, Listagem de Produtos e Página de Detalhes com grade dinâmica (tamanhos/cores).
3. **Entrega 2 (Sprint 2) — Carrinho & Checkout:** API de carrinho, cupom, frete (ViaCEP) e pedido transacional + Mini-Cart Modal, Página do Carrinho, Checkout e Tela de Sucesso com recibo imprimível.
4. **Entrega 3 (Sprint 3) — Autenticação & Área do Cliente:** JWT Auth + Login, Cadastro em 2 etapas, Meus Pedidos, Minhas Informações e Métodos de Pagamento.
5. **Entrega 4 — Back-office Admin & Polimento:** Painel administrativo de produtos/estoque/status de pedidos, testes automatizados e revisão responsiva final.
