#!/usr/bin/env node
// Adds the team files of one setup phase to a new Next.js project.
// Usage: node add-templates.mjs <project-folder> <phase 1-8> [--read-only] [--no-storybook]
// --read-only: the app only shows data, so no forms, TanStack Query or API route.
// Use the same options in every phase.
// Run the phases in order. Stops before writing anything if a file already exists with other content.
import {
    existsSync,
    mkdirSync,
    readdirSync,
    readFileSync,
    realpathSync,
    writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// The first match wins, so every template belongs to exactly one phase.
const PHASES = [
    [1, /^(_npmrc|_nvmrc|public\/)/],
    [2, /^(_prettier|_husky\/)/],
    [
        5,
        /^(vitest|playwright)\.config|^src\/test\/|^e2e\/(app|a11y)|^src\/app\/error\.(test|stories)/,
    ],
    [6, /^(src\/features\/|src\/app\/(api\/)?tasks\/|e2e\/)/],
    [
        4,
        /^(_env\.example|src\/env\.ts|src\/app\/|src\/components\/common\/Providers\/)/,
    ],
    [8, /^(_github\/|_claude\/|docs\/)/],
];
export const phaseOf = (template) =>
    PHASES.find(([, pattern]) => pattern.test(template))?.[0];

const skillDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const templates = path.join(skillDir, "templates");
// Replaces the files that need forms, TanStack Query or an API route.
const readOnlyTemplates = path.join(skillDir, "templates-read-only");
const REPLACED_WHEN_READ_ONLY =
    /^(src\/features\/|src\/app\/api\/|src\/components\/common\/Providers\/|src\/test\/render|e2e\/tasks)/;

const filesIn = (dir) =>
    readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name !== ".DS_Store")
        .map((entry) => {
            const file = path.join(entry.parentPath, entry.name);
            return { name: path.relative(dir, file), file };
        });

export const templateFiles = ({ readOnly, noStorybook } = {}) =>
    [
        ...filesIn(templates).filter(
            ({ name }) => !readOnly || !REPLACED_WHEN_READ_ONLY.test(name),
        ),
        ...(readOnly ? filesIn(readOnlyTemplates) : []),
    ].filter(({ name }) => !noStorybook || !name.includes(".stories."));

// Wording that is wrong once a tool is left out: [file, text, replacement].
const READ_ONLY_WORDING = [
    ["AGENTS.section.md", "`src/app/tasks`, `src/app/api/tasks` and", "`src/app/tasks` and"],
    [
        "AGENTS.section.md",
        "- Fetch client-side data with TanStack Query, through a function in `services/`. Check API responses with Zod.",
        "- Load data on the server, through a function in `services/`. Check it with Zod.",
    ],
    [
        "AGENTS.section.md",
        "handles loading, empty and error states. A failed refresh keeps the data already shown.",
        "handles loading, empty and error states.",
    ],
    [
        "AGENTS.section.md",
        " Only its `schemas/` can also be imported directly, by API routes.",
        "",
    ],
    ["AGENTS.section.md", "- Use TanStack Query for client-side data, not SWR.\n", ""],
    [
        "_claude/skills/verify-__APP__/SKILL.md",
        "A new task shows in the list and is still there after a reload",
        "The tasks are listed",
    ],
    [
        "_claude/skills/verify-__APP__/SKILL.md",
        "The browser tests also save pictures of error states, such as `save-failed.png`, in `test-results/`. Look at those too: an error message must look like an error, not like normal text.\n\n",
        "",
    ],
];
const NO_STORYBOOK_WORDING = [
    ["AGENTS.section.md", "browser tests, Storybook)", "browser tests)"],
    ["_prettierignore", ".storybook/storybook.lock\n", ""],
    ["_prettierignore", "storybook-static\n", ""],
];
export const reword = (name, text, { readOnly, noStorybook } = {}) =>
    [
        ...(readOnly ? READ_ONLY_WORDING : []),
        ...(noStorybook ? NO_STORYBOOK_WORDING : []),
    ]
        .filter(([file]) => file === name)
        .reduce((result, [, from, to]) => {
            if (!result.includes(from))
                throw new Error(`${name} no longer contains: ${from}`);
            return result.replace(from, () => to);
        }, text);

const isMain =
    process.argv[1] &&
    import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;
if (isMain) main();

