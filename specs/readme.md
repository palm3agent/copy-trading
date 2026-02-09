# Specifications Lookup Table (The "Pin")

> This file is the frame of reference for the entire codebase. It acts as a deterministic
> anchor point that prevents the AI from "inventing" functionality and improves search
> tool hit rates through multiple descriptive keywords per feature.

## How This File Works

1. **Lookup Table**: Each feature has multiple keywords/synonyms to improve search hits
2. **Source Links**: Direct links to spec files and implementation files
3. **Search Optimization**: The more descriptive words, the better the search tool performs
4. **Frame of Reference**: This is the "pin" that grounds the AI in YOUR codebase

## Quick Reference

| Feature | Keywords | Spec | Source |
|---------|----------|------|--------|
| *Add your first feature below* | | | |

---

## Feature Index

<!--
TEMPLATE FOR ADDING FEATURES:

### Feature Name
**Keywords**: keyword1, keyword2, keyword3, synonym1, synonym2, related-term
**Spec**: [feature-name.md](./feature-name.md)
**Source**: `src/feature/`, `lib/feature.ts`
**Status**: Active | Planned | Deprecated
**Description**: Brief one-liner about what this feature does

-->

### Example: User Authentication
**Keywords**: auth, authentication, login, logout, signin, signout, session, JWT, token, credentials, password, user-session, bearer, oauth, authorization
**Spec**: [auth.md](./auth.md)
**Source**: `src/auth/`, `src/middleware/auth.ts`, `lib/session.ts`
**Status**: Active
**Description**: Handles user authentication, session management, and token validation

---

## Architecture Overview

<!-- Describe your high-level architecture here -->

### System Design
```
[Describe your system architecture]
```

### Data Flow
```
[Describe how data flows through your system]
```

---

## Tech Stack

| Layer | Technology | Version | Notes |
|-------|------------|---------|-------|
| Language | TypeScript | ^5 | Strict mode enabled |
| Framework | Next.js | 16.1.6 | App Router, Turbopack |
| UI | React | 19.2.3 | Server/Client components |
| Styling | Tailwind CSS | ^4 | Via @tailwindcss/postcss |
| Linting | ESLint | ^9 | Next.js config |
| Build | Next.js | 16.1.6 | Static + SSR |

---

## Conventions & Patterns

### Naming Conventions
- Files:
- Functions:
- Classes:
- Variables:
- Constants:

### Code Patterns
- Error handling:
- Logging:
- Testing:
- State management:

### File Structure
```
project/
├── src/
├── tests/
├── specs/
└── docs/
```

---

## Implementation Plans

> Active work tracked in implementation plan files. Check these before starting new work.

| Plan | Status | Priority | Spec | Plan File |
|------|--------|----------|------|-----------|
| *Add active plans here* | | | | |

### Plan Statuses
- `planning` - Requirements being gathered
- `ready` - Ready for implementation
- `in-progress` - Currently being worked on
- `blocked` - Waiting on dependencies
- `review` - Implementation complete, needs review
- `done` - Completed and merged

---

## External Dependencies

| Dependency | Purpose | Keywords | Docs |
|------------|---------|----------|------|
| *List external APIs, services, packages* | | | |

---

## Environment & Configuration

### Required Environment Variables
| Variable | Purpose | Example |
|----------|---------|---------|
| | | |

### Configuration Files
| File | Purpose |
|------|---------|
| | |

---

## Search Tips for AI Agents

When searching this codebase:

1. **Use the Keywords**: Each feature lists multiple search terms
2. **Check Specs First**: Always read the spec before implementing
3. **Follow Patterns**: Look at existing code for conventions
4. **Update This File**: Add new features to the lookup table
5. **Link Everything**: Cross-reference specs, source, and plans

---

## Changelog

| Date | Change | Author |
|------|--------|--------|
| | Initial specs structure | |
