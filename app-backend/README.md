# SnapPos Backend API

ASP.NET Core 9.0 Web API using Clean Architecture principles with API versioning support.

## API Versioning

This API implements URL-based versioning with OpenAPI documentation for each version.

### Current Versions

- **v1.0**: Initial API version
- **v2.0**: Enhanced version with additional features

### Accessing Versioned APIs

**Base URL Format**: `/api/v{version}/{controller}`

**Examples**:
- `GET /api/v1/health` - Health check v1
- `GET /api/v2/health` - Health check v2
- `GET /api/v2/health/detailed` - Detailed health check (v2 only)

### OpenAPI Documentation

In development mode, OpenAPI specifications are available at:

- `/openapi/v1.json` - OpenAPI spec for v1
- `/openapi/v2.json` - OpenAPI spec for v2

### Swagger UI

In development mode, an interactive API documentation UI is available at:

- **`/swagger`** - Swagger UI with all API versions

Features:
- Browse all endpoints for v1 and v2
- Try out API calls directly from the browser
- View request/response schemas
- See example values and data types
- Request duration tracking enabled

**Quick Start:**
1. Run the API: `dotnet watch --project src/SnapPos.API`
2. Navigate to `https://localhost:5001/swagger` (or `http://localhost:5000/swagger`)
3. Select API version from the dropdown (v1 or v2)
4. Expand endpoints and click "Try it out" to test

### Adding a New API Version

1. **Create version folder**: Add a new folder under `Controllers/` (e.g., `v3/`)

2. **Create controller**: Add controllers with proper versioning attributes

```csharp
using Asp.Versioning;
using Microsoft.AspNetCore.Mvc;

namespace SnapPos.API.Controllers.v3;

[ApiController]
[ApiVersion("3.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class ProductsController : ControllerBase
{
    [HttpGet]
    public IActionResult Get()
    {
        // Implementation
        return Ok();
    }
}
```

3. **Build and run**: The versioning system will automatically discover and expose the new version

### Deprecating an API Version

Mark a controller or action as deprecated:

```csharp
[ApiVersion("1.0", Deprecated = true)]
```

The OpenAPI documentation will automatically indicate the version is deprecated.

## BDD Testing with Reqnroll

Behavior scenarios for core services are implemented using **Reqnroll** (SpecFlow-compatible, open source) within `tests/SnapPos.API.Tests`.

### Structure
```
tests/SnapPos.API.Tests/
    Features/        # .feature files (Gherkin)
    Steps/           # Step definition classes binding Given/When/Then
    Fakes/           # In-memory repositories & UnitOfWork
```

### Current Coverage
- ProductService: SKU uniqueness, category validation, soft delete behavior, low stock detection.
- SaleService: Stock decrement, tax calculation (10%), insufficient stock rejection, cancellation rollback, completion status update.

### Adding a Feature
1. Create a `.feature` file under `Features/` using Gherkin syntax.
2. Implement step bindings in a `[Binding]` class under `Steps/`.
3. Extend or add a fake repository if new data operations are required.
4. Run `dotnet test` and iterate until all scenarios pass.

### Navigation Setup (VS Code)
Configure `.vscode/settings.json` with:
```jsonc
"cucumber.glue": ["tests/SnapPos.API.Tests/Steps/**/*.cs"],
"cucumber.features": ["tests/SnapPos.API.Tests/Features/**/*.feature"]
```
This enables F12 navigation from Gherkin steps to C# bindings.

### Guidelines
- Express behavior in domain terms (SKU, SaleStatus, stock).
- Keep scenarios deterministic and small; avoid coupling steps to infrastructure.
- Favor purposeful in-memory fakes over external mocking frameworks.

## Formatting & Style

The backend relies on standard C# conventions enforced by analyzers and IDE tooling. Frontend introduces Prettier; backend does not auto-format generated code. Keep added files consistent with existing layout and naming (PascalCase for classes, singular entity names, plural DbSets).


## Running the API

```bash
# Restore dependencies
dotnet restore

# Run in watch mode (recommended for development)
dotnet watch --project src/SnapPos.API

# Run without watch
dotnet run --project src/SnapPos.API

# Build
dotnet build

# Run tests
dotnet test
```

### Development Seed Data

When running in **Development** mode, the application automatically seeds the database with sample data on startup if the database is empty:

- **10 Categories** - Various product categories
- **100 Products** - 10 products per category with realistic pricing and stock levels
- **100 Customers** - Customers with complete contact information and loyalty points
- **60 Sales** - 50 completed sales and 10 pending sales with realistic transaction data

This seed data is **only applied in Development environment** and will not run in Staging or Production.

## Project Structure

