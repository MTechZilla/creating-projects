# Build steps

`<skill>` is this skill's folder, `<app>` the project name, `<v>` the version from the `Use` column of the version check. Check each tool's `--help` if a flag is refused, because these tools change.

If the plan uses a UI library other than shadcn/ui, read [other-ui-library.md](other-ui-library.md) first. It replaces some of these steps.

## Contents

| Phase | Adds | Commit message |
|---|---|---|
| 1 | Starter app, Node and npm settings, team rules | `chore: create <app>` |
| 2 | Lint rules, formatting, commit hook | `chore: add lint, format and commit checks` |
| 3 | UI library | `feat: add the UI library` |
| 4 | Environment checks, security headers, providers, error, loading and 404 pages | `feat: add the app base` |
| 5 | Vitest, Playwright, Storybook | `test: add unit, browser and component tests` (without Storybook: `test: add unit and browser tests`) |
| 6 | Example feature with its tests | `feat: add the example tasks feature` |
| 7 | Skills from outside the team, all generated files | `chore: add the Vercel skills` |
| 8 | CI, Dependabot, `verify-<app>` skill, setup record | `ci: add checks, updates and project docs` (without `.github/`: `docs: add the verify skill and setup record`) |

If the plan leaves out everything in a phase, skip that phase.

If the plan uses `--read-only` or `--no-storybook`, add the same options to every `add-templates.mjs` command, and skip the steps marked for them.

## Every phase

Run this first in every command, so installs skip releases under 3 days old and send no usage data:

```bash
export npm_config_min_release_age=3 NEXT_TELEMETRY_DISABLED=1 STORYBOOK_DISABLE_TELEMETRY=1
```

1. Do only this phase's steps. Install each package in the phase that uses it.
2. Read a file before editing it by hand, and change only what is listed, because the starter files change between versions.
3. From phase 2 on, run `npm run format`. Then run `npm run check`. It covers what exists so far and grows with each phase. Fix the cause of any failure. Its output is long, so save it to a file outside the project and read the exit code, the test totals and any errors.
4. In phases that change a page (1, 3, 4 and 6), open the changed pages in a browser and look at them. Without a browser tool, use `npx --yes playwright@<v> screenshot <url> <file outside the project>`, after `npx --yes playwright@<v> install chromium`.
5. Stage the files by name and look through `git status`. Nothing secret, and nothing that belongs to a later phase.
6. Commit as step 4 of `SKILL.md` says. Then add `- done: phase <n>` to the progress note.

Safe to ignore: ESLint peer warnings, Storybook's `MODULE_LEVEL_DIRECTIVE` warnings, npm's `install-scripts` warning, and lint-staged skipping its backup. Storybook shows the system font, because the app font is loaded in `layout.tsx`.

## Phase 1: starter app

From the parent folder:

```bash
mkdir <app> && git -C <app> init -b main
```

Start the progress note before anything else, so a setup that stops at any point can be continued. Write the approved plan to `<app>/.git/setup-progress.md`: purpose, Node version, every package version, the script options, how to commit (pause or approve once), and anything the user asked for. Put no secrets in it. Git never commits this file. Then:

```bash
npx --yes create-next-app@<v of next> <app> --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --agents-md --no-agent-feedback --disable-git --yes
cd <app>
```

`--disable-git` matters: without it the tool makes its own first commit. When it has finished, add `- done: starter` to the note.

**If the starter was cut off** (the note has no `- done: starter`), some of its files are missing and the tool refuses to run again in that folder. If only `.git` is there, run the command above. Otherwise check with `git log` that nothing is committed and that every file comes from the starter. If you see any other file, stop and ask. Then create the starter again in a new temporary folder with the same app name, and copy it over: `cp -R <temporary-folder>/<app>/. <app>/`.

```bash
npm install --save-exact -D typescript@<v> @types/node@<v>
node <skill>/scripts/add-templates.mjs <full-path-of-app> 1
```

`--save-exact` stops a later update from crossing a held-back version. Then by hand:

