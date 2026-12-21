const fs = require("node:fs");
const { fileURLToPath } = require("node:url");
const { test, expect } = require("@playwright/test");
const { URL_OF_PAGE } = require("./page");

test("링크: 이동할 위치와 파일이 모두 있어요", async ({ page }) => {
  await page.goto(URL_OF_PAGE);
  const targets = await page.$$eval("a[href], link[href], script[src], img[src]", (nodes) =>
    nodes.map((node) => ({ written: node.getAttribute("href") ?? node.getAttribute("src"), url: node.href || node.src })),
  );
  expect(targets.length).toBeGreaterThan(0);

  const broken = [];
  for (const { written, url } of targets) {
    const target = new URL(url);
    if (target.protocol !== "file:") continue;
    const id = decodeURIComponent(target.hash.slice(1));
    target.hash = "";
    if (!fs.existsSync(fileURLToPath(target))) broken.push(`${written}: 파일이 없어요`);
    else if (id && (await page.locator(`[id="${id}"]`).count()) !== 1) broken.push(`${written}: 이동할 위치가 없어요`);
  }
  expect(broken).toEqual([]);
});
