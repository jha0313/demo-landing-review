const { test, expect } = require("@playwright/test");
const { URL_OF_PAGE } = require("./page");

const toNumber = (text) => Number(text.replace(/[^\d]/g, ""));

test.beforeEach(async ({ page }) => {
  page.errors = [];
  page.on("pageerror", (error) => page.errors.push(error.message));
  await page.goto(URL_OF_PAGE);
});

test.afterEach(async ({ page }) => {
  expect(page.errors, "페이지 오류").toEqual([]);
});

test("기간 버튼: 누르면 그 기간의 지도만 보이고, 기간이 길수록 숫자가 커요", async ({ page }) => {
  const percents = [];
  const buttons = await page.getByRole("group", { name: "걸은 기간" }).getByRole("button").all();
  for (const button of buttons) {
    const name = await button.textContent();
    await button.click();
    await expect.soft(button, name).toHaveAttribute("aria-pressed", "true");
    await expect
      .soft(async () => {
        const shown = await page
          .locator(".canvas img")
          .evaluateAll((maps) => maps.filter((map) => getComputedStyle(map).opacity === "1" && map.naturalWidth > 0).map((map) => map.alt));
        expect(shown, `${name}: 보이는 지도`).toEqual([`${name} 동안 칠한 지도`]);
      })
      .toPass({ timeout: 2000 });
    percents.push(toNumber(await page.locator("[data-percent]").textContent()));
  }
  expect(percents, "하루부터 일 년까지 커져요").toEqual([...new Set(percents)].sort((a, b) => a - b));
});

test("요금 버튼: 매년 요금은 매달 요금의 열 배이고 되돌릴 수 있어요", async ({ page }) => {
  const prices = page.locator(".plan .price b");
  const units = page.locator(".plan [data-unit]");
  const monthly = await prices.allTextContents();

  await page.getByRole("button", { name: "매년" }).click();
  expect.soft((await prices.allTextContents()).map(toNumber)).toEqual(monthly.map((price) => toNumber(price) * 10));
  for (const unit of await units.allTextContents()) expect.soft(unit).toBe("일 년");

  await page.getByRole("button", { name: "매달" }).click();
  expect.soft(await prices.allTextContents()).toEqual(monthly);
  for (const unit of await units.allTextContents()) expect.soft(unit).toBe("한 달");
});
