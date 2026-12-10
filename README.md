# Verve Store (Verve Athletics)

E-commerce de **roupas e acessórios esportivos** (corrida, treino, athleisure, calçados e equipamentos) — **React + TypeScript + Tailwind CSS** no front-end e **ASP.NET Core (.NET 9) + Entity Framework Core + SQL Server** no back-end.

## Documentação

- [Especificação de Requisitos & Arquitetura](./docs/REQUISITOS.md)
- [Regras do Projeto (`.env`, Segurança, Código Limpo e Design System)](./docs/REGRAS_DO_PROJETO.md)

## Como rodar localmente

### 1. Configurar variáveis de ambiente (`.env`)

Todas as variáveis e credenciais ficam centralizadas em um único arquivo `.env` na raiz do repositório (ignorado pelo Git):

```bash
cp .env.example .env
```

Edite o `.env` conforme seu ambiente (`.\SQLEXPRESS` local no Windows ou SQL Server via Docker).

### 2. Banco de Dados (SQL Server)

- **Windows com SQL Server Express (`.\SQLEXPRESS`):** basta manter o serviço ativo (padrão no `.env.example`).
- **Docker:** descomente a connection string do Docker no `.env` e rode:

```bash
docker compose up -d
```

### 3. Back-end (.NET 9 Web API)

Abra `backend/VerveStore.sln` no Visual Studio (`F5` no perfil `http`) ou rode pelo terminal:

```bash
cd backend/src/VerveStore.Api
dotnet run
```

- API disponível em `http://localhost:5000`
- Swagger UI em `http://localhost:5000/swagger`
- Contas seed em desenvolvimento:
  - **Cliente:** `cliente@vervestore.com.br` / `Verve@123`
  - **Admin:** `admin@vervestore.com.br` / `Admin@123`

### 4. Front-end (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

- Aplicação disponível em `http://localhost:5173`
