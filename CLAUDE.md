# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 📚 Documentation Structure

- **[CLAUDE.md](CLAUDE.md)** - This file: Main project architecture and development guidelines
- **[documentation/](documentation/)** - Project-wide documentation
  - [KIOTA-SETUP-SUMMARY.md](documentation/KIOTA-SETUP-SUMMARY.md) - API client generation setup summary
  - [CONTRIBUTING.md](documentation/CONTRIBUTING.md) - Contributor workflow & standards
  - Placement rules: Shared/backend docs → `documentation/`; frontend-only guides → `app-frontend/doc/`; no root-level Node package.json.
- **[app-backend/README.md](app-backend/README.md)** - Backend API documentation
- **[app-frontend/README.md](app-frontend/README.md)** - Frontend development guide
  - [app-frontend/doc/KIOTA-GUIDE.md](app-frontend/doc/KIOTA-GUIDE.md) - Detailed Kiota usage guide

## Project Overview

snap-pos is a Point of Sale (POS) system designed for retail environments. The project follows a modern full-stack architecture with a .NET backend and React frontend.

## Repository Structure

```
snap-pos/
├── documentation/        # Project-wide documentation
│   └── KIOTA-SETUP-SUMMARY.md
├── app-backend/          # .NET 9.0 Web API (Clean Architecture)
│   ├── src/
│   │   ├── SnapPos.API/           # Presentation layer (Controllers, Middleware, Filters)
│   │   ├── SnapPos.Application/   # Application logic (Use Cases, DTOs, Interfaces)
│   │   ├── SnapPos.Domain/        # Domain models and business logic
│   │   ├── SnapPos.Infrastructure/# Data access, external services
│   │   └── SnapPos.Shared/        # Shared utilities and cross-cutting concerns
│   ├── tests/
│   │   └── SnapPos.API.Tests/     # xUnit tests for API layer
│   └── README.md         # Backend documentation
└── app-frontend/         # React 19 + TypeScript + Vite
    ├── src/              # Frontend source code
    ├── doc/              # Frontend-specific documentation
    │   └── KIOTA-GUIDE.md
    └── README.md         # Frontend documentation
```

## Development Commands

### Backend (.NET)

**Working Directory**: `app-backend/`

```bash
# Restore dependencies
dotnet restore

# Build the solution
dotnet build

# Run the API (Development)
dotnet run --project src/SnapPos.API

# Run tests
dotnet test

# Run specific test project
dotnet test tests/SnapPos.API.Tests

# Watch mode for development
dotnet watch --project src/SnapPos.API
```

### Frontend (React + Vite)

**Working Directory**: `app-frontend/`

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Lint code
npm run lint

# Format code (Prettier)
npm run format:check
npm run format

# Preview production build
npm run preview

