---
inclusion: always
---

# Project Structure

## Directory Organization

```
/app                    # Next.js App Router pages and layouts
  layout.tsx           # Root layout with metadata
  page.tsx             # Home page
  globals.css          # Global styles

/components            # Reusable React components
  *.tsx                # Component logic
  *.module.css         # Component-scoped styles

/types                 # TypeScript type definitions
  article.ts           # Core domain types (Article, Source, etc.)

/lib                   # Utility functions and services (future)

/__tests__             # Test files (future)

/.kiro/specs           # Project specifications and requirements
```

## Conventions

### Components

- **Default exports** for components
- **CSS Modules** for styling (`.module.css` alongside `.tsx`)
- **Interface definitions** inline or imported from `/types`
- **Props interfaces** named `{ComponentName}Props`
- Use `@/` path alias for imports from project root

### Naming

- Components: PascalCase (e.g., `ArticleCard.tsx`)
- CSS Modules: PascalCase with `.module.css` (e.g., `ArticleCard.module.css`)
- Types/Interfaces: PascalCase (e.g., `Article`, `Source`)
- Files: Match component name exactly

### TypeScript

- Strict mode enabled
- Explicit return types preferred for functions
- Interface over type for object shapes
- Props destructured with type annotations

### Styling

- CSS Modules only - no inline styles or CSS-in-JS
- Class names use camelCase in CSS, accessed via `styles.className`
- Responsive design with mobile-first approach
- Consistent spacing and typography

### Code Organization

- One component per file
- Related components grouped in same directory
- Shared types in `/types` directory
- Keep components focused and composable
