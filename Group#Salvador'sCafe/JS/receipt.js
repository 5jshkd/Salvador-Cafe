"use strict";
// receipt.js: show a receipt, list saved orders, print
(() => {
  const receipt = byId("receipt");
  const history = byId("orders");
  const orders = store.get("sc_orders", []);

  function showReceipt(order) {
    if (!receipt) return;
    if (!order) { receipt.replaceChildren(make("p", "No orders yet.")); return; }
    receipt.replaceChildren(
      make("h2", "Receipt " + order.number),
      make("p", order.date),
      ...order.customer.map(d => make("p", `${d.label}: ${d.value}`)),
      make("h3", "Items"),
      ...order.items.map(i => make("p", `${i.name}${i.size ? ` (${i.size})` : ""} × ${i.qty}: ${peso(i.price * i.qty)}`)),
      make("strong", "Total: " + peso(order.total))
    );
  }

  if (history) {
    const tag = history.matches("table, tbody") ? "tr" : history.matches("ul, ol") ? "li" : "div";
    const rows = [...orders].reverse().map(order => {
      const row = make(tag);
      const button = make("button", `${order.number} · ${peso(order.total)}`);
      button.type = "button";
      button.addEventListener("click", () => showReceipt(order));
      if (tag === "tr") {
        const cell = make("td");
        cell.append(button);
        row.append(cell);
      } else row.append(button);
      return row;
    });
    history.replaceChildren(...rows);
  }

  showReceipt(orders[orders.length - 1]);
  byId("print")?.addEventListener("click", () => window.print());
})();