- `src/app/layout.tsx`: set the metadata to `title: { default: "<App title>", template: "%s | <App title>" }` and `description: "<One-line purpose>"`. If nothing uses the starter's second font (`Geist_Mono`), remove it here, and remove the `--font-mono` line that points at it from `src/app/globals.css`.
- `src/app/page.tsx`: replace the starter page with a `<main>`, an `<h1>` with the app title, and the purpose.
- `public/`: delete the starter images that nothing uses. Keep `.gitkeep`: Storybook fails without that folder.
- `README.md`: replace the starter text with the purpose, how to start (`nvm use`, `npm install`, `npm run dev`) and a link to `AGENTS.md`.

Format once with the team's settings, so phase 2 doesn't touch every file again:

```bash
npx --yes prettier@<v> --config <skill>/templates/_prettierrc.json --write . '!package-lock.json'
npm install
```

The last command gives `package-lock.json` the same indentation, which would otherwise rewrite the whole file in phase 2.

## Phase 2: code quality

```bash
npm install --save-exact -D prettier@<v> eslint-config-prettier@<v> husky@<v> lint-staged@<v>
node <skill>/scripts/add-templates.mjs <full-path-of-app> 2
npm install
```

The last command runs `prepare`, which turns on the commit hook.

`eslint.config.mjs`: keep what is there. Add `.claude/**`, `storybook-static/**`, `playwright-report/**`, `test-results/**` to the ignores (without `storybook-static/**` if the plan uses `--no-storybook`). Then add at the end of the list:

```js
{
    rules: {
        "no-restricted-imports": [
            "error",
            {
                paths: [{ name: "swr", message: "Use TanStack Query." }], // not with --read-only
                patterns: [
                    {
                        // Schemas stay open: API routes share them. With --read-only, leave out this line and the "!" pattern.
                        group: ["@/features/*/*", "!@/features/*/schemas"],
                        message: "Import from the feature's index instead.",
                    },
                ],
            },
        ],
    },
},
prettier, // import prettier from "eslint-config-prettier/flat"
```

Prove the hook works: put a lint error in a new file, stage it, run `git hook run pre-commit` and see it fail. Then unstage and remove that file.

## Phase 3: UI library

```bash
npx --yes shadcn@<v> init --defaults --yes --no-monorepo
npx --yes shadcn@<v> add button input label field skeleton --yes # with --read-only: button skeleton
node <skill>/scripts/add-templates.mjs <full-path-of-app> 3
```

The script only fixes a font setting that shadcn breaks. If the user gave a design or brand colours, set them as theme variables in `src/app/globals.css`.

## Phase 4: app base

```bash
npm install --save-exact zod@<v> @t3-oss/env-nextjs@<v>
node <skill>/scripts/add-templates.mjs <full-path-of-app> 4
```

Unless the plan uses `--read-only`, also run `npm install --save-exact @tanstack/react-query@<v>`.

The script also creates `.env.local`. Then by hand:

`next.config.ts`: keep the existing options, and add:

```ts
import "./src/env"; // stops the build when a variable is missing

const securityHeaders = [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=()",
    },
];

// inside nextConfig
poweredByHeader: false,
headers: async () => [{ source: "/:path*", headers: securityHeaders }],
```

`src/app/layout.tsx`: wrap `children` in `<Providers>` from `@/components/common/Providers` (not with `--read-only`, which has no providers), and add `metadataBase: new URL(env.NEXT_PUBLIC_APP_URL)` to the metadata, with `env` from `@/env`.

`README.md`: add `cp .env.example .env.local` to the start steps.

`src/app/robots.ts`: for an internal tool, change the rule to `{ userAgent: "*", disallow: "/" }`, remove the `sitemap` line and delete `sitemap.ts`. This only asks search engines to stay away. It doesn't protect the app.

## Phase 5: test tools

