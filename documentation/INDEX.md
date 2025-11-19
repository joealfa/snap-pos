# SnapPos Documentation

**[← Back to Project Root](../README.md)**

---

This folder contains project-wide documentation that doesn't fit into backend or frontend-specific docs.

## Available Documentation

### Project Documentation

- **[DOCUMENTATION-ORGANIZATION.md](DOCUMENTATION-ORGANIZATION.md)** - How documentation is organized
  - Documentation structure and navigation guide
  - Best practices for maintaining docs
  - Common navigation paths
  - File naming conventions
\n+- **[CONTRIBUTING.md](CONTRIBUTING.md)** - Contribution workflow, standards, automation
  - Commit & PR checklist
  - Pre-commit (Husky + lint-staged) overview
  - Testing & regeneration practices

### Setup & Configuration

- **[KIOTA-SETUP-SUMMARY.md](KIOTA-SETUP-SUMMARY.md)** - Complete summary of Kiota TypeScript client setup
  - Initial setup process
  - What was configured
  - File structure created
  - Usage examples
  - Validation of setup instructions

## Related Documentation

### Core Documentation
- **[Main Project Guide (CLAUDE.md)](../CLAUDE.md)** - Project architecture and development guidelines
- **[Project README](../README.md)** - Quick start and overview

### Backend Documentation
- **[Backend README](../app-backend/README.md)** - .NET API documentation
  - API versioning setup
  - Clean Architecture layers
  - OpenAPI configuration
  - Development commands

### Frontend Documentation
- **[Frontend README](../app-frontend/README.md)** - React app documentation
  - Development setup
  - API integration
  - npm scripts reference

- **[Kiota Guide](../app-frontend/doc/KIOTA-GUIDE.md)** - Detailed API client generation
  - Step-by-step regeneration
  - Troubleshooting
  - Best practices
  - Command reference

## Documentation Organization

```
snap-pos/
├── README.md                    # Quick start and overview
├── CLAUDE.md                    # Main development guide
├── documentation/               # This folder
│   ├── README.md               # This file
│   └── KIOTA-SETUP-SUMMARY.md # Setup documentation
├── app-backend/
│   └── README.md               # Backend documentation
└── app-frontend/
    ├── README.md               # Frontend documentation
    └── doc/
        └── KIOTA-GUIDE.md     # Detailed Kiota guide
      └── (additional frontend-only guides)
```

## Quick Links

- 🏠 [Project Root](../README.md)
- 📖 [Main Documentation](../CLAUDE.md)
- 🔧 [Backend Docs](../app-backend/README.md)
- ⚛️ [Frontend Docs](../app-frontend/README.md)

---
## Placement Rules

- Put shared/architectural/backend docs in this `documentation/` folder.
- Put frontend-only docs (UI patterns, build tooling specifics, client generation walkthroughs) in `app-frontend/doc/`.
- Avoid creating a root-level `package.json`; all Node tooling is isolated under `app-frontend/`.
- When adding a new document, update cross-links here, in the root `README.md`, and `CLAUDE.md` if it affects workflow or architecture.

Decision Reference Examples:
| Change | Location | Also Update |
|--------|----------|-------------|
| New performance budget script | app-frontend (script) + root README note | documentation/CONTRIBUTING.md |
| New API versioning policy | documentation/ | README.md, CLAUDE.md |
| Frontend styling token guide | app-frontend/doc/ | app-frontend/README.md |
| Contributor automation (Husky) | documentation/CONTRIBUTING.md | root README, CLAUDE.md |
- 🔌 [API Client Guide](../app-frontend/doc/KIOTA-GUIDE.md)

---

**[⬆ Back to Top](#snappos-documentation)** | **[🏠 Project Root](../README.md)**
