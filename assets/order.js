const PRICE = 19000;
const MAX_QTY = 10;
const BULK_QTY = 3;
const BULK_RATE = 0.9;

function checkOrder(input) {
  const errors = {};
  const name = input.name.trim();
  const qty = parseInt(input.qty, 10) || 1;

  if (!name) errors.name = "받는 분을 적어 주세요.";
  if (qty > MAX_QTY) {
    errors.qty = `수량은 1개부터 ${MAX_QTY}개까지 숫자로 적어 주세요.`;
  }

  const ok = Object.keys(errors).length === 0;
  const rate = qty > BULK_QTY ? BULK_RATE : 1;
  return { ok, errors, name, qty, total: ok ? qty * PRICE * rate : 0 };
}

if (typeof document !== "undefined") {
  const form = document.getElementById("order");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const order = checkOrder({ name: form.name.value, qty: form.qty.value });
    for (const field of ["name", "qty"]) {
      const message = order.errors[field] || "";
      document.getElementById(`${field}-error`).textContent = message;
      form[field].setAttribute("aria-invalid", String(Boolean(message)));
    }
    document.getElementById("result").textContent = order.ok
      ? `${order.name} 님, ${order.qty}개를 예약했어요. 합계는 ${order.total.toLocaleString("ko-KR")}원이에요.`
      : "";
  });
}

if (typeof module !== "undefined") module.exports = { checkOrder };
