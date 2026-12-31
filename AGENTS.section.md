
# Team rules

## Structure

- `src/app/`: routes only. Pages stay thin and render a feature.
- `src/features/<Name>/`: one folder per feature, holding its own `components/`, `hooks/`, `services/`, `schemas/`.
- `src/components/common/`: components shared by two or more features.
- `src/components/ui/`: shadcn components. Add with `npx shadcn add <name>`; don't restyle them for one screen.
- Outside a feature, import only from its index (`@/features/Tasks`). Only its `schemas/` can also be imported directly, by API routes.
- Every component folder has an `index.tsx` that exports the component. Don't create one index that exports everything. `components/ui` is the exception.
- `src/features/Tasks`, `src/app/tasks`, `src/app/api/tasks` and `e2e/tasks.spec.ts` are an example to copy. Delete them, and the link on the home page, once a real feature exists.

## Code

- Components `PascalCase`, hooks `useThing`, schemas `thing.schema.ts`.
- Use theme colours and Tailwind breakpoints. No hardcoded colours, breakpoints or one-off styles.
- Fetch client-side data with TanStack Query, through a function in `services/`. Check API responses with Zod.
- Every screen that loads data handles loading, empty and error states. A failed refresh keeps the data already shown.
- New environment variables go in `src/env.ts` and `.env.example`, with a harmless example value that passes the check: CI and the tests use that file. Never commit real values.

## Before saying "done"

- Run `npm run check` (format, lint, types, tests, build, browser tests, Storybook). Report failures; never hide or skip them.
- For anything a user can see, also use the `verify-__APP__` skill.
- Never use `--no-verify`. Never push or commit without being asked.

## When guidance conflicts

- These team rules take priority over installed skills.
- Keep one `index.tsx` per component folder, even where a skill advises against barrel files.
- Use TanStack Query for client-side data, not SWR.
- For Next.js itself, the docs in `node_modules/next/dist/docs/` win over memory.
