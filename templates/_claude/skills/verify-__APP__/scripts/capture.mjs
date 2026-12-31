#!/usr/bin/env node
// Usage: node capture.mjs <base-url> <output-folder> <path> [path...]
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const [baseUrl, outDir, ...routes] = process.argv.slice(2);
if (!baseUrl || !outDir || routes.length === 0) {
    console.error("Usage: capture.mjs <base-url> <output-folder> <path> ...");
    process.exit(1);
}

// Another app may already use the port, so check that this build is the one answering.
const buildId = existsSync(".next/BUILD_ID") && readFileSync(".next/BUILD_ID", "utf8").trim();
const isThisBuild =
    buildId &&
    (await fetch(new URL(`/_next/static/${buildId}/_buildManifest.js`, baseUrl)).then(
        (response) => response.ok,
        () => false
    ));
if (!isThisBuild) {
    console.error(
        `STOP: ${baseUrl} is not running this project's latest build. Run this from the project folder after \`npm run build\`, and start the server on a free port.`
    );
    process.exit(1);
}

const sizes = { phone: [375, 812], tablet: [768, 1024], desktop: [1440, 900] };
const problems = [];
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();

try {
    for (const route of routes) {
        for (const [size, [width, height]] of Object.entries(sizes)) {
            const label = `${route} (${size})`;
            const page = await browser.newPage({ viewport: { width, height } });
            page.on("console", (message) => {
                if (message.type() === "error")
                    problems.push(`${label}: console: ${message.text()}`);
            });
            page.on("pageerror", (error) =>
                problems.push(`${label}: page error: ${error.message}`)
            );
            page.on("response", (response) => {
                if (response.status() >= 400)
                    problems.push(
                        `${label}: ${response.status()} ${response.url()}`
                    );
            });
            await page.goto(new URL(route, baseUrl).href, {
                waitUntil: "networkidle",
            });
            const overflow = await page.evaluate(
                () =>
                    document.documentElement.scrollWidth -
                    document.documentElement.clientWidth
            );
            if (overflow > 0)
                problems.push(`${label}: scrolls sideways by ${overflow}px`);
            const name = route.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
            const file = path.join(outDir, `${name || "home"}-${size}.png`);
            await page.screenshot({ path: file, fullPage: true });
            console.log(`saved ${file}`);
            await page.close();
        }
    }
} finally {
    await browser.close();
}

if (problems.length > 0) {
    console.error(`\nProblems:\n- ${problems.join("\n- ")}`);
    process.exit(1);
}
console.log("\nNo problems found.");