function main() {
    const project = path.resolve(process.argv[2] ?? "");
    const phase = Number(process.argv[3]);
    const flags = process.argv.slice(4);
    const unknown = flags.filter(
        (flag) => !["--read-only", "--no-storybook"].includes(flag),
    );
    if (unknown.length > 0) {
        console.error(`STOP: unknown option ${unknown.join(", ")}.`);
        process.exit(1);
    }
    const options = {
        readOnly: flags.includes("--read-only"),
        noStorybook: flags.includes("--no-storybook"),
    };
    const inProject = (file) => path.join(project, file);

    if (!process.argv[2] || !existsSync(inProject("src/app/layout.tsx"))) {
        console.error(
            "STOP: give the folder of a Next.js project with src/app.",
        );
        process.exit(1);
    }

    if (!Number.isInteger(phase) || phase < 1 || phase > 8) {
        console.error("STOP: give the phase to add, 1 to 8.");
        process.exit(1);
    }

    const app = path.basename(project);
    const fill = (text) =>
        text
            .replaceAll("__APP__", app)
            .replaceAll("__NODE__", process.version.slice(1));

    const files = templateFiles(options)
        .filter(({ name }) => phaseOf(name) === phase)
        .map(({ name, file }) => ({
            // Dotfiles are stored with "_" so tools ignore them inside the skill.
            target: fill(name).replace(/^_/, "."),
            content: fill(reword(name, readFileSync(file, "utf8"), options)),
        }));

    const clashes = files.filter(
        ({ target, content }) =>
            existsSync(inProject(target)) &&
            readFileSync(inProject(target), "utf8") !== content,
    );
    if (clashes.length > 0) {
        console.error(
            `STOP: nothing was written. These files already exist:\n${clashes.map((f) => `- ${f.target}`).join("\n")}`,
        );
        process.exit(1);
    }

    for (const { target, content } of files) {
        mkdirSync(path.dirname(inProject(target)), { recursive: true });
        writeFileSync(inProject(target), content);
        console.log(`added ${target}`);
    }

    const edit = (file, change) => {
        const before = existsSync(inProject(file))
            ? readFileSync(inProject(file), "utf8")
            : "";
        const after = change(before);
        if (after === before) return;
        writeFileSync(inProject(file), after);
        console.log(`updated ${file}`);
    };

    const editPackage = (change) =>
        edit("package.json", (text) => {
            const pkg = JSON.parse(text);
            change(pkg);
            return JSON.stringify(pkg, null, 4) + "\n";
        });

    const edits = {
        1() {
            // Next.js manages its own block in AGENTS.md, so only add below it.
            const name = "AGENTS.section.md";
            const section = fill(
                reword(name, readFileSync(path.join(skillDir, name), "utf8"), options),
            );
            edit("AGENTS.md", (text) =>
                text.includes("# Team rules")
                    ? text
                    : text.trimEnd() + "\n" + section,
            );
            edit(".gitignore", (text) =>
                text.includes("!.env.example")
                    ? text
                    : `${text.trimEnd()}\n\n# team files\n!.env.example\n/playwright-report\n/test-results\n`,
            );
            editPackage((pkg) => {
                pkg.engines = { node: `>=${process.version.slice(1)}` };
                Object.assign(pkg.scripts, {
                    lint: "eslint --max-warnings=0",
                    typecheck: "next typegen && tsc --noEmit",
                    "check:quick": "npm run lint && npm run typecheck",
                    check: "npm run check:quick && npm run build",
                });
            });
        },
        2() {
            editPackage((pkg) => {
                Object.assign(pkg.scripts, {
                    format: "prettier --write .",
                    "format:check": "prettier --check .",
                    "check:quick":
                        "npm run format:check && npm run lint && npm run typecheck",
                    prepare: "husky",
                });
                pkg["lint-staged"] = {
                    "*.{js,mjs,ts,mts,tsx}": [
                        "eslint --fix --max-warnings=0 --no-warn-ignored",
                        "prettier --write",
                    ],
                    "*.{css,json,md,yml}": "prettier --write",
                };
            });
        },
        3() {
            // shadcn points --font-sans at itself, which silently drops the font.
            edit("src/app/globals.css", (text) =>
                text.replace(
                    "--font-sans: var(--font-sans);",
                    "--font-sans: var(--font-geist-sans, ui-sans-serif, system-ui, sans-serif);",
                ),
            );
        },
        4() {
            edit(
                ".env.local",
                (text) =>
                    text || readFileSync(inProject(".env.example"), "utf8"),
            );
        },
        5() {
            editPackage((pkg) => {
                Object.assign(pkg.scripts, {
                    test: "vitest run",
                    "test:watch": "vitest",
                    "test:e2e": "playwright test",
                    "check:quick":
                        "npm run format:check && npm run lint && npm run typecheck && npm run test",
                    check:
                        "npm run check:quick && npm run build && npm run test:e2e" +
                        (options.noStorybook
                            ? ""
                            : " && npm run build-storybook"),
                });
            });
        },
    };
    edits[phase]?.();
}
