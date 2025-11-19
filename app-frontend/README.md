# SnapPos Frontend

React 19 + TypeScript + Vite application for the SnapPos Point of Sale system.

## 📚 Documentation

- **[Kiota API Client Guide](doc/KIOTA-GUIDE.md)** - Comprehensive guide for API client generation
- **[Back to Main Project](../README.md)** - Project root documentation

## Tech Stack

- **React**: 19.1.1 (latest features)
- **TypeScript**: ~5.9.3
- **Build Tool**: Vite 7.x (fast HMR and optimized builds)
- **Styling**: Custom lightweight CSS design system (utility classes + tokens) replacing Tailwind for leaner bundle and full control.
- **Linting**: ESLint with React hooks and refresh plugins
- **API Client**: Microsoft Kiota (type-safe API client generation)

## Getting Started

### Install Dependencies

```bash
npm install
```

### Development Server

```bash
npm run dev
```

Runs the app at `http://localhost:5173` (default Vite port)

### Build for Production

```pwsh
npm run build
```

Compiles TypeScript and bundles with Vite to the `dist/` folder.

### Preview Production Build

```pwsh
npm run preview
```

### Lint & Format Code

```pwsh
npm run lint           # type-aware ESLint
npm run lint:fix       # apply lint autofixes
npm run format:check   # verify Prettier formatting
npm run format         # write Prettier formatting
```

Prettier is configured via `.prettierrc.json`; generated Kiota clients are ignored (`.prettierignore`).

## API Integration with Kiota

This project uses **Microsoft Kiota** to generate type-safe TypeScript clients from the backend OpenAPI specifications.

### Quick Start with API Clients

```typescript
import { apiV1, apiV2 } from './api/apiClientFactory';

// Call API v1
const healthV1 = await apiV1.api.v1.health.get();

// Call API v2
const healthV2 = await apiV2.api.v2.health.get();
const detailedHealth = await apiV2.api.v2.health.detailed.get();
```

### Using React Hooks

```typescript
import { useApiHealthV1 } from './hooks/useApiHealth';

function MyComponent() {
  const { health, loading, error } = useApiHealthV1();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return <div>Status: {health?.status}</div>;
}
```

### Regenerating API Clients

When the backend API changes, use npm scripts to regenerate the TypeScript clients:

**Quick Update (All-in-One)**:

```pwsh
npm run api:update
```

**Step-by-Step**:

```pwsh
# 1. Download OpenAPI specs from running backend
npm run api:download

# 2. Generate all clients
npm run api:generate

# OR generate specific version
npm run api:generate:v1
npm run api:generate:v2
```

> **📖 See [doc/KIOTA-GUIDE.md](doc/KIOTA-GUIDE.md) for detailed instructions and troubleshooting.**

## Environment Variables

Create a `.env.local` file for local development:

```env
VITE_API_BASE_URL=http://localhost:5000
```

## Styling System Overview

The former Tailwind setup was removed to simplify the toolchain and eliminate build issues. We now use a custom CSS layer defined in `src/index.css` featuring:

**Design Tokens**: CSS variables for colors, spacing, radii, shadows, transitions.
**Utilities**: Common layout/spacing/text helpers (`flex`, `gap-*`, `text-sm`, `font-semibold`, etc.).
**Components**: Re-usable structural classes (`card`, `badge`, `btn`, `cart-container`, `app-header`).
**Responsive Grid**: Auto-fill product grid using pure CSS `grid-template-columns` with media query helpers.

Benefits:

1. Zero Tailwind dependency & faster cold builds.
2. Explicit, readable class names and easy extension.
3. Smaller CSS footprint (single file ~8KB minified).
4. Full control of token naming & cascade.

## Project Structure

```
src/
├── api/
│   ├── v1/                      # Generated API v1 client
│   ├── v2/                      # Generated API v2 client
│   └── apiClientFactory.ts     # Client configuration
├── components/
│   └── ApiHealthCheck.tsx      # Example API usage
├── hooks/
│   └── useApiHealth.ts         # React hooks for API calls
├── assets/                      # Static assets
├── App.tsx                      # Main app component
└── main.tsx                     # Entry point
```

