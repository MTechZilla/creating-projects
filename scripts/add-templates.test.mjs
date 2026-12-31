// Run: node --test ~/.claude/skills/creating-projects/scripts/
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { phaseOf, reword, templateFiles } from "./add-templates.mjs";

const both = { readOnly: true, noStorybook: true };
const names = (options) => templateFiles(options).map(({ name }) => name);

test("every template belongs to a phase", () => {
    assert.ok(names().length > 40);
    for (const options of [{}, both])
        assert.deepEqual(
            names(options).filter((name) => !phaseOf(name)),
            [],
        );
});

test("tests come with the code they test", () => {
    assert.equal(phaseOf("src/app/error.tsx"), 4);
    assert.equal(phaseOf("src/app/error.test.tsx"), 5);
    assert.equal(phaseOf("src/app/tasks/page.tsx"), 6);
    assert.equal(phaseOf("e2e/app.spec.ts"), 5);
    assert.equal(phaseOf("e2e/a11y.ts"), 5);
    assert.equal(phaseOf("e2e/tasks.spec.ts"), 6);
});

test("left-out tools leave nothing behind", () => {
    const list = names(both);
    assert.equal(new Set(list).size, list.length);
    const rules = path.join(import.meta.dirname, "../AGENTS.section.md");
    for (const { name, file } of [
        ...templateFiles(both),
        { name: "AGENTS.section.md", file: rules },
    ])
        assert.doesNotMatch(
            name + reword(name, readFileSync(file, "utf8"), both),
            /storybook|\.stories|tanstack|react-hook-form|api\/tasks|api routes/i,
            name,
        );
});
