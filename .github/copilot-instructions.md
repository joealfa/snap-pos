# Copilot Instructions for snap-pos

## Project Overview
snap-pos is a modern Point of Sale (POS) platform with a .NET 9 Web API backend and a React 19 + TypeScript frontend. The solution already follows a Clean Architecture layout, supports URL-based API versioning, and integrates generated TypeScript clients via Microsoft Kiota.

## Repository Layout
- `README.md` – root quick start and navigation guide.
- `CLAUDE.md` – architectural overview and development conventions (mirrors most guidance here).
- `app-backend/` – ASP.NET Core 9 Web API solution (`SnapPos.sln`) with API/Application/Domain/Infrastructure/Shared projects plus tests.
- `app-frontend/` – React 19 + TypeScript Vite app with generated Kiota clients, hooks, pages, and a custom CSS design system (Tailwind removed).
- `documentation/` – auxiliary docs such as Kiota setup summaries.

## Existing Documentation
- `app-backend/README.md` – backend run commands, Clean Architecture layer summary, API versioning and OpenAPI instructions.
- `app-frontend/README.md` – frontend dev workflow, Kiota usage, npm scripts, and project structure guidance.
- `app-frontend/doc/KIOTA-GUIDE.md` – detailed Kiota client regeneration tutorial and troubleshooting notes.
- `documentation/KIOTA-SETUP-SUMMARY.md` – recap of initial Kiota configuration steps.
- `CLAUDE.md` – curated reference that links the entire documentation set and reiterates key practices.

## Backend API (`app-backend/`)

### Tech Stack & Architecture
- Target framework: .NET 9.0 with nullable reference types enabled.
- Clean Architecture: `SnapPos.API` (presentation), `SnapPos.Application` (use cases), `SnapPos.Domain` (entities, value objects, enums), `SnapPos.Infrastructure` (EF Core + repositories + Unit of Work), and `SnapPos.Shared` (cross-cutting helpers).
- API versioning uses `Asp.Versioning` URL segments plus .NET 9 native OpenAPI docs per version via `OpenApiConfiguration` and `ApiVersioningExtensions`.

### Application Layer Notes
- Services (`SnapPos.Application/Services`) enforce business rules: e.g., `ProductService` guarantees unique SKUs, validates categories, and applies soft delete flags; `SaleService` orchestrates transactional workflows, stock updates, 10% tax calculations, payment capture, and rollback-on-error handling.
- DTOs in `SnapPos.Application/DTOs` decouple HTTP models from domain entities.
- Interfaces under `SnapPos.Application/Interfaces` define repository contracts and Unit of Work patterns consumed both by services and infrastructure.

### Domain & Data Modeling
- Entities derive from `BaseEntity`, capturing `Id`, `CreatedAt`, `UpdatedAt`, and soft delete markers (`IsDeleted`).
- EF Core configurations (`SnapPos.Infrastructure/Persistence/Configurations`) enforce precision, constraints, and relationships. Notable behaviors: unique index on `Product.Sku`, query filter excluding deleted products, restrictive deletes on category-product relationships, and precision settings for monetary values.
- Enumerations such as `SaleStatus` and `PaymentStatus` reside in `SnapPos.Domain/Enums` to standardize workflow states.

### Infrastructure & Persistence
- `DependencyInjection.cs` wires SQL Server (`ApplicationDbContext`) via the `DefaultConnection` string, sets migration assembly, and registers repositories plus Unit of Work.
- Repositories implement targeted queries (`ProductRepository.GetLowStockProductsAsync`, `SaleRepository.GetWithDetailsAsync`) and expose transactional helpers (UnitOfWork with `BeginTransactionAsync`/`CommitTransactionAsync`).
- `ApplicationDbContext` auto-applies configurations, seeds audit timestamps, and assigns IDs on insert.

