# Agent Patterns & Learnings

> This file accumulates knowledge across Ralph loop iterations.

## How to Use This File

1. **Read First**: Check for relevant patterns before implementing
2. **Follow Patterns**: Consistency over perfection
3. **Add Learnings**: Document discoveries for future iterations

---

## Codebase Patterns

### File Organization
```
copy-trading/
├── app/              # Next.js app directory (routes, layouts, pages)
├── lib/              # Shared libraries and API clients
├── public/           # Static assets
├── specs/            # Project specifications and plans
├── scripts/          # Build/deployment scripts
├── node_modules/     # Dependencies
├── package.json      # NPM dependencies and scripts
├── tsconfig.json     # TypeScript configuration
├── next.config.ts    # Next.js configuration
├── eslint.config.mjs # ESLint configuration
└── postcss.config.mjs # PostCSS/Tailwind configuration
```

### Naming Conventions
- **Files**: kebab-case for components, page.tsx for routes
- **Functions**: camelCase for functions, PascalCase for React components
- **Variables**: camelCase for variables, UPPER_SNAKE_CASE for constants

---

## Build & Test Commands

```bash
# Development
npm run dev

# Build
npm run build

# Production
npm run start

# Lint
npm run lint
```

---

## Iteration Learnings

> Add entries as you discover things. Most recent at top.

### 2026-02-09 - Iteration 2
**Discovery**: Hyperliquid SDK type extraction and API client pattern
**Files**: lib/hyperliquid.ts, package.json
**Notes**:
- @nktkas/hyperliquid SDK exports InfoClient and HttpTransport, not a single Hyperliquid class
- Use `Awaited<ReturnType<InfoClient['methodName']>>` to extract SDK response types
- API responses wrap positions in `{ type: "oneWay", position: {...} }` structure
- Access position data via `assetPositions.map(ap => ap.position)`
- SDK supports both mainnet and testnet via `isTestnet` option in HttpTransport
- Export singleton instance pattern: `export const hyperliquid = new HyperliquidClient(true)`

### 2026-02-09 - Iteration 1
**Discovery**: Next.js 16.1.6 with App Router, TypeScript, and Tailwind v4 successfully configured
**Files**: package.json, tsconfig.json, app/globals.css, postcss.config.mjs
**Notes**:
- Tailwind v4 uses CSS imports instead of tailwind.config file
- Next.js uses Turbopack by default for faster builds
- Project uses Next.js App Router (app directory)

<!--
### [Date] - Iteration [N]
**Discovery**: [What was learned]
**Files**: [Relevant files]
-->
