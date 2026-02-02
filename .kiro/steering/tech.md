---
inclusion: always
---

# Tech Stack

## Framework & Runtime

- **Next.js 14** (App Router) - React framework with server-side rendering
- **React 18** - UI library
- **TypeScript 5.3** - Type-safe JavaScript with strict mode enabled
- **Node.js 18+** - Runtime environment

## Database & Data

- **MongoDB** with **Mongoose** - Document database for articles, sources, and user data
- **axios** - HTTP client for API requests
- **date-fns** - Date manipulation and formatting

## Styling

- **CSS Modules** - Component-scoped styling (`.module.css` files)
- No CSS-in-JS or utility frameworks - pure CSS with modules

## Testing

- **Jest** - Test runner
- **@testing-library/react** - Component testing
- **@testing-library/jest-dom** - DOM matchers
- **fast-check** - Property-based testing

## Code Quality

- **ESLint** with Next.js config - Linting
- **TypeScript strict mode** - Type checking

## Common Commands

```bash
# Development
npm run dev          # Start dev server on localhost:3000

# Building
npm run build        # Production build
npm start            # Start production server

# Testing
npm test             # Run tests once
npm run test:watch   # Run tests in watch mode

# Code Quality
npm run lint         # Run ESLint
```

## Path Aliases

- `@/*` maps to project root for clean imports (e.g., `@/components/Header`)
