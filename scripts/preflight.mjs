#!/usr/bin/env node
// Checks the target folder and finds the newest package versions that work together.
// Usage: node preflight.mjs <target-folder> [--read-only] [--no-storybook] [ui-package ...]
// The options leave out the tools that add-templates.mjs leaves out.
// UI packages replace shadcn, for example: @chakra-ui/react @emotion/react
// Exit codes: 0 = ready, 2 = STOP (folder not usable), 3 = NODE (this Node is not usable),
// 4 = RESUME (folder holds an unfinished setup), 1 = the check itself failed.
import { execFileSync } from "node:child_process";
import {
    accessSync,
    constants,
    existsSync,
    lstatSync,
    readFileSync,
    readdirSync,
    realpathSync,
    statSync,
} from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const MIN_AGE_DAYS = 3; // keep equal to min-release-age in templates/_npmrc
// Older npm ignores min-release-age, and npm 10 can't resolve the test tools.
const MIN_NPM = "11.10.0";
// Written while setting up, deleted at the first commit. Git never commits it.
const PROGRESS_FILE = ".git/setup-progress.md";

export const PACKAGES = [
    "next",
    "react",
    "typescript",
    "@types/node",
    "eslint",
    "eslint-config-next",
    "eslint-config-prettier",
    "prettier",
    "shadcn",
    "@tanstack/react-query",
    "react-hook-form",
    "@hookform/resolvers",
    "zod",
    "@t3-oss/env-nextjs",
    "vite",
    "vitest",
    "@vitejs/plugin-react",
    "jsdom",
    "@testing-library/react",
    "@testing-library/dom",
    "@testing-library/user-event",
    "@testing-library/jest-dom",
    "@playwright/test",
    "@axe-core/playwright",
    "storybook",
    "@storybook/nextjs-vite",
    "husky",
    "lint-staged",
];

const LEFT_OUT = {
    "--read-only": ["@tanstack/react-query", "react-hook-form", "@hookform/resolvers"],
    "--no-storybook": ["storybook", "@storybook/nextjs-vite"],
};

export function packagesFor(args) {
    const flags = args.filter((arg) => arg.startsWith("--"));
    const uiPackages = args.filter((arg) => !arg.startsWith("--"));
    const unknown = flags.filter((flag) => !LEFT_OUT[flag]);
    if (unknown.length > 0) throw new Error(`unknown option ${unknown.join(", ")}`);
    const leftOut = flags.flatMap((flag) => LEFT_OUT[flag]);
    if (uiPackages.length > 0) leftOut.push("shadcn");
    return [
        ...new Set([
            ...PACKAGES.filter((name) => !leftOut.includes(name)),
            ...uiPackages,
        ]),
    ];
}

// npm ships semver, so use that copy instead of installing one.
function loadSemver() {
    const npm = realpathSync(
        execFileSync("which", ["npm"], { encoding: "utf8" }).trim()
    );
    return createRequire(npm)("semver");
}

/**
 * docs: { [name]: npm registry document }. Starts from the newest release of
 * each package and only steps down when Node or another package requires it.
 */
export function resolveVersions(docs, { nodeVersion, now, semver }) {
    const cutoff = now - MIN_AGE_DAYS * 24 * 60 * 60 * 1000;
    const nodeMajor = semver.major(nodeVersion);
    const candidates = {};
    const chosen = {};
    const reasons = {};

    for (const [name, doc] of Object.entries(docs)) {
        const latest = doc["dist-tags"].latest;
        reasons[name] = [];
        candidates[name] = Object.keys(doc.versions)
            .filter(
                (v) =>
                    !semver.prerelease(v) &&
                    !doc.versions[v].deprecated &&
                    semver.lte(v, latest)
            )
            .sort(semver.rcompare);

        const keep = (test, reason) => {
            const before = candidates[name][0];
            candidates[name] = candidates[name].filter(test);
            if (candidates[name].length === 0)
                throw new Error(`no usable version of ${name}: ${reason}`);
            if (candidates[name][0] !== before) reasons[name].push(reason);
        };
        keep(
            (v) => new Date(doc.time[v]).getTime() <= cutoff,
            `newest release is under ${MIN_AGE_DAYS} days old`
        );
        keep((v) => {
            const range = doc.versions[v].engines?.node;
            return !range || semver.satisfies(nodeVersion, range);
        }, `newer does not run on Node ${nodeVersion}`);
        if (name === "@types/node")
            keep(
                (v) => semver.major(v) === nodeMajor,
                `matches Node ${nodeMajor}`
            );
        chosen[name] = candidates[name][0];
    }

    for (let changed = true; changed; ) {
        changed = false;
        for (const name of Object.keys(docs)) {
            const peers =
                docs[name].versions[chosen[name]].peerDependencies ?? {};
            for (const [peer, range] of Object.entries(peers)) {
                if (!chosen[peer] || semver.satisfies(chosen[peer], range))
                    continue;
                const lower = candidates[peer].find(
                    (v) =>
                        semver.lt(v, chosen[peer]) && semver.satisfies(v, range)
                );
                // No older peer fits, so this package is the one that steps down.
                const target = lower ? peer : name;
                const next =
                    lower ??
                    candidates[name].find((v) => semver.lt(v, chosen[name]));
                if (!next)
                    throw new Error(`${name} needs ${peer} ${range}: no match`);
                reasons[target].push(
                    lower
                        ? `${name} ${chosen[name]} needs ${range}`
                        : `newer needs ${peer} ${range}`
                );
                chosen[target] = next;
                changed = true;
            }
        }
    }
    return { chosen, reasons };
}