# API Client Generation (Kiota)
npm run api:update          # Download specs and regenerate all clients
npm run api:download        # Download OpenAPI specs only
npm run api:generate        # Generate all clients
npm run api:generate:v1     # Generate v1 client only
npm run api:generate:v2     # Generate v2 client only
```

## Architecture

### Backend: Clean Architecture

The backend follows Clean Architecture principles with clear separation of concerns:

- **SnapPos.API**: Entry point, HTTP layer, controllers organized by version (v1/, v2/), configuration, middleware, and filters
- **SnapPos.Application**: Use cases, application services, DTOs, and interfaces (ports)
- **SnapPos.Domain**: Core business logic and domain models (entities, value objects, domain events)
- **SnapPos.Infrastructure**: Implementation of data access, external APIs, file storage (adapters)
- **SnapPos.Shared**: Cross-cutting utilities shared across layers

**Dependency Flow**: API → Application → Domain ← Infrastructure → Application

### Frontend: React with Vite

- **Framework**: React 19 with TypeScript (strict mode)
- **Build Tool**: Vite 7.x (fast HMR and optimized builds)
- **Styling**: Custom CSS design system (tokens + utilities), Tailwind removed
- **Linting**: ESLint (type-aware) + React hooks + refresh + Prettier integration
- **Formatting**: Prettier (generated clients excluded)
- **Performance Budget**: `npm run size:check` enforces gzip total <= 350KB (adjust in `scripts/size-check.cjs`).
- **TypeScript**: ~5.9.3 strict for DTO-driven typing

## API Versioning

### OpenAPI Configuration (.NET 9 Approach)

The API uses the .NET 9 native OpenAPI with Asp.Versioning for URL-based versioning:

- **Versioning Package**: Asp.Versioning 8.1.0 (latest compatible version)
- **OpenAPI Generation**: Uses .NET 9 document transformers for each version
- **Swagger UI**: Swashbuckle.AspNetCore provides interactive API documentation in development mode
- **Folder Structure**: Controllers are organized by version in `SnapPos.API/Controllers/v1/`, `v2/`, etc.
- **Common Controllers**: Shared endpoints go in `SnapPos.API/Controllers/Common/`
- **OpenAPI Endpoints**: Available at `/openapi/v1.json`, `/openapi/v2.json`, etc. in development mode
- **Swagger UI**: Available at `/swagger` in development mode with version selector
- **Version Format**: URL-based versioning (e.g., `/api/v1/health`, `/api/v2/health`)

### Implementation Details

- **Configuration**: `Configuration/OpenApiConfiguration.cs` uses `AddOpenApi()` with document/operation transformers
- **Extensions**: `Extensions/ApiVersioningExtensions.cs` configures versioning with `UrlSegmentApiVersionReader`
- **Automatic Discovery**: New versions are automatically detected and get their own OpenAPI document

When adding new API versions:
1. Create a new folder under `Controllers/` (e.g., `v3/`)
2. Add controllers with `[ApiVersion("3.0")]` attribute
3. Use route template: `[Route("api/v{version:apiVersion}/[controller]")]`
4. The system automatically generates `/openapi/v3.json`

## Important Development Notes

### Backend

- **Target Framework**: .NET 9.0
- **Nullable Reference Types**: Enabled
- **User Secrets**: Configured for local development (ID: 55d682d2-6823-4269-9897-e523a8ea9db5)
- **API Versioning**: Asp.Versioning 8.1.0 with .NET 9 OpenAPI integration
- **OpenAPI**: Microsoft.AspNetCore.OpenApi 9.0.10 with document transformers

#### Configuration Details

- **Auto-Migration**: Runs automatically on startup in Development environment
- **CORS**: Configured for `http://localhost:5173` (dev) and `http://localhost:4173` (preview)
- **Seed Data**: Auto-seeds in Development mode (100 products, 100 customers, 60 sales, 10 categories)
- **Database**: SQL Server with Entity Framework Core 9.0.0

#### Testing Infrastructure

- **Framework**: xUnit 2.9.2 with Reqnroll 3.2.0 (BDD/SpecFlow-compatible)
- **Pattern**: In-memory fakes (no external mocking frameworks like Moq/NSubstitute)
- **Test Coverage**: ProductService, SaleService, SalesCancellation scenarios
- **VS Code Integration**: Cucumber navigation with F12 support (.feature → .cs bindings)
- **File Nesting**: `*.feature` files nest their generated `*.feature.cs` files in VS Code

#### Prepared Folders (Not Yet Implemented)

The following folders exist but are currently empty, prepared for future features:
- `SnapPos.API/Filters/` - Custom action/exception filters
- `SnapPos.API/Middleware/` - Custom middleware components
- `SnapPos.Application/CommandQueries/` - CQRS pattern implementation
- `SnapPos.Domain/Exceptions/` - Custom domain exceptions
- `SnapPos.Domain/ValueObjects/` - Value objects for domain concepts
- `SnapPos.Infrastructure/Services/` - External service integrations

### Frontend

- **React Version**: 19.1.1 (with latest features)
- **Module Type**: ES Modules
- **TypeScript Config**: Build with `tsc -b` before Vite build
- **API Client**: Microsoft Kiota (generates type-safe TypeScript clients from OpenAPI specs)
- **Kiota Version**: 1.29.0+
- **Performance**: Run `npm run size:check` before large dependency additions.

#### Pre-commit Automation