## Available Scripts

### Development

| Command                | Description                     |
| ---------------------- | ------------------------------- |
| `npm run dev`          | Start development server        |
| `npm run build`        | Build for production            |
| `npm run lint`         | Run ESLint (type-aware)         |
| `npm run lint:fix`     | Autofix ESLint issues           |
| `npm run format:check` | Verify Prettier formatting      |
| `npm run format`       | Apply Prettier formatting       |
| `npm run preview`      | Preview production build        |
| `npm run size:check`   | Enforce gzip bundle size budget |

### API Client Generation

| Command                   | Description                               |
| ------------------------- | ----------------------------------------- |
| `npm run api:update`      | Download specs and regenerate all clients |
| `npm run api:download`    | Download OpenAPI specs from backend       |
| `npm run api:generate`    | Generate all API clients (v1 & v2)        |
| `npm run api:generate:v1` | Generate only v1 client                   |
| `npm run api:generate:v2` | Generate only v2 client                   |

> **Note**: Backend API must be running at `http://localhost:5000` for download/update commands.

## TypeScript Configuration

This project uses two TypeScript configs:

- `tsconfig.app.json` - Application code configuration
- `tsconfig.node.json` - Vite/build tooling configuration

## Kiota Dependencies

The following packages are installed for API client generation:

- `@microsoft/kiota-abstractions`
- `@microsoft/kiota-http-fetchlibrary`
- `@microsoft/kiota-serialization-json`
- `@microsoft/kiota-serialization-form`
- `@microsoft/kiota-serialization-text`
- `@microsoft/kiota-serialization-multipart`

## Additional Resources

### External Documentation

- [Vite Documentation](https://vite.dev/)
- [React Documentation](https://react.dev/)
- [Kiota Documentation](https://learn.microsoft.com/en-us/openapi/kiota/)

### Project Documentation

- **[Kiota Guide](doc/KIOTA-GUIDE.md)** - Detailed API client generation guide
- **[Main Project Documentation](../CLAUDE.md)** - Full project architecture and guidelines
- **[Backend Documentation](../app-backend/README.md)** - Backend API documentation

## Conventions & Patterns

### Async Mutation Pattern

All event handler triggers of React Query mutations should use the `void` prefix to satisfy `@typescript-eslint/no-floating-promises` and document intentional fire-and-forget semantics:

```tsx
<Button
  onClick={() => {
    void createProduct.mutateAsync(payload);
  }}
>
  Save
</Button>
```

### Nullable DTO Fields

Kiota-generated DTOs often mark fields as possibly `null`; use nullish coalescing for display:

```tsx
formatCurrency(product.price ?? 0);
```

### Avoid Unnecessary Type Assertions

Prefer relying on the generic return types of hooks and clients; avoid `as SomeType` unless narrowing union types.

### Generated Code Handling

`src/api/v1` and `src/api/v2` are ignored by Prettier and ESLint global ignores where necessary to prevent noise; only regenerate via scripts.

### Performance Budget

Run `npm run size:check` to ensure total gzip size of distributable assets stays within the configured threshold (default 350KB). Threshold lives in `scripts/size-check.cjs`.

### Pre-Commit Automation

Husky + lint-staged automatically lint and format staged files on commit. If a commit fails, fix reported issues and re-stage.

### Documentation Placement Rules

- Shared/backend docs: `documentation/`
- Frontend-only guides: `app-frontend/doc/`
- No root-level `package.json`; all Node tooling remains in `app-frontend/`.
- Add cross-links in root `README.md`, `documentation/INDEX.md`, and `CLAUDE.md` when creating new docs affecting architecture or workflow.

### CSS Tokens

Use design tokens rather than hard-coded values for consistency:

```css
color: var(--color-text);
padding: var(--space-3);
border-radius: var(--radius-sm);
```

---

---

[⬆ Back to Top](#snappos-frontend) | [📚 Kiota Guide](doc/KIOTA-GUIDE.md) | [🏠 Project Root](../README.md)
