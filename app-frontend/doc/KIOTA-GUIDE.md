# Kiota TypeScript Client Generation Guide

**[← Back to Frontend README](../README.md)** | **[🏠 Project Root](../../README.md)**

---

This guide explains how to use Microsoft Kiota to generate type-safe TypeScript API clients for the SnapPos backend.

## Overview

Kiota generates strongly-typed API clients from OpenAPI specifications. This project uses Kiota to generate separate clients for each API version (v1, v2, etc.).

## Prerequisites

- Kiota CLI installed globally: `dotnet tool install -g Microsoft.OpenApi.Kiota`
- Backend API running (to fetch OpenAPI specs)

## Current Setup

### Generated Clients

- **API v1**: `src/api/v1/` - Generated from `/openapi/v1.json`
- **API v2**: `src/api/v2/` - Generated from `/openapi/v2.json`

### Configuration Files

- `kiota-config.json` - Multi-client configuration
- `.env.local` - API base URL configuration

## Regenerating API Clients

### Quick Method: Using NPM Scripts (Recommended)

The easiest way to regenerate clients is using the npm scripts:

```bash
# Complete update: Download specs + regenerate all clients
npm run api:update

# OR step-by-step
npm run api:download      # Download OpenAPI specs
npm run api:generate      # Generate all clients

# OR generate specific version
npm run api:generate:v1   # Only v1
npm run api:generate:v2   # Only v2
```

**Prerequisites**: Backend API must be running at `http://localhost:5000`

### Manual Method: Using Kiota CLI Directly

If you need more control or want to customize generation:

#### Step 1: Start the Backend API

```bash
cd ../app-backend
dotnet run --project src/SnapPos.API
```

The API will start on `http://localhost:5000` by default.

#### Step 2: Download OpenAPI Specifications

```bash
# From app-frontend directory
curl -o openapi-v1.json http://localhost:5000/openapi/v1.json
curl -o openapi-v2.json http://localhost:5000/openapi/v2.json
```

#### Step 3: Generate TypeScript Clients

```bash
# Generate v1 client
kiota generate \
  --clean-output \
  --openapi openapi-v1.json \
  --language typescript \
  --class-name ApiClientV1 \
  --namespace-name snappos.api.v1 \
  --output ./src/api/v1 \
  --backing-store false \
  --exclude-backward-compatible

# Generate v2 client
kiota generate \
  --clean-output \
  --openapi openapi-v2.json \
  --language typescript \
  --class-name ApiClientV2 \
  --namespace-name snappos.api.v2 \
  --output ./src/api/v2 \
  --backing-store false \
  --exclude-backward-compatible
```

## Usage in React Components

### Basic Usage

```typescript
import { apiV1, apiV2 } from './api/apiClientFactory';

// Use v1 API
const healthV1 = await apiV1.api.v1.health.get();

// Use v2 API
const healthV2 = await apiV2.api.v2.health.get();
const detailedHealth = await apiV2.api.v2.health.detailed.get();
```

### With React Hooks

```typescript
import { useApiHealthV1, useApiHealthV2 } from './hooks/useApiHealth';

function MyComponent() {
  const { health, loading, error } = useApiHealthV1();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return <pre>{JSON.stringify(health, null, 2)}</pre>;
}
```

### Custom Configuration

```typescript
import { createApiClientV1 } from './api/apiClientFactory';

const client = createApiClientV1({
  baseUrl: 'https://api.production.com',
  headers: {
    Authorization: 'Bearer token',
    'X-Custom-Header': 'value',
  },
});
```

## Kiota Command Reference

### Essential Flags

| Flag               | Description                 | Example           |
| ------------------ | --------------------------- | ----------------- |
| `--language`       | Target language             | `typescript`      |
| `--class-name`     | Generated client class name | `ApiClientV1`     |
| `--namespace-name` | Namespace/package name      | `snappos.api.v1`  |
| `--output`         | Output directory            | `./src/api/v1`    |
| `--openapi`        | Path to OpenAPI spec        | `openapi-v1.json` |

