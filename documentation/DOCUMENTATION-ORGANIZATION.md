# Documentation Organization Summary

**[← Documentation Index](INDEX.md)** | **[🏠 Project Root](../README.md)**

---

## Overview

All documentation has been reorganized into a coherent, cross-linked structure for easy navigation. This document explains the organization and how to use it.

## Documentation Structure

```
snap-pos/
├── README.md                              # Quick start guide with navigation
├── CLAUDE.md                              # Main development guidelines
├── documentation/                         # Project-wide documentation
│   ├── INDEX.md                          # Documentation index
│   ├── DOCUMENTATION-ORGANIZATION.md     # This file
│   └── KIOTA-SETUP-SUMMARY.md           # Kiota setup summary
├── app-backend/
│   └── README.md                         # Backend API documentation
└── app-frontend/
    ├── README.md                         # Frontend development guide
    └── doc/
        └── KIOTA-GUIDE.md               # Detailed Kiota usage
```

## Main Documentation Files

### Root Level

| File | Purpose | Audience |
|------|---------|----------|
| [README.md](../README.md) | Quick start, tech stack overview, navigation hub | New developers, quick reference |
| [CLAUDE.md](../CLAUDE.md) | Complete project architecture, development patterns, guidelines | All developers, AI assistants |

### Project-Wide Documentation (`documentation/`)

| File | Purpose | Audience |
|------|---------|----------|
| [INDEX.md](INDEX.md) | Documentation index and organization | Anyone looking for docs |
| [KIOTA-SETUP-SUMMARY.md](KIOTA-SETUP-SUMMARY.md) | Complete Kiota setup summary | Developers setting up Kiota |
| [DOCUMENTATION-ORGANIZATION.md](DOCUMENTATION-ORGANIZATION.md) | This file: explains doc structure | Documentation maintainers |

### Backend Documentation (`app-backend/`)

| File | Purpose | Audience |
|------|---------|----------|
| [README.md](../app-backend/README.md) | API setup, versioning, Clean Architecture | Backend developers |

### Frontend Documentation (`app-frontend/`)

| File | Purpose | Audience |
|------|---------|----------|
| [README.md](../app-frontend/README.md) | React setup, npm scripts, API integration | Frontend developers |
| [doc/KIOTA-GUIDE.md](../app-frontend/doc/KIOTA-GUIDE.md) | Detailed Kiota commands, troubleshooting | Developers updating API clients |

## Navigation Features

### Cross-Linking

All documentation files include:
- **Header Navigation**: Links at the top to navigate up the hierarchy
- **Footer Navigation**: Links at the bottom for quick jumps
- **Section Links**: References to related documentation

Example navigation pattern:
```markdown
**[← Back to README](../README.md)** | **[🏠 Project Root](../../README.md)**

---

Content here...

---

**[⬆ Back to Top](#title)** | **[← README](../README.md)** | **[🏠 Root](../../README.md)**
```

### Quick Links Section

Each major doc file includes a "Quick Links" or "Documentation" section with:
- Related documentation files
- External resources
- Common next steps

## npm Scripts Documentation

The following npm scripts are documented for API client generation:

```bash
npm run api:update          # Download specs and regenerate all clients
npm run api:download        # Download OpenAPI specs only
npm run api:generate        # Generate all clients
npm run api:generate:v1     # Generate v1 client only
npm run api:generate:v2     # Generate v2 client only
```

These are documented in:
- [CLAUDE.md](../CLAUDE.md) - In the frontend commands section
- [app-frontend/README.md](../app-frontend/README.md) - In the "Available Scripts" section
- [app-frontend/doc/KIOTA-GUIDE.md](../app-frontend/doc/KIOTA-GUIDE.md) - In the regeneration guide

## Documentation Maintenance

### Adding New Documentation

1. **Determine Scope**:
   - Project-wide → `documentation/`
   - Backend-specific → `app-backend/` or `app-backend/doc/`
   - Frontend-specific → `app-frontend/doc/`

2. **Create File with Navigation**:
   ```markdown
   # Title

   **[← Back](../README.md)** | **[🏠 Root](../../README.md)**

   ---

   Content...

   ---

   **[⬆ Top](#title)** | **[← Back](../README.md)**
   ```

3. **Update Index Files**:
   - Add link to `documentation/INDEX.md` if project-wide
   - Add link to relevant README.md files
   - Update [CLAUDE.md](../CLAUDE.md) if it affects guidelines

### Updating Existing Documentation

1. **Update Content**: Make changes to the documentation
2. **Update Cross-References**: Check if links need updating
3. **Update Indexes**: Update README files that reference the doc
4. **Update CLAUDE.md**: If changes affect development workflow

## Best Practices

### Writing New Documentation

1. **Include Navigation**: Always add header and footer navigation
2. **Use Relative Links**: `../README.md` not absolute paths
3. **Add Context**: Explain what the doc is for in the first paragraph
4. **Cross-Reference**: Link to related documentation
5. **Keep Updated**: Update when code changes

### Link Format

- **Headers**: Bold with icons `**[← Back to README](../README.md)**`
- **Footer**: Multiple links separated by `|`
- **Inline**: Regular markdown links `[text](path)`
- **External**: Full URLs with descriptive text

### Icons Used

- 🏠 - Project root
- ← - Go back / up
- ⬆ - Back to top
- 📚 - Documentation
- 🔧 - Backend/technical
- ⚛️ - Frontend/React
- 🔌 - API/integration
- 📖 - Guide/detailed docs

## Common Navigation Paths

### For New Developers

1. Start: [README.md](../README.md)
2. Architecture: [CLAUDE.md](../CLAUDE.md)
3. Setup Backend: [app-backend/README.md](../app-backend/README.md)
4. Setup Frontend: [app-frontend/README.md](../app-frontend/README.md)

### For Frontend Developers

1. Start: [app-frontend/README.md](../app-frontend/README.md)
2. API Integration: [app-frontend/doc/KIOTA-GUIDE.md](../app-frontend/doc/KIOTA-GUIDE.md)
3. Architecture: [CLAUDE.md](../CLAUDE.md)

### For Backend Developers

1. Start: [app-backend/README.md](../app-backend/README.md)
2. Architecture: [CLAUDE.md](../CLAUDE.md)
3. API Versioning: [CLAUDE.md](../CLAUDE.md#api-versioning)

### For Updating API Clients

1. Guide: [app-frontend/doc/KIOTA-GUIDE.md](../app-frontend/doc/KIOTA-GUIDE.md)
2. Quick Reference: [app-frontend/README.md](../app-frontend/README.md#regenerating-api-clients)
3. Scripts: Check `package.json` or run `npm run` to see available commands

## File Naming Conventions

- **README.md**: Index/overview files for directories
- **UPPERCASE-NAME.md**: Important standalone documents
- **lowercase-name.md**: Specific guides or detailed docs (if needed)

## Updates Log

| Date | Change | Reason |
|------|--------|--------|
| 2025-11-02 | Initial organization | Structured all documentation with cross-linking |
| 2025-11-02 | Added npm scripts | Simplified API client generation workflow |
| 2025-11-02 | Created navigation system | Improved discoverability |

---

**[⬆ Back to Top](#documentation-organization-summary)** | **[← Documentation Index](INDEX.md)** | **[🏠 Project Root](../README.md)**
