# User Insights CLI (TypeScript)

A command-line script rewritten in **Strict TypeScript** (`"strict": true`) that concurrently fetches data from JSONPlaceholder and generates formatted user reports.

## Features & Requirements Satisfied
- Strict TypeScript: Built under full strict mode with explicit interfaces (`ApiUser`, `ApiPost`, `ApiTodo`, `UserReport`). Zero usage of `any`.
- Generic Utility: Uses a custom, reusable generic function `groupBy<T>` to group data structures.
- CLI Flag Filtering (`--min-posts`): Accepts `--min-posts=N` to filter users. Invalid non-numeric input (e.g., `--min-posts=abc`) exits with code `1`.
- Linting & Type-checking: Clean validation passing `npm run typecheck` and `npm run lint`.
