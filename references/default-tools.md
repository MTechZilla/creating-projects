# Default tools

No version numbers here on purpose: `scripts/preflight.mjs` finds them.

**Fixed.** The rest of the setup depends on these:

| Job | Tool |
|---|---|
| Framework | Next.js App Router, React, TypeScript |
| Packages | npm |
| Data checks, environment checks | Zod, T3 Env |
| Unit tests | Vitest, Testing Library |
| Browser and accessibility tests | Playwright, axe |
| Lint, format, commit checks | ESLint with Next.js rules, Prettier, Husky, lint-staged (quick checks only) |

**Can be swapped:**

| Job | Default | Swap when |
|---|---|---|
| UI | shadcn/ui on Tailwind | The user prefers any other library, or a client design system exists. See [other-ui-library.md](other-ui-library.md) |
| Full checks, updates | GitHub Actions, Dependabot | The project uses another git host. Write that host's version of `ci.yml` by hand, and say in the plan that it can't be tested here |

**Can be left out:**

| Job | Default | Leave out when |
|---|---|---|
| Data from an API, forms | TanStack Query, React Hook Form | The app only shows data: `--read-only` |
| Component pages | Storybook | The user doesn't want it, or it is a throwaway prototype: `--no-storybook` |
| Outside skills | Three Vercel skills | The user doesn't want them: skip phase 7, and remove the rules in `AGENTS.md` that mention installed skills |
| Full checks, updates | GitHub Actions, Dependabot | A throwaway prototype: delete `.github/` in phase 8, and remove the mentions of CI in `AGENTS.md` and `.env.example` |

The two options remove the files, scripts and rules of the tools they leave out. For anything else left out, remove them by hand.

## Why some versions are held back

- **TypeScript:** the ESLint rules Next.js uses support only some TypeScript versions. The version check finds the limit.
- **Very new releases:** anything under 3 days old is skipped, because bad or hijacked releases are usually caught in that time.
- **ESLint peer warnings:** `npm install` can warn that some ESLint plugins inside `eslint-config-next` haven't declared support for the newest ESLint. Next.js itself ships that combination, so warnings are fine. An error isn't.

## Skills added to each project

| Skill | Source | Use |
|---|---|---|
| `vercel-react-best-practices` | `vercel-labs/agent-skills` | Performance |
| `web-design-guidelines` | `vercel-labs/agent-skills` | UI and accessibility review |
| `next-dev-loop` | `vercel/next.js` | Checking changes while the app runs. Needs `agent-browser` installed globally |
| `verify-<app>` | Our template | Proving a change works |

The first conflicts with team rules on barrel files and SWR. The project's `AGENTS.md` says team rules win.

## Not in version one

Say so if the user needs one, and offer to add it as normal work after setup:

login, database, dark mode (the colours exist, but nothing turns them on), error tracking, analytics, several languages, monorepo, company design preset, strict content security policy, deployment, a framework other than Next.js, a package manager other than npm (pnpm, Yarn, Bun), checking existing projects.
