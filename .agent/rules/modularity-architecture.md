---
description: Enforces intentional file decomposition, cohesion, and feature-based module boundaries without over-fragmentation.
globs: ['**/*.{ts,tsx,js,jsx,py,rs,php,vue}']
alwaysApply: true
---

# File Size, Cohesion & Modularity Standards

Balance clean file decomposition with high cohesion. Never split files based on arbitrary line counts alone—split along clear boundaries of responsibility.

## 1. Line Count & Cohesion Thresholds

- **Target Range:** Aim for **50–200 lines** per file as a healthy baseline. A ~170-line file is completely acceptable if all code serves a single cohesive responsibility.
- **Hard Review Trigger (~250+ lines):** When a file approaches or exceeds ~250 lines—or handles multiple distinct concerns—decompose it into focused modules.
- **Prevent Over-Fragmentation ("Lasagna Code"):** Do NOT split a small, cohesive file into tiny <30-line files if doing so forces developers to jump across multiple files to understand a single flow. Keep code that changes together in the same file (Common Closure Principle).

## 2. When to Extract & Split Files

Split a file only when one of these clear architectural seams exists:

- **UI vs. State/Data Logic:** Extract complex state management, API calls, and side effects out of UI components into dedicated custom hooks (`use<Feature>.ts`) or service modules (`<feature>.service.ts`).
- **Pure Domain / Business Rules:** Extract standalone calculations, mappers, and validation schemas into pure, framework-agnostic modules (`<feature>.utils.ts` or `<feature>.schema.ts`) so they can be tested in isolation.
- **Large Sub-Components:** Extract repeated or self-contained UI sections (e.g., complex modals, table rows, form sections) into co-located child components once they carry their own props and layout complexity.
- **Shared Contracts:** Move large type/interface definitions (5+ types or shared across files) into `<feature>.types.ts`.

## 3. Feature-Based Directory Architecture

- **Co-locate by Domain Feature:** Keep extracted files inside the feature directory where they are used (e.g., `features/claims/useClaimCalculation.ts`, `features/claims/ClaimStatusBadge.tsx`) rather than dumping feature-specific helpers into global `utils/` or `components/` folders.
- **Promote to Shared Only on Reuse:** Move a helper or component to a shared/common directory only when it is genuinely used across **2 or more** distinct features.
- **Clean Entry Points:** Expose only the public API of a feature module; keep internal helpers and sub-components unexported or clearly scoped to the feature folder.