```bash
npm install --save-exact -D vite@<v> vitest@<v> @vitejs/plugin-react@<v> jsdom@<v> @testing-library/react@<v> @testing-library/dom@<v> @testing-library/user-event@<v> @testing-library/jest-dom@<v> @playwright/test@<v> @axe-core/playwright@<v> @tailwindcss/vite@<same version as the installed tailwindcss>
npx --yes storybook@<v> init --yes --no-dev --no-agent --type nextjs --builder vite --features docs a11y --package-manager npm --disable-telemetry
npx playwright install chromium
```

With `--no-storybook`, skip the second command, `@tailwindcss/vite` and everything about Storybook below.

Delete the sample stories Storybook just made in `src/stories`. Then:

```bash
node <skill>/scripts/add-templates.mjs <full-path-of-app> 5
```

It adds the test setup, and one unit test, story and browser test for the base pages. The browser tests also check accessibility. If they report pale text, fix the theme colour once, not the page.

`eslint.config.mjs`: Storybook adds its own rules here. Keep `prettier` last in the list.

`.storybook/main.ts`: the Next.js starter runs Tailwind through Turbopack, which Storybook doesn't use. Add:

```ts
// import tailwindcss from "@tailwindcss/vite";
viteFinal: (config) => ({
    ...config,
    plugins: [...(config.plugins ?? []), tailwindcss()],
}),
```

If a `postcss.config.*` file exists, Tailwind already works there: skip this and `@tailwindcss/vite`.

`.storybook/preview.tsx`: add `import "../src/app/globals.css";`.

## Phase 6: example feature

```bash
npm install --save-exact react-hook-form@<v> @hookform/resolvers@<v> # not with --read-only
node <skill>/scripts/add-templates.mjs <full-path-of-app> 6
```

`src/app/page.tsx`: add a `next/link` to `/tasks` with the text `See the example`.

**If the user's request is itself a task list**, the example is their real feature, not something to delete later. Change the link text to `Open tasks` (also in `e2e/tasks.spec.ts`), and remove the "example" wording from `AGENTS.md`. Do the same in the `verify-<app>` skill in phase 8.

The browser tests save a picture of a failed save in `test-results/` (not with `--read-only`). Look at it: the message must look like an error.

If the user asked for a read-only app and named its data, make the example their feature instead of keeping a task list next to it. If it is the app's only screen, show it on `/` and leave out `/tasks` and the link. Rename it everywhere: folders, components, schema and fields, unit and browser tests, `AGENTS.md` (also remove the rule about deleting the example), the commit message, and the `verify-<app>` skill in phase 8. Don't call the feature `Services`, because every feature already has a `services/` folder. Then `git grep -niw 'tasks\?' -- . ':!.claude' ':!package-lock.json'` must print nothing that belongs to the example.

## Phase 7: outside skills

```bash
npx --yes skills@latest add vercel-labs/agent-skills --skill vercel-react-best-practices web-design-guidelines -a claude-code -y --no-telemetry
npx --yes skills@latest add vercel/next.js --skill next-dev-loop -a claude-code -y --no-telemetry
```

These skills come from outside the team. Read each `SKILL.md` for anything that sends data out, asks for keys or installs software, and tell the user about it, along with any risk rating the installer shows.

These are about 80 files that nobody edits by hand. Tell the user that, so they know this commit needs no line-by-line review.

## Phase 8: CI and handover

```bash
node <skill>/scripts/add-templates.mjs <full-path-of-app> 8
```

`.github/dependabot.yml`: for each package held back because another package needs an older one (not because of release age), add an entry under `ignore`, starting at the first version that isn't allowed. Otherwise Dependabot keeps opening updates that can't pass. For example, for a needed range of `<6.1.0`:

```yaml
          # eslint-config-next needs <6.1.0. Remove this when it allows newer.
          - dependency-name: typescript
            versions: [">=6.1.0"]
```

`README.md`: add the main scripts, `npx playwright install chromium` (needed once on each machine, before `npm run check`) and a link to `docs/project-setup.md`.

Before committing this phase, do steps 5 to 7 of `SKILL.md`.

If `add-templates.mjs` stops in any phase because a file exists, compare the two and merge by hand.
