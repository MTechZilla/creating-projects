# Using a UI library other than shadcn/ui

Read this only when the approved plan uses another UI library. It changes some steps in [build-steps.md](build-steps.md); everything not listed here stays the same. Tested with Chakra UI, MUI and Mantine.

## Before the plan

1. Read the library's own setup page for the Next.js App Router. Don't work from memory: setup differs between major versions.
2. Run the version check with every package that page asks for. They replace shadcn in the table:

   ```bash
   node <skill>/scripts/preflight.mjs <full-path-of-app> @chakra-ui/react @emotion/react
   ```

3. Tell the user in the plan if the library doesn't support the chosen React or Next.js version, needs a paid licence, or has had no release for a year. Suggest an alternative, but the choice is theirs.
4. Find out whether it is built on Tailwind (such as HeroUI or daisyUI) or brings its own styles (such as Chakra UI, MUI or Mantine).

Use one UI library only. Don't install shadcn next to it.

## Changes to the commands

- **Phase 1:** if the library brings its own styles, use `--no-tailwind` instead of `--tailwind`.
- **Phase 3:** skip all three commands. Follow the library's setup page, with `--save-exact` and the checked versions.
- **Phase 5:** without Tailwind, leave out `@tailwindcss/vite`.

## Changes to the files

Run `add-templates.mjs` in each phase as usual, then change these files in the phase shown. Keep the texts, labels, roles and behaviour, so the tests pass without edits.

| Phase | File | Change |
|---|---|---|
| 3 | `src/components/common/UiProvider/` | New, with an `index.tsx`. Wrap `children` in it in `layout.tsx` until phase 4 moves it into `Providers`. Holds the library's provider and theme: the app font (`var(--font-geist-sans, ui-sans-serif, system-ui, sans-serif)`) and any brand colours. Light only. Skip it if the library has no provider |
| 4, 5 | `src/components/common/Providers/Providers.tsx`, `src/test/render.tsx` | Wrap the children in `UiProvider`. With `--read-only` there is no `Providers`, so `UiProvider` stays in `layout.tsx` |
| 3 | `src/app/page.tsx` | Use the library's components |
| 4 | `src/app/error.tsx`, `loading.tsx`, `not-found.tsx` | Use the library's components |
| 6 | `src/features/Tasks/Tasks.tsx`, `TaskForm.tsx`, `TaskList.tsx` | Same. The error text must stay linked to its field for screen readers, and long names must wrap |
| 4 | `src/app/global-error.tsx` | Plain HTML with no library components, because the provider may be what failed |
| 3 | `src/app/globals.css` | Without Tailwind, replace the starter's styles. They turn on system dark mode, and their `* { margin: 0; padding: 0 }` can cancel the library's spacing. Keep only the page frame: `body { display: flex; flex-direction: column; min-height: 100dvh; overflow-wrap: break-word; }`. The last rule makes long names wrap without inline styles |
| 5 | `.storybook/preview.tsx` | Import `globals.css` and add a decorator that wraps each story in `UiProvider`. Without Tailwind, skip the Tailwind change in `.storybook/main.ts` |
| 3 | `.prettierignore` | Remove the `src/components/ui` lines |
| 3 | `AGENTS.md` | Replace the `src/components/ui/` line with where the library's components, provider and theme are. Replace "Tailwind breakpoints" with the theme's breakpoints. Remove the `components/ui` exception |

Without Tailwind, also delete `src/app/page.module.css` in phase 1, when the starter page goes.

## Traps

- **Pale text:** a library's default colours can be too pale on white. Mantine's blue, red and grey text are. In phase 3, check that link, button, error and grey text have a contrast of at least 4.5:1, and fix the theme if not. The browser tests check this from phase 5.
- **Error colour:** some libraries silently ignore a colour name they don't know, so the text stays black. Use the library's own error component, and look at `save-failed.png` in phase 6.
- **Mantine:** the layout needs `ColorSchemeScript` with `forceColorScheme="light"` and `mantineHtmlProps` on `<html>`, and the project needs its PostCSS config. In server pages, use names like `PopoverTarget`, not `Popover.Target`.
- **Links:** a server page can't pass `next/link` to a prop such as MUI's `component`. Put that in a small `"use client"` component. Chakra's `asChild` works in server pages.
- **Styles from Emotion** (Chakra, MUI): MUI needs its `AppRouterCacheProvider` in `layout.tsx`, imported from the path for the installed Next.js version. For Chakra, the plain provider worked. Add the registry or `--webpack` from its docs only if you see a hydration error.
- **Dark mode:** some setup commands add a theme switcher or follow the system setting. Leave that out.

## Extra checks in step 5

- Open every page in both `npm run dev` and the built app, and read the browser console. There must be no hydration error.
- Open one page with the system set to dark. It must stay light and readable.
- Search for leftovers. This must print nothing (keep Tailwind matches if the library uses it):

  ```bash
  git grep -nIiE 'shadcn|tailwind|components/ui' -- . ':!.claude' ':!package-lock.json' ':!docs/project-setup.md'
  ```

In `docs/project-setup.md`, record the library and why it was chosen over the default.
