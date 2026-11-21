---
description: Enforces Robert C. Martin's (Uncle Bob) Clean Code principles across all generated and refactored code.
globs: ['**/*.{ts,tsx,js,jsx,py,rs,php,vue}']
alwaysApply: true
---

# Clean Code Engineering Standards

Apply Robert C. Martin's Clean Code principles strictly when writing, reviewing, or refactoring code in this repository.

## 1. Naming & Readability

- **Intention-Revealing Names:** Every variable, function, component, and file must clearly state what it is and why it exists. Never use single-letter variables (except standard loop indices like `i` in trivial loops) or cryptic abbreviations (`usr`, `mgr`, `val`, `cb`).
- **Grammar Conventions:**
    - Functions and methods MUST start with a verb (`fetchUserInvoices`, `calculatePremium`, `validatePayload`).
    - Booleans MUST read like predicates (`isEligible`, `hasActivePolicy`, `shouldRefetch`).
    - Components, classes, and types MUST be nouns (`ClaimSummaryCard`, `TenantConfig`).
- **No Magic Values:** Extract all unexplained numbers, timeouts, status codes, and string literals into named `UPPER_SNAKE_CASE` constants (`MAX_RETRY_ATTEMPTS = 3`, `SECONDS_PER_DAY = 86400`).

## 2. Functions & Components

- **Single Responsibility (SRP):** Each function or component must do one thing well and have only one reason to change. If a function exceeds ~25–30 lines or handles multiple steps (e.g., fetching data, transforming it, and formatting UI), decompose it into smaller, well-named helpers.
- **One Level of Abstraction:** Do not mix high-level orchestration logic with low-level implementation details (such as raw regex parsing, bit manipulation, or low-level DOM/array mutations) in the same function.
- **Strict Argument Limits:** Limit functions to **0–2 parameters**. If 3 or more arguments are required, group them into a typed options/props object.
- **No Flag Arguments:** Never pass boolean flags into functions to alter control flow (e.g., `processClaim(claim, true)`). Split them into two explicit functions (`approveClaim(claim)` and `rejectClaim(claim)`).
- **Avoid Side Effects:** Functions must not secretly mutate external state, input parameters, or unrelated variables. Keep data transformations pure wherever possible.

## 3. File Structure (The Newspaper Metaphor)

- Order files top-down from highest-level abstraction to lowest-level detail:
    1. Imports & constants
    2. Public types/interfaces
    3. Main exported component, class, or entry-point function
    4. Private helper functions and sub-components (ordered by call sequence)
- Keep vertically related concepts close together; separate distinct logical blocks with a single blank line.

## 4. Comments & Dead Code

- **Self-Documenting Code First:** Do not write comments explaining _what_ the code does—refactor unclear expressions into descriptive variables or helper functions instead.
- **Permitted Comments Only:** Use comments exclusively to explain _why_ a non-obvious workaround, business rule edge case, or regex pattern exists.
- **Zero Dead Code:** Never leave commented-out code blocks, unused imports, or unreachable branches behind. Delete them immediately.

## 5. Error Handling & Null Safety

- **Separate Error Handling from Happy Path:** Use early returns / guard clauses to handle invalid states and edge cases at the top of functions, keeping the main logic un-nested and flat.
- **Explicit Errors:** Never swallow exceptions silently (`catch (e) {}`). Throw or return descriptive, contextual errors that explain what operation failed and why.
- **Minimize Nullability:** Avoid returning `null` or `undefined` when an empty collection (`[]`), default object, or explicit discriminated union state is safer.

## 6. Boy Scout Rule

- Whenever modifying an existing file, leave it cleaner than you found it: rename unclear identifiers, extract nested conditionals into guard clauses, and remove unused code in the touched scope.
