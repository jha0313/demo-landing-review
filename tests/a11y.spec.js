const { test, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");
const { URL_OF_PAGE } = require("./page");

for (const width of [390, 1440]) {
  test(`접근성: ${width}px에서 글자 대비와 그림 설명이 기준에 맞아요`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(URL_OF_PAGE);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
    expect(violations.flatMap((rule) => rule.nodes.map((node) => `${rule.id}: ${node.target.join(" ")}`))).toEqual([]);
  });
}