### API Layer & Versioning
- Controllers organized by version (`Controllers/v1`, `Controllers/v2`) with `[ApiVersion]` attributes and `Route("api/v{version:apiVersion}/[controller]")` templates.
- Version coverage today: v1 exposes CRUD for products, categories, customers, and sales (including completion/cancellation endpoints); v2 currently extends health diagnostics via `HealthController`.
- Development-only OpenAPI documents hosted at `/openapi/v1.json` and `/openapi/v2.json`; `Program.cs` maps them when `IHostEnvironment.IsDevelopment()` is true.
- Error handling pattern: services throw `InvalidOperationException` for domain validation failures; controllers translate to `400 Bad Request` payloads with a message shape `{ message = ... }`.

### Testing & Tooling
- Tests reside in `tests/SnapPos.API.Tests/` (xUnit). Add coverage alongside new endpoints or services.
- Standard commands (also in docs): `dotnet restore`, `dotnet watch --project src/SnapPos.API`, `dotnet test`. Use User Secrets (ID `55d682d2-6823-4269-9897-e523a8ea9db5`) for local sensitive configuration.

## Frontend App (`app-frontend/`)

### Tech Stack & Structure
- React 19 + TypeScript, bundled with Vite 7, styled via a custom CSS token/utility system (no Tailwind).
- React Router manages POS (`/`), product (`/products`), and sales (`/sales`) pages from `src/pages`.
- State/query management handled by TanStack Query (`QueryProvider`), with React Query Devtools enabled in development.

### Data Access Patterns
- Generated Kiota clients live in `src/api/v1` and `src/api/v2`; `apiClientFactory.ts` builds authenticated/typed clients pointing to the backend.
- Hooks (`src/hooks`) encapsulate API usage: e.g., `useProducts`/`useSearchProducts` call `apiV1.api.v1.products`; `useSales` coordinates with sales endpoints and invalidates caches after mutations; `useCart` maintains client-side cart state shared via `CartProvider`.
- POS flow: `PosPage` searches catalog items, `CartSidebar` handles line-item adjustments and posts sales via `useCreateSale`, mirroring backend transactional expectations (discounts, payment payloads, inventory updates).

### Commands & Tooling
- Primary scripts: `npm run dev`, `npm run build`, `npm run lint`, `npm run lint:fix`, `npm run preview`, `npm run format`, `npm run format:check`.
- Kiota scripts (backend must expose OpenAPI): `npm run api:update`, `npm run api:download`, `npm run api:generate`, plus version-specific generators.
- Environment overrides reside in `.env.local` (`VITE_API_BASE_URL`).

## Cross-Cutting Guidance
- Maintain parity between backend controllers, DTOs, and generated Kiota clients; run `npm run api:update` after backend contract changes.
- Honor transactional safeguards in the backend (stock adjustments, tax calculation, rollback semantics).
- Update corresponding README/guide whenever workflows or scripts evolve (formatting, linting, generation).
- Preserve soft delete behavior (`IsDeleted`) in queries and service logic.
- Prioritize data integrity, audit trails, and PCI-aligned practices for any payment enhancements.
- Keep generated folders (`src/api/v1`, `src/api/v2`) untouched—regenerate instead of manual edits.
- Use nullish coalescing for optional DTO fields (`value ?? fallback`).
- Event handler mutations should use the `void` pattern: `onClick={() => { void mutation.mutateAsync(payload); }}`.
- Avoid unnecessary type assertions; rely on Kiota DTO types & React Query generics.
- Prettier governs formatting; ESLint is configured with type-aware rules + Prettier integration.

## Contribution Checklist
- Review `CLAUDE.md`, root `README.md`, backend & frontend READMEs before changes.
- Add/update unit + BDD (Reqnroll) tests for new backend behaviors; consider frontend tests for critical flows.
- Regenerate OpenAPI specs & Kiota clients after contract changes; commit resulting artifacts.
- Run `npm run lint` & `npm run format:check` (frontend) before committing.
- Document notable changes in the appropriate markdown file.
- Confirm mutation side-effects invalidate necessary React Query caches.

---
These instructions reflect the current codebase as of November 2025; keep this file synchronized with architectural or workflow changes (formatting, hooks patterns, DTO evolution) as the platform matures.
