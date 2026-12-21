const { test, expect } = require("@playwright/test");
const { URL_OF_PAGE } = require("./page");

// 반드시 있어야 하는 기간과 그때 보이는 것
const STAGES = {
  하루: { map: "map-day.svg", percent: "2%", note: "골목 9개를 칠했어요" },
  "한 달": { map: "map-month.svg", percent: "38%", note: "골목 212개를 칠했어요" },
  "일 년": { map: "map-year.svg", percent: "91%", note: "골목 508개를 칠했어요" },
};

const toNumber = (text) => Number(text.replace(/[^\d]/g, ""));

const visibleMaps = (page) =>
  page.locator(".canvas img").evaluateAll((maps) =>
    maps
      .filter((map) => getComputedStyle(map).opacity === "1" && map.naturalWidth > 0)
      .map((map) => ({ alt: map.alt, file: map.src.split("/").pop() })),
  );

test.beforeEach(async ({ page }) => {
  page.errors = [];
  page.on("pageerror", (error) => page.errors.push(error.message));
  await page.goto(URL_OF_PAGE);
});

test.afterEach(async ({ page }) => {
  expect(page.errors, "페이지 오류").toEqual([]);
});

test("기간 버튼: 하루, 한 달, 일 년의 지도와 숫자가 맞아요", async ({ page }) => {
  const group = page.getByRole("group", { name: "걸은 기간" });
  for (const [name, { map, percent, note }] of Object.entries(STAGES)) {
    await group.getByRole("button", { name, exact: true }).click();
    await expect.poll(async () => (await visibleMaps(page)).map(({ file }) => file), `${name}: 보이는 지도`).toEqual([map]);
    await expect.soft(page.locator("[data-percent]")).toHaveText(percent);
    await expect.soft(page.locator("[data-note]")).toHaveText(note);
  }
});

test("기간 버튼: 모든 버튼이 자기 지도 하나만 보여 주고, 기간이 길수록 숫자가 커요", async ({ page }) => {
  const group = page.getByRole("group", { name: "걸은 기간" });
  const buttons = await group.getByRole("button").all();
  expect(buttons.length).toBeGreaterThanOrEqual(Object.keys(STAGES).length);

  const percents = [];
  for (const button of buttons) {
    const name = await button.textContent();
    await button.click();
    await expect.soft(group.locator('[aria-pressed="true"]')).toHaveText([name]);
    await expect.soft
      .poll(async () => (await visibleMaps(page)).map(({ alt }) => alt), { message: `${name}: 보이는 지도`, timeout: 2000 })
      .toEqual([`${name} 동안 칠한 지도`]);
    percents.push(toNumber(await page.locator("[data-percent]").textContent()));
  }
  expect(percents).toEqual([...new Set(percents)].sort((a, b) => a - b));
});

test("요금 버튼: 매년 요금은 매달 요금의 열 배이고 되돌릴 수 있어요", async ({ page }) => {
  const group = page.getByRole("group", { name: "결제 주기" });
  const pressed = group.locator('[aria-pressed="true"]');
  const prices = page.locator(".plan .price b");
  const units = page.locator(".plan [data-unit]");
  const monthly = await prices.allTextContents();
  const unitCount = await units.count();
  expect(unitCount).toBeGreaterThan(0);

  await group.getByRole("button", { name: "매년" }).click();
  await expect.soft(pressed).toHaveText(["매년"]);
  expect.soft((await prices.allTextContents()).map(toNumber)).toEqual(monthly.map((price) => toNumber(price) * 10));
  await expect.soft(units).toHaveText(Array(unitCount).fill("일 년"));

  await group.getByRole("button", { name: "매달" }).click();
  await expect.soft(pressed).toHaveText(["매달"]);
  await expect.soft(prices).toHaveText(monthly);
  await expect.soft(units).toHaveText(Array(unitCount).fill("한 달"));
});
