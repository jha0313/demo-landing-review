const { test, expect } = require("@playwright/test");
const { URL_OF_PAGE } = require("./page");

// 반드시 있어야 하는 기간과 그때 보이는 것
const STAGES = {
  하루: { map: "map-day.svg", count: "2% 골목 9개를 칠했어요" },
  "한 달": { map: "map-month.svg", count: "38% 골목 212개를 칠했어요" },
  "일 년": { map: "map-year.svg", count: "91% 골목 508개를 칠했어요" },
};

const FIRST_STAGE = "한 달";

// 반드시 있어야 하는 요금제와 그때 보이는 금액
const PLANS = {
  "한 동네": { 매달: "0원", 매년: "0원" },
  "여러 동네": { 매달: "3,900원 한 달", 매년: "39,000원 일 년" },
  함께: { 매달: "6,900원 한 달", 매년: "69,000원 일 년" },
};

// 조금이라도 보이는 지도를 모두 읽어요. 다 보이면 opacity가 1이에요
const visibleMaps = (page) =>
  page.locator(".canvas img").evaluateAll((maps) =>
    maps
      .filter((map) => map.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && map.naturalWidth > 0)
      .map((map) => ({ alt: map.alt, file: map.currentSrc.split("/").pop(), opacity: getComputedStyle(map).opacity })),
  );

// 요소와 그 안의 글이 모두 보일 때만 글을 읽어요
const readShown = (locator) =>
  locator.evaluateAll((nodes) =>
    nodes.map((node) => {
      const shown = [node, ...node.children].every((part) => part.checkVisibility({ visibilityProperty: true, opacityProperty: true }));
      return shown ? node.innerText.replace(/\s+/g, " ").trim() : "보이지 않아요";
    }),
  );

async function expectStage(page, name) {
  const { map, count } = STAGES[name];
  await expect.poll(() => visibleMaps(page), `${name}: 보이는 지도`).toEqual([{ alt: `${name} 동안 칠한 지도`, file: map, opacity: "1" }]);
  expect.soft(await readShown(page.locator(".count")), `${name}: 보이는 숫자`).toEqual([count]);
}

// 누른 버튼만 "true"이고 나머지는 "false"예요
async function expectPressed(group, name) {
  const states = await group.getByRole("button").evaluateAll((buttons) => buttons.map((button) => [button.textContent.trim(), button.getAttribute("aria-pressed")]));
  expect.soft(states, `${name}: 선택 상태`).toEqual(states.map(([label]) => [label, String(label === name)]));
}

// 요금제마다 화면에 보이는 금액을 읽어요. 금액이 없거나 모양이 다르면 실패해요
async function readPrices(page) {
  const names = await readShown(page.locator(".plan h3"));
  const prices = await readShown(page.locator(".plan .price"));
  expect(prices.length, "요금제마다 금액이 하나 있어요").toBe(names.length);
  const plans = names.map((name, index) => [name, prices[index]]);
  for (const [plan, price] of plans) expect.soft(price, `${plan}: 금액 모양`).toMatch(/^(0원|[1-9]\d{0,2}(,\d{3})*원 (한 달|일 년))$/);
  expect(new Set(names).size, "요금제 이름이 겹치지 않아요").toBe(plans.length);
  return Object.fromEntries(plans);
}

const toNumber = (price) => Number(price.split("원")[0].replaceAll(",", ""));

test.beforeEach(async ({ page }) => {
  page.errors = [];
  page.on("pageerror", (error) => page.errors.push(error.message));
  await page.goto(URL_OF_PAGE);
});

test.afterEach(async ({ page }) => {
  expect(page.errors, "페이지 오류").toEqual([]);
});

test("기간 버튼: 처음과 누른 뒤에 하루, 한 달, 일 년의 지도와 숫자가 맞아요", async ({ page }) => {
  const group = page.getByRole("group", { name: "걸은 기간" });
  await expectPressed(group, FIRST_STAGE);
  await expectStage(page, FIRST_STAGE);
  for (const name of Object.keys(STAGES)) {
    await group.getByRole("button", { name, exact: true }).click();
    await expectStage(page, name);
  }
});

test("기간 버튼: 모든 버튼이 자기 지도 하나만 보여 주고, 기간이 길수록 숫자가 커요", async ({ page }) => {
  const group = page.getByRole("group", { name: "걸은 기간" });
  const percents = [];
  for (const button of await group.getByRole("button").all()) {
    const name = await button.textContent();
    await button.click();
    await expectPressed(group, name);
    await expect.soft
      .poll(async () => (await visibleMaps(page)).map(({ alt, opacity }) => [alt, opacity]), { message: `${name}: 보이는 지도`, timeout: 2000 })
      .toEqual([[`${name} 동안 칠한 지도`, "1"]]);
    percents.push(parseInt(await page.locator("[data-percent]").innerText(), 10));
  }
  expect(percents.length).toBeGreaterThanOrEqual(Object.keys(STAGES).length);
  expect(percents).toEqual([...new Set(percents)].sort((a, b) => a - b));
});

test("요금 버튼: 매년 요금은 매달 요금의 열 배이고 되돌릴 수 있어요", async ({ page }) => {
  const group = page.getByRole("group", { name: "결제 주기" });
  const required = (cycle) => Object.fromEntries(Object.entries(PLANS).map(([plan, price]) => [plan, price[cycle]]));

  await expectPressed(group, "매달");
  const monthly = await readPrices(page);
  expect.soft(monthly).toMatchObject(required("매달"));

  await group.getByRole("button", { name: "매년" }).click();
  await expectPressed(group, "매년");
  const yearly = await readPrices(page);
  expect.soft(yearly).toMatchObject(required("매년"));
  for (const plan in monthly) expect.soft(toNumber(yearly[plan]), `${plan}: 매년 금액`).toBe(toNumber(monthly[plan]) * 10);

  await group.getByRole("button", { name: "매달" }).click();
  await expectPressed(group, "매달");
  expect.soft(await readPrices(page)).toEqual(monthly);
});
