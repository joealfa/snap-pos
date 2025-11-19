# SnapPos - Point of Sale System

Modern Point of Sale system with .NET 9.0 backend and React 19 frontend.

## 📚 Quick Navigation

### Getting Started
- **[Main Documentation (CLAUDE.md)](CLAUDE.md)** - Complete project architecture and development guidelines
- **[Backend Documentation](app-backend/README.md)** - .NET API setup and development
- **[Frontend Documentation](app-frontend/README.md)** - React app setup and development

### Detailed Guides
- **[API Client Generation (Kiota)](app-frontend/doc/KIOTA-GUIDE.md)** - TypeScript client generation from OpenAPI
- **[Setup Summary](documentation/KIOTA-SETUP-SUMMARY.md)** - Initial Kiota setup documentation

## Project Structure

```
snap-pos/
├── documentation/           # Project-wide documentation
├── app-backend/             # .NET 9.0 Web API
│   ├── src/                 # Source code (Clean Architecture)
│   ├── tests/               # xUnit tests
│   └── README.md            # Backend docs
└── app-frontend/            # React 19 + TypeScript + Vite
    ├── src/                 # Frontend source
    ├── doc/                 # Frontend-specific docs
    └── README.md            # Frontend docs
```

## Tech Stack

### Backend
- **.NET 9.0** - Latest .NET with native OpenAPI support
- **Clean Architecture** - Organized into API, Application, Domain, Infrastructure, and Shared layers
- **API Versioning** - Asp.Versioning 8.1.0 with URL-based versioning
- **OpenAPI** - Automatic documentation generation with versioning

### Frontend
- **React 19** – Latest React features
- **TypeScript (strict)** – Full typing with generated DTOs (Kiota)
- **Vite 7** – Fast dev/build tool
- **Custom CSS Design System** – Replaces Tailwind (tokens + utilities, lean bundle)
- **Kiota** – Type-safe API client generation per API version
- **ESLint (type-aware)** – `recommendedTypeChecked` + React Hooks + Prettier integration
- **Prettier** – Unified formatting; generated code excluded

## Quick Start

### 1. Backend Setup

```bash
cd app-backend
dotnet restore
dotnet build
dotnet run --project src/SnapPos.API
```

The API will start at `http://localhost:5000` with OpenAPI specs at:
- `/openapi/v1.json`
- `/openapi/v2.json`

### 2. Frontend Setup

```bash
cd app-frontend
npm install
npm run dev
```

The React app will start at `http://localhost:5173`

### 3. Generate API Clients (After Backend is Running)

```bash
cd app-frontend
npm run api:update
```

This downloads OpenAPI specs and generates type-safe TypeScript clients.

## Development Workflow

### Backend Development
```bash
cd app-backend
dotnet watch --project src/SnapPos.API  # Auto-reload on changes
dotnet test                              # Run tests
```

### Frontend Development
```pwsh
cd app-frontend
npm run dev            # Start dev server
npm run lint           # Type-aware lint (hooks, promises, unused)
npm run format:check   # Verify formatting (Prettier)
npm run format         # Apply formatting
npm run api:update     # Download + regenerate Kiota clients
```

## Documentation

All documentation is organized and cross-linked for easy navigation:

| Document | Purpose |
|----------|---------|
| `CLAUDE.md` | Main project architecture and AI assistant guidance |
| `app-backend/README.md` | Backend API, versioning, BDD testing |
| `app-frontend/README.md` | Frontend development, CSS system, Kiota usage, formatting |
| `app-frontend/doc/KIOTA-GUIDE.md` | Detailed Kiota client regeneration & troubleshooting |
| `documentation/KIOTA-SETUP-SUMMARY.md` | Initial Kiota configuration summary |

## Key Features

### Backend
- URL-based API versioning (`/api/v1/...`, `/api/v2/...`)
- Separate OpenAPI specs per version
- Clean Architecture with clear layer separation
- Built-in health check endpoints

### Frontend
- Type-safe API calls (Kiota generated clients per version)
- React Query hooks (typed cache + mutations with `void` fire-and-forget pattern)
- Strict TypeScript DTO integration (no `any` usage across hooks/pages)
- Custom CSS tokens & utilities (replaces Tailwind; smaller bundle)
- Prettier + ESLint unified style (no conflicting style rules)
- Generated code excluded from formatting (`/src/api/v1`, `/src/api/v2`)

## API Versioning

The project uses URL-based versioning:

```
/api/v1/health          → API v1 health check
/api/v2/health          → API v2 enhanced health check
/api/v2/health/detailed → API v2 detailed health (new in v2)
```

Each version has its own:
- OpenAPI specification (`/openapi/v1.json`, `/openapi/v2.json`)
- TypeScript client (`src/api/v1/`, `src/api/v2/`)
- Controllers (`Controllers/v1/`, `Controllers/v2/`)

## Contributing

See [`documentation/CONTRIBUTING.md`](documentation/CONTRIBUTING.md) for full contributor guidelines.

Quick start:
1. Read [CLAUDE.md](CLAUDE.md) for architecture & patterns
2. Follow Clean Architecture principles in backend
3. Regenerate clients with `npm run api:update` after backend contract changes
4. Run `npm run lint` & `npm run format:check` before committing; fix with `lint:fix` / `format`
5. Update docs when scripts, env vars, or workflows change
6. Ensure tests pass (`dotnet test` + `npm test` once frontend tests added)

## License

[Your License Here]

---

**[📖 Full Documentation](CLAUDE.md)** | **[🔧 Backend Setup](app-backend/README.md)** | **[⚛️ Frontend Setup](app-frontend/README.md)** | **[🧬 Kiota Guide](app-frontend/doc/KIOTA-GUIDE.md)**

---
### Formatting & Style
Frontend uses Prettier for formatting and ESLint for semantic correctness. Generated Kiota client code is excluded to avoid churn.
Key conventions:
- Prefer `void` before promise-returning calls in event handlers (`onClick={() => { void mutateAsync(); }}`) to satisfy `no-floating-promises`.
- Avoid unnecessary type assertions; rely on DTO shapes from Kiota.
- Use strict nullish handling (`value ?? default`) when DTO fields can be `null`.

### CSS Design System Snapshot
Defined in `src/index.css`:
- Tokens: `--color-*`, spacing scale, radii, shadows
- Utilities: lightweight helpers for layout, typography
- Components: `card`, `badge`, `btn`, modal transitions using data-state attributes

---

## Performance Budget

The frontend enforces a gzip bundle budget via `npm run size:check` (target: total gzip <= 350KB). Adjust threshold in `app-frontend/scripts/size-check.cjs` if needed. This helps prevent unnoticed bundle bloat as features grow.

## Pre-Commit Automation

Husky + lint-staged run automatically on commits (only inside `app-frontend`). They fix and format staged TS/TSX and apply Prettier to other staged text files. If a hook fails, address lint/format issues then re-stage and commit.

## Documentation Placement Rules

- Project-wide or backend-specific docs: place in `documentation/` (e.g., architecture addenda, contributor guides).
- Frontend-only guides: place in `app-frontend/doc/`.
- Do not add a root-level `package.json`; all Node tooling lives exclusively in `app-frontend/`.
- Update cross-links when adding new docs so navigation remains consistent (root README, `documentation/INDEX.md`, `CLAUDE.md`).

Quick checks:
- Adding a new Kiota or build script? Update `app-frontend/README.md`.
- Adding an architectural policy? Update `CLAUDE.md` + `documentation/INDEX.md`.
- Contributor workflow changes (hooks, budgets)? Update `documentation/CONTRIBUTING.md`.