### Useful Optional Flags

| Flag                            | Description                              | Recommended Value  |
| ------------------------------- | ---------------------------------------- | ------------------ |
| `--clean-output`                | Clear output directory before generation | ✅ Use it          |
| `--backing-store`               | Enable state tracking                    | `false` (simpler)  |
| `--exclude-backward-compatible` | Exclude deprecated features              | ✅ Use it          |
| `--include-path`                | Filter paths to include                  | `"**/products/**"` |
| `--exclude-path`                | Filter paths to exclude                  | `"**/internal/**"` |

## Dependencies

The following npm packages are required for Kiota-generated clients:

```json
{
  "@microsoft/kiota-abstractions": "^1.0.0",
  "@microsoft/kiota-http-fetchlibrary": "^1.0.0",
  "@microsoft/kiota-serialization-form": "^1.0.0",
  "@microsoft/kiota-serialization-json": "^1.0.0",
  "@microsoft/kiota-serialization-text": "^1.0.0",
  "@microsoft/kiota-serialization-multipart": "^1.0.0"
}
```

These are already installed in the project.

## Project Structure

```
app-frontend/
├── src/
│   ├── api/
│   │   ├── v1/                    # Generated v1 client
│   │   │   ├── apiClientV1.ts
│   │   │   ├── models/
│   │   │   └── ...
│   │   ├── v2/                    # Generated v2 client
│   │   │   ├── apiClientV2.ts
│   │   │   ├── models/
│   │   │   └── ...
│   │   └── apiClientFactory.ts   # Client factory & config
│   ├── hooks/
│   │   └── useApiHealth.ts       # React hooks for API calls
│   └── components/
│       └── ApiHealthCheck.tsx    # Example component
├── openapi-v1.json               # Downloaded OpenAPI spec v1
├── openapi-v2.json               # Downloaded OpenAPI spec v2
├── kiota-config.json             # Kiota configuration
└── .env.local                    # API base URL config
```

## Troubleshooting

### Issue: "Generation failed" error

**Solution**: Ensure the OpenAPI spec is valid JSON and accessible.

```bash
# Validate the spec
cat openapi-v1.json | jq
```

### Issue: Import errors after generation

**Solution**: Ensure all Kiota dependencies are installed.

```bash
npm install
```

### Issue: CORS errors when calling API

**Solution**: Configure CORS in the backend API (`Program.cs`):

```csharp
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});
```

## Adding Support for New API Versions

When a new API version (e.g., v3) is added to the backend:

1. Download the new spec:

   ```bash
   curl -o openapi-v3.json http://localhost:5000/openapi/v3.json
   ```

2. Generate the client:

   ```bash
   kiota generate \
     --clean-output \
     --openapi openapi-v3.json \
     --language typescript \
     --class-name ApiClientV3 \
     --namespace-name snappos.api.v3 \
     --output ./src/api/v3 \
     --backing-store false
   ```

3. Update `apiClientFactory.ts` to export the new client

4. Create hooks/components as needed

## Best Practices

1. **Version Control**: Add `src/api/v*/` to `.gitignore` and regenerate on each developer's machine, OR commit generated code
2. **Type Safety**: Leverage TypeScript's type checking with generated models
3. **Error Handling**: Always handle potential API errors in components
4. **Environment Variables**: Use `.env.local` for local dev, `.env.production` for production
5. **Regeneration**: Regenerate clients whenever the backend API changes

## Additional Resources

- [Kiota Documentation](https://learn.microsoft.com/en-us/openapi/kiota/overview)
- [TypeScript Client Guide](https://learn.microsoft.com/en-us/openapi/kiota/quickstarts/typescript)
- [OpenAPI Specification](https://swagger.io/specification/)

---

**[⬆ Back to Top](#kiota-typescript-client-generation-guide)** | **[← Frontend README](../README.md)** | **[🏠 Project Root](../../README.md)**