function checkFolder(target) {
    if (target.split(path.sep).includes("~"))
        return { stop: `${target} contains "~". Give the full path instead.` };
    if (existsSync(path.join(target, PROGRESS_FILE)))
        return {
            resume: readFileSync(path.join(target, PROGRESS_FILE), "utf8"),
        };
    if (existsSync(target)) {
        if (!statSync(target).isDirectory())
            return { stop: `${target} is a file, not a folder.` };
        const found = readdirSync(target).filter((f) => f !== ".DS_Store");
        if (found.length > 0)
            return {
                stop: `${target} is not empty. It contains: ${found.slice(0, 15).join(", ")}${found.length > 15 ? ", ..." : ""}`,
            };
    }
    const name = path.basename(target);
    if (!/^[a-z0-9][a-z0-9-]*$/.test(name))
        return {
            stop: `"${name}" is not a valid name. Use lowercase letters, numbers and hyphens.`,
        };
    let parent = path.dirname(target);
    while (!existsSync(parent)) parent = path.dirname(parent);
    if (!statSync(parent).isDirectory())
        return { stop: `${parent} is a file, so nothing can go inside it.` };
    if (!existsSync(target) && lstatSync(target, { throwIfNoEntry: false }))
        return { stop: `${target} is a broken link.` };
    try {
        accessSync(existsSync(target) ? target : parent, constants.W_OK);
    } catch {
        return { stop: `You don't have permission to write in ${parent}.` };
    }
    try {
        const repo = execFileSync("git", ["rev-parse", "--show-toplevel"], {
            cwd: parent,
            encoding: "utf8",
            stdio: ["ignore", "pipe", "ignore"],
        }).trim();
        return {
            stop: `${target} is inside another git repository (${repo}). Choose a folder outside it.`,
        };
    } catch {
        return {};
    }
}

async function getJson(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
    return response.json();
}

async function main() {
    if (!process.argv[2]) throw new Error("Usage: preflight.mjs <folder> [--read-only] [--no-storybook] [ui-package ...]");
    const target = path.resolve(process.argv[2]);
    const { stop, resume } = checkFolder(target);
    if (stop) {
        console.log(`STOP: ${stop}`);
        process.exitCode = 2;
        return;
    }
    if (resume) {
        console.log(`RESUME: ${target} holds an unfinished setup.\n\n${resume}`);
        process.exitCode = 4;
        return;
    }
    console.log(`Folder: ${target} (free to use)`);

    const semver = loadSemver();
    const npmVersion = execFileSync("npm", ["-v"], { encoding: "utf8" }).trim();
    const registry = execFileSync("npm", ["config", "get", "registry"], {
        encoding: "utf8",
    })
        .trim()
        .replace(/\/$/, "");
    const releases = await getJson("https://nodejs.org/dist/index.json");
    const lts = releases.find((r) => r.lts).version;

    console.log(`Node: ${process.version} (latest LTS: ${lts})`);
    console.log(`npm: ${npmVersion}`);
    const nvmDir = process.env.NVM_DIR ?? path.join(homedir(), ".nvm");
    const ltsInstalled = existsSync(path.join(nvmDir, "versions/node", lts));
    const fix = ltsInstalled
        ? `${lts} is already installed: switch to it and run this again.`
        : `Ask before installing ${lts}.`;
    if (semver.lt(npmVersion, MIN_NPM)) {
        console.log(`NODE: not usable, its npm is older than ${MIN_NPM}. ${fix}`);
        process.exitCode = 3;
        return;
    }
    if (semver.lt(process.version, lts))
        console.log(`NODE: older than the latest LTS. ${fix}`);

    const packages = packagesFor(process.argv.slice(3));
    const list = await Promise.all(
        packages.map((p) => getJson(`${registry}/${p.replace("/", "%2f")}`))
    );
    const docs = Object.fromEntries(packages.map((p, i) => [p, list[i]]));

    const { chosen, reasons } = resolveVersions(docs, {
        nodeVersion: process.version,
        now: Date.now(),
        semver,
    });
    console.log("\n| Package | Latest | Use | Why not latest |");
    console.log("|---|---|---|---|");
    for (const name of packages) {
        const latest = docs[name]["dist-tags"].latest;
        const why = chosen[name] === latest ? "" : reasons[name].join("; ");
        console.log(`| ${name} | ${latest} | ${chosen[name]} | ${why} |`);
    }
}

if (import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href)
    main().catch((error) => {
        console.error(`Check failed: ${error.message}`);
        process.exitCode = 1;
    });

export { checkFolder, loadSemver };