```
app-backend/
├── src/
│   ├── SnapPos.API/              # Web API layer
│   │   ├── Configuration/        # OpenAPI and service configuration
│   │   ├── Controllers/          # API controllers
│   │   │   ├── v1/              # Version 1 controllers
│   │   │   ├── v2/              # Version 2 controllers
│   │   │   └── Common/          # Shared/unversioned controllers
│   │   ├── Extensions/          # Extension methods for DI
│   │   ├── Filters/             # Action filters
│   │   └── Middleware/          # Custom middleware
│   ├── SnapPos.Application/     # Application logic
│   ├── SnapPos.Domain/          # Domain models
│   ├── SnapPos.Infrastructure/  # Data access & external services
│   └── SnapPos.Shared/          # Cross-cutting concerns
└── tests/
    └── SnapPos.API.Tests/       # API tests
```

## Configuration

### Environment Variables

- `ASPNETCORE_ENVIRONMENT`: Set to `Development`, `Staging`, or `Production`
- Database connection strings and other secrets should be configured in User Secrets for local development

### User Secrets

User Secrets ID: `55d682d2-6823-4269-9897-e523a8ea9db5`

```bash
# Set a secret
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "your-connection-string" --project src/SnapPos.API

# List secrets
dotnet user-secrets list --project src/SnapPos.API
```

## Dependencies

- **Asp.Versioning.Http** (8.1.0): URL-based API versioning
- **Asp.Versioning.Mvc.ApiExplorer** (8.1.0): API explorer for versioned APIs
- **Microsoft.AspNetCore.OpenApi** (9.0.10): .NET 9 native OpenAPI/Swagger documentation with document transformers

## Clean Architecture Layers

### SnapPos.API (Presentation)
- HTTP endpoints
- Request/response models
- Middleware and filters
- API versioning configuration

### SnapPos.Application
- Use cases and application services
- DTOs and mapping profiles
- Application interfaces (ports)

### SnapPos.Domain
- Domain entities
- Business logic
- Domain events
- Value objects

### SnapPos.Infrastructure
- Data access implementations
- External API integrations
- File storage
- Caching

### SnapPos.Shared
- Common utilities
- Extension methods
- Shared constants

## Testing

### xUnit
Run all tests (unit + BDD scenarios):

```pwsh
dotnet test tests/SnapPos.API.Tests/SnapPos.API.Tests.csproj
```

### BDD with Reqnroll
Reqnroll (SpecFlow-compatible, free) is used for service-level behavior scenarios. Structure:

- `tests/SnapPos.API.Tests/Features/` – Gherkin `.feature` files (e.g. `ProductService.feature`, `SaleService.feature`).
- `tests/SnapPos.API.Tests/Steps/` – Step definitions binding Gherkin steps to application services.
- `tests/SnapPos.API.Tests/Fakes/` – In-memory repositories & unit of work (no external mocking frameworks required).

Key covered behaviors:
- ProductService: SKU uniqueness, missing category validation, soft delete, low stock detection.
- SaleService: Stock decrement on creation, 10% tax calculation, insufficient stock rejection, cancellation stock restoration, completion status transition.

Add a new scenario:
1. Create a `.feature` file under `Features/` describing Given/When/Then rules.
2. Implement a `[Binding]` class under `Steps/` with methods annotated via `[Given]`, `[When]`, `[Then]`.
3. Extend or add a fake repository if the service requires new data interactions.
4. Run `dotnet test` and iterate until green.

Filtering (optional):
You can filter by name patterns using standard `--filter` expressions (Reqnroll scenarios appear as test cases). Example:
```pwsh
dotnet test --filter FullyQualifiedName~SaleService
```

Guidelines:
- Keep feature files focused on observable business outcomes (avoid implementation details).
- Use domain terminology (SKU, tax, stock, sale status) for clarity.
- Prefer purposeful fakes over generic mocking libraries to stay licensing-free and explicit.

Reqnroll configuration lives in `tests/SnapPos.API.Tests/reqnroll.json` (language + step assemblies). Modify only when adding new assemblies with bindings.

> Note: Sale scenarios currently assume payment list empty on creation; status remains Pending unless fully paid. Adjust scenarios if payment behavior evolves.

### VS Code Navigation Setup (Reqnroll/Cucumber)
For F12 (go to definition) navigation from `.feature` steps to C# bindings in VS Code:
1. Install the "Cucumber (Gherkin) Full Support" extension (publisher: CucumberOpen – official) or alternative Gherkin plugin.
2. Ensure `.vscode/settings.json` contains:
    - `"cucumber.glue": ["tests/SnapPos.API.Tests/Steps/**/*.cs"]` (step definition path)
    - `"cucumber.features": ["tests/SnapPos.API.Tests/Features/**/*.feature"]` (feature path)
3. Open a `.feature` file; when hovering over a step, a code lens or link should appear. Press F12 / Ctrl+Click to jump to the binding.
4. If navigation fails, temporarily set `"cucumber.trace.server": "verbose"` in settings and check the output (View → Output → Cucumber). Adjust glob patterns if needed.
5. Regenerate bindings only when you add new step classes; no rebuild required for navigation updates.

Troubleshooting tips:
- Verify there are no duplicate step texts causing ambiguous matches.
- Confirm feature file is inside the configured `cucumber.features` glob.
- Windows paths: prefer forward slashes in globs (already applied).
