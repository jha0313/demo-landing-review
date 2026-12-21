const { test, expect } = require("@playwright/test");
const { URL_OF_PAGE } = require("./page");

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`화면 폭: ${width}px에서 넘치지 않고 버튼과 카드가 화면 안에 있어요`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(URL_OF_PAGE);
    expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), "본문 폭이 화면 폭을 넘어요").toBeLessThanOrEqual(width);

    const outside = await page.locator(".button, .tabs button, .card, .plan").evaluateAll(
      (nodes, limit) =>
        nodes
          .filter((node) => {
            const { left, right, width: size } = node.getBoundingClientRect();
            return size === 0 || left < 0 || right > limit;
          })
          .map((node) => `${node.className || node.tagName}: ${node.textContent.trim().slice(0, 12)}`),
      width,
    );
    expect.soft(outside, "화면 밖에 있어요").toEqual([]);
  });
}
