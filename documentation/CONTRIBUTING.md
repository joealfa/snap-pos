# Contributing to SnapPos

Thanks for your interest in improving SnapPos! This guide explains the workflow, coding standards, and tooling conventions.

## Core Principles
- Maintain strict typing (no `any` unless unavoidable edge-case; prefer Kiota generated DTOs).
- Keep generated code immutable: never hand-edit `src/api/v1` or `src/api/v2`; regenerate from OpenAPI.
- Preserve transactional and inventory integrity (stock updates, tax calculations, rollback semantics).
- Favor clarity over cleverness; explicit null handling with `??` or optional chaining.

## Development Workflow

### Backend
```pwsh
cd app-backend
# Restore & run
dotnet restore
dotnet watch --project src/SnapPos.API
# Run tests
dotnet test
```

### Frontend
```pwsh
cd app-frontend
npm install
npm run dev
# Lint & format
npm run lint
npm run format:check
```

### API Client Regeneration (Kiota)
Backend must be running and exposing `/openapi/v1.json` & `/openapi/v2.json`.
```pwsh
npm run api:update      # Download & regenerate all clients
```
Commit the regenerated output if backend contracts changed.

## Tooling Standards

### ESLint (Type-Aware)
- Uses `@typescript-eslint` recommendedTypeChecked config.
- Enforces hook rules and floating promise discipline.
- Mutation triggers should use `void` inside event handlers:
  ```tsx
  <Button onClick={() => { void createSale.mutateAsync(payload); }}>Save</Button>
  ```

### Prettier
- Single source of formatting truth.
- Run `npm run format` before committing if `format:check` reports issues.
- Generated Kiota directories excluded via `.prettierignore`.

### DTO & Null Handling
- Use Kiota-generated types for API payloads/responses.
- Prefer nullish coalescing (`value ?? default`) and optional chaining.
- Avoid redundant type assertions; let generics supply type info.

### CSS Design System
- Located in `src/index.css` (tokens, utilities, component classes).
- Use CSS variables (`var(--color-*`, `var(--space-*`) and predefined classes (`card`, `badge`, `btn`).
- Avoid inline styles unless dynamic values are required.

## Testing

### Backend
- Unit & BDD (Reqnroll) tests reside in `tests/SnapPos.API.Tests`.
- Add new `.feature` files for behavior scenarios; implement binding steps.
- Use in-memory fakes for repositories and UnitOfWork.

### Frontend (Planned)
- React Testing Library + Vitest for components and hooks.
- Axe accessibility scans for critical interactive flows.

## Pre-Commit Automation
- Husky + lint-staged installed in `app-frontend`.
- Pre-commit runs: ESLint (fix), Prettier (write) on staged TS/TSX; Prettier on other staged supported file types.

## Commit Guidelines
- Keep commits scoped: one feature or fix per commit.
- Include docs updates when altering commands, scripts, or architectural patterns.
- Avoid committing generated API client changes unrelated to a backend OpenAPI update.

## Pull Request Checklist
- [ ] Lint passes (`npm run lint`)
- [ ] Formatting clean (`npm run format:check`)
- [ ] Backend tests green (`dotnet test`)
- [ ] Frontend tests (if present) green (`npm test`)
- [ ] Documentation updated (README / CLAUDE.md / KIOTA-GUIDE / this file if needed)
- [ ] Kiota clients regenerated if contracts changed

## Branching Strategy
- `main` (stable) – protected; CI must pass.
- Feature branches: `feat/<short-description>`
- Fix branches: `fix/<short-description>`

## Continuous Improvement Ideas
- Add more frontend unit/integration tests
- Implement accessibility review (ARIA for interactive components)
- Add performance budget checks in build pipeline
- Expand sale cancellation BDD scenarios (rollback behaviors, already-cancelled validations)

## Getting Help
Open an issue with:
- Clear description
- Steps to reproduce (if bug)
- Proposed solution (if enhancement)
- Screenshot/log excerpt (when relevant)

Thanks for helping build a robust POS platform! 🚀
