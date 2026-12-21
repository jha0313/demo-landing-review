const STAGES = {
  day: { percent: "2%", note: "골목 9개를 칠했어요" },
  month: { percent: "38%", note: "골목 212개를 칠했어요" },
  year: { percent: "91%", note: "골목 508개를 칠했어요" },
};

function press(button) {
  for (const other of button.parentElement.children) other.setAttribute("aria-pressed", String(other === button));
}

for (const button of document.querySelectorAll("button[data-stage]")) {
  button.addEventListener("click", () => {
    const { percent, note } = STAGES[button.dataset.stage];
    press(button);
    document.querySelector(".canvas").dataset.stage = button.dataset.stage;
    document.querySelector("[data-percent]").textContent = percent;
    document.querySelector("[data-note]").textContent = note;
  });
}
