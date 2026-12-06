# File Length Limit Constraint

All source code files in `src/` must be kept strictly under 500 lines long.

## Rules:
1. No `.ts` or `.tsx` file in `src/` should ever exceed 500 lines.
2. If a file grows near or beyond 500 lines, refactor and decompose it into modular sub-components, custom hooks, helper utilities, or data constants.
3. Always verify with `npm run build` after splitting files to ensure zero compilation or type errors.
