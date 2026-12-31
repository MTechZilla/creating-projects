// Run: node --test ~/.claude/skills/creating-projects/scripts/
import assert from "node:assert/strict";
import {
    mkdirSync,
    mkdtempSync,
    readdirSync,
    symlinkSync,
    writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import {
    checkFolder,
    loadSemver,
    packagesFor,
    resolveVersions,
} from "./preflight.mjs";

const semver = loadSemver();
const now = Date.parse("2030-01-31");
const doc = (versions, times = {}) => ({
    "dist-tags": { latest: Object.keys(versions).at(-1) },
    versions,
    time: Object.fromEntries(
        Object.keys(versions).map((v) => [v, times[v] ?? "2029-01-01"])
    ),
});
const run = (docs, nodeVersion = "v26.0.0") =>
    resolveVersions(docs, { nodeVersion, now, semver });

test("takes the latest when nothing conflicts", () => {
    assert.equal(run({ a: doc({ "1.0.0": {}, "2.0.0": {} }) }).chosen.a, "2.0.0");
});

test("steps a package down to fit a peer range and says why", () => {
    const { chosen, reasons } = run({
        lint: doc({ "1.0.0": { peerDependencies: { ts: "<6.1.0" } } }),
        ts: doc({ "6.0.3": {}, "7.1.2": {} }),
    });
    assert.equal(chosen.ts, "6.0.3");
    assert.match(reasons.ts[0], /lint 1.0.0 needs <6.1.0/);
});

test("steps the asking package down when no older peer fits", () => {
    const { chosen } = run({
        addon: doc({
            "1.0.0": { peerDependencies: { core: "^1" } },
            "2.0.0": { peerDependencies: { core: "^2" } },
        }),
        core: doc({ "1.0.0": {} }),
    });
    assert.equal(chosen.addon, "1.0.0");
});

test("respects Node, release age and prereleases", () => {
    const { chosen } = run(
        {
            node: doc({ "1.0.0": {}, "2.0.0": { engines: { node: ">=24" } } }),
            age: doc({ "1.0.0": {}, "1.1.0": {} }, { "1.1.0": "2030-01-30" }),
            pre: doc({ "1.0.0": {}, "2.0.0-beta.1": {}, "2.0.0": { deprecated: "x" } }),
        },
        "v22.0.0"
    );
    assert.deepEqual(chosen, { node: "1.0.0", age: "1.0.0", pre: "1.0.0" });
});

test("stops on a folder with files and leaves it alone", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "app-"));
    writeFileSync(path.join(dir, "notes.md"), "keep");
    assert.match(checkFolder(dir).stop, /not empty.*notes.md/);
    assert.deepEqual(readdirSync(dir), ["notes.md"]);
    assert.match(checkFolder(path.join(tmpdir(), "Bad Name")).stop, /not a valid/);
});

test("stops on paths where nothing can be created", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "app-"));
    writeFileSync(path.join(dir, "file"), "");
    symlinkSync("nowhere", path.join(dir, "link"));
    assert.match(checkFolder(path.join(dir, "file/app")).stop, /is a file/);
    assert.match(checkFolder(path.join(dir, "link")).stop, /broken link/);
    assert.match(checkFolder(path.join(dir, "~/app")).stop, /full path/);
    assert.match(checkFolder("/usr/new-app").stop, /permission/);
    assert.deepEqual(checkFolder(path.join(dir, "new/app")), {});
});

test("recognises its own unfinished setup", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "app-"));
    mkdirSync(path.join(dir, ".git"));
    writeFileSync(path.join(dir, ".git/setup-progress.md"), "- done: A1");
    assert.match(checkFolder(dir).resume, /A1/);
});

test("another UI library replaces shadcn", () => {
    assert.ok(packagesFor([]).includes("shadcn"));
    const packages = packagesFor(["@chakra-ui/react", "react"]);
    assert.ok(packages.includes("@chakra-ui/react"));
    assert.ok(!packages.includes("shadcn"));
    assert.equal(packages.filter((name) => name === "react").length, 1);
});

test("options leave out their packages", () => {
    const packages = packagesFor(["--read-only", "--no-storybook"]);
    assert.ok(packages.includes("shadcn"));
    assert.ok(!packages.some((name) => /storybook|react-query|form/.test(name)));
    assert.throws(() => packagesFor(["--no-storybok"]), /unknown option/);
});
