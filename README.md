# Verve Store

E-commerce de vestuário geral e calçados — **React + TypeScript + Tailwind CSS** no front-end e **ASP.NET Core (.NET 9) + Entity Framework Core + SQL Server** no back-end.

Veja a especificação completa em [docs/REQUISITOS.md](./docs/REQUISITOS.md).

## Como rodar localmente

### 1. Subir o SQL Server (Docker)

```bash
docker compose up -d
```

> Se preferir usar um SQL Server local já instalado, ajuste `ConnectionStrings:DefaultConnection` em `backend/src/VerveStore.Api/appsettings.json`.

### 2. Rodar o Back-end (.NET 9 Web API)

```bash
cd backend/src/VerveStore.Api
dotnet run
```

- API disponível em `http://localhost:5000`
- Swagger UI em `http://localhost:5000/swagger`
- Na primeira inicialização, o banco `VerveStoreDb` é criado automaticamente com uma conta demo:
  - **Cliente:** `cliente@vervestore.com.br` / `Verve@123`
  - **Admin:** `admin@vervestore.com.br` / `Admin@123`

### 3. Rodar o Front-end (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

- Aplicação disponível em `http://localhost:5173`