- **Husky**: 9.x for git hooks
- **lint-staged**: 15.x for staged file processing
- Auto-lint and format TypeScript/TSX files on commit
- Prettier formatting for JS, JSON, CSS, MD files
- Ensures code quality before commits reach the repository

#### Performance Monitoring

- **Bundle Size Budget**: 350KB gzip total (enforced via `npm run size:check`)
- **Script Location**: `scripts/size-check.cjs` (adjustable threshold)
- Run before adding large dependencies to prevent bundle bloat
- Helps maintain fast load times for the POS application

#### Environment Configuration

- **Template**: `.env.example` provided as reference
- **Local Dev**: Create `.env.local` for local environment variables
- **API Base URL**: `VITE_API_BASE_URL` environment variable (default: `http://localhost:5174`)

### API Client Generation (Kiota)

The frontend uses Microsoft Kiota to generate type-safe TypeScript API clients:

- **Generated Clients**: Separate clients for each API version (v1, v2)
- **Location**: `app-frontend/src/api/v1/`, `app-frontend/src/api/v2/`
- **Factory**: `apiClientFactory.ts` provides configured client instances
- **React Hooks**: Custom hooks in `hooks/useApiHealth.ts` for easy API integration

**Regenerating clients after API changes** (use npm scripts):
```bash
cd app-frontend
npm run api:update          # Download specs and regenerate all clients
# OR
npm run api:download        # Download specs only
npm run api:generate        # Generate all clients
npm run api:generate:v1     # Generate v1 only
npm run api:generate:v2     # Generate v2 only

**Formatting & Generated Code**:
- Kiota output folders `src/api/v1` and `src/api/v2` are excluded from Prettier and most lint style checks to reduce churn.
- Do not manually edit generated models; update backend OpenAPI then regenerate.

**Hook & Mutation Conventions**:
- Wrap async mutation triggers with `void` inside event handlers: `onClick={() => { void createSale.mutateAsync(payload); }}` to satisfy `no-floating-promises`.
- Prefer nullish coalescing when displaying possibly `null` backend values: `product.price ?? 0`.
- Avoid redundant type assertions; rely on Kiota DTO types.
```

**Documentation**:
- **Frontend Guide**: `app-frontend/README.md`
- **Kiota Details**: `app-frontend/doc/KIOTA-GUIDE.md`
- **Setup Summary**: `documentation/KIOTA-SETUP-SUMMARY.md`

### Security & POS Requirements

The architecture supports these POS requirements (implementation in progress):

- **Audit Trails**: BaseEntity includes audit fields (CreatedAt, UpdatedAt, IsDeleted) across all entities
- **Soft Deletes**: Implemented via IsDeleted flag to maintain data history
- **Payment Processing**: Payment entity with PaymentMethod/PaymentStatus tracking (prepared for PCI DSS compliance)
- **Role-Based Access**: Controllers support [Authorize] attributes; authentication/authorization infrastructure ready
- **Transaction Integrity**: Repository/UnitOfWork pattern ensures ACID compliance for financial operations
- **Real-time Sync**: Entity Framework change tracking supports coordination across terminals
- **Offline Operation**: Client-side state management with React Query caching enables offline-first capability

## VS Code Configuration

The project includes comprehensive VS Code settings in `.vscode/settings.json`:

- **File Nesting**: `.feature` files show their generated `.feature.cs` files as children
- **Cucumber/Reqnroll Navigation**: F12 from feature files jumps to step definitions in C#
- **Folder Exclusions**: `bin/`, `obj/` folders hidden from explorer to reduce clutter
- **Glue Paths**: Configured for `SnapPos.API.Tests/Steps` directory
- **Autocomplete**: Enabled for Gherkin syntax in .feature files

This configuration enables seamless BDD workflow with direct navigation between business requirements (Gherkin) and implementation (C# step definitions).

## Common Patterns

- **API Controllers**: Inherit from `ControllerBase`, use `[ApiController]` attribute
- **Dependency Injection**: Register services in respective DependencyInjection classes per layer
- **Error Handling**: Implement consistent error responses through middleware/filters
- **Validation**: Use data annotations and FluentValidation in Application layer
