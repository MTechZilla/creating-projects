import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/** Fails on problems a tool can find, such as pale text or a field without a label. */
export async function expectAccessible(page: Page) {
    const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
    const problems = violations.flatMap(({ id, nodes }) =>
        nodes.map(
            (node) => `${id}: ${node.target.join(" ")}. ${node.failureSummary}`
        )
    );
    expect(problems).toEqual([]);
}
