const { test, expect } = require("@playwright/test");
const { URL_OF_PAGE } = require("./page");

const won = (text) => Number(text.replace(/[^\d]/g, ""));

test.beforeEach(async ({ page }) => {
  page.errors = [];
  page.on("pageerror", (error) => page.errors.push(error.message));
  await page.goto(URL_OF_PAGE);
});

test.afterEach(async ({ page }) => {
  expect(page.errors, "페이지 오류").toEqual([]);
});

test("기간 버튼: 누를 때마다 그 기간의 지도 하나와 숫자가 보여요", async ({ page }) => {
  const seen = new Set();
  const buttons = await page.getByRole("group", { name: "걸은 기간" }).getByRole("button").all();
  for (const button of buttons) {
    const name = await button.textContent();
    await button.click();
    await expect.soft(button, name).toHaveAttribute("aria-pressed", "true");
    await expect
      .soft(async () => {
        const shown = await page
          .locator(".canvas img")
          .evaluateAll((maps) => maps.filter((map) => getComputedStyle(map).opacity === "1" && map.naturalWidth > 0).length);
        expect(shown, `${name}: 보이는 지도 수`).toBe(1);
      })
      .toPass({ timeout: 2000 });
    seen.add(await page.locator("[data-percent]").textContent());
  }
  expect(seen.size, "기간마다 숫자가 달라요").toBe(buttons.length);
});

test("요금 버튼: 매년 요금은 매달 요금의 열 배이고 되돌릴 수 있어요", async ({ page }) => {
  const prices = page.locator(".plan .price b");
  const units = page.locator(".plan [data-unit]");
  const monthly = await prices.allTextContents();

  await page.getByRole("button", { name: "매년" }).click();
  expect.soft((await prices.allTextContents()).map(won)).toEqual(monthly.map((price) => won(price) * 10));
  for (const unit of await units.allTextContents()) expect.soft(unit).toBe("일 년");

  await page.getByRole("button", { name: "매달" }).click();
  expect.soft(await prices.allTextContents()).toEqual(monthly);
  for (const unit of await units.allTextContents()) expect.soft(unit).toBe("한 달");
});
