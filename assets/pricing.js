const MONTHS_PER_YEAR = 10;

const toNumber = (text) => Number(text.replace(/[^\d]/g, ""));
const toWon = (value) => `${value.toLocaleString("ko-KR")}원`;

function showCycle(cycle) {
  for (const price of document.querySelectorAll("[data-price]")) {
    const shown = toNumber(price.textContent);
    price.textContent = toWon(cycle === "year" ? shown * MONTHS_PER_YEAR : shown / MONTHS_PER_YEAR);
  }
  for (const unit of document.querySelectorAll("[data-unit]")) unit.textContent = cycle === "month" ? "한 달" : "일 년";
}

for (const button of document.querySelectorAll("button[data-cycle]")) {
  button.addEventListener("click", () => {
    press(button);
    showCycle(button.dataset.cycle);
  });
}
