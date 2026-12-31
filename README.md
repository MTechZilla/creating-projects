# creating-projects

A [Claude Code](https://code.claude.com/docs/en/skills) skill that takes a web app from an empty folder to a working, tested project. It shows you a plan first, then builds in eight small phases with one commit each.

## What you get

- Next.js (App Router), React and TypeScript
- shadcn/ui on Tailwind, or another UI library such as Chakra UI, MUI or Mantine
- An example feature with a form, a list and an API route
- Unit tests (Vitest, Testing Library), browser and accessibility tests (Playwright, axe), and Storybook
- ESLint, Prettier and pre-commit checks
- GitHub Actions and Dependabot
- An `AGENTS.md` with the project's coding rules

A version check picks the newest stable releases that work together, so no versions are fixed in the skill.

## Requirements

- Claude Code
- Git
- Node.js with npm. The skill checks your version and tells you if it can't be used.

## Install

```bash
git clone https://github.com/pratikshasontakke7/creating-projects.git ~/.claude/skills/creating-projects
```

## Use

In Claude Code, run:

```text
/creating-projects a booking app for a small hotel
```

Or ask in your own words, such as "start a new project for a todo app".

The skill asks for anything missing, then shows the plan. Nothing is created until you approve it. By default it also pauses for your approval before each commit.

You can ask for these in the plan:

- **Read-only app:** leaves out forms, TanStack Query and the API route.
- **No Storybook:** useful for quick prototypes.

## Not included

Login, a database, dark mode, deployment, monorepos, frameworks other than Next.js, and package managers other than npm. The example feature keeps its data in memory, so it is lost on restart.

## What's in this repo

| Path | Purpose |
|---|---|
| `SKILL.md` | The main instructions |
| `AGENTS.section.md` | Coding rules added to each new project |
| `references/` | Build steps, default tools and using other UI libraries |
| `scripts/` | Version check, template copying and the final clean-copy check |
| `templates/` | Files added to each new project |
| `templates-read-only/` | Replacements for read-only apps |
| `evals/` | Example prompts for testing the skill |

## Test the scripts

```bash
node --test scripts/*.test.mjs
```

## License

[MIT](LICENSE)
