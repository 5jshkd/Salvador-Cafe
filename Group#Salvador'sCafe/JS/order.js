"use strict";

(() => {
  const form = byId("order-form");
  const summary = byId("summary");

  function getSelectedSize() {
    const sizeEl = byId("size");
    return sizeEl ? sizeEl.value.trim() : "";
  }

  function getSelectedQuantity() {
    const qtyEl = byId("quantity");
    const parsed = qtyEl ? parseInt(qtyEl.value, 10) : 1;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  }

  function formatItemLine(item) {
    const qty = Number(item.qty) > 0 ? Number(item.qty) : getSelectedQuantity();
    const size = item.size || getSelectedSize();
    const sizeLabel = size ? ` (${size})` : "";
    return `${item.name}${sizeLabel} × ${qty}: ${peso(item.price * qty)}`;
  }

  function renderSummary() {
    const cart = store.get("sc_cart", []);
    if (byId("sum-total")) byId("sum-total").textContent = peso(cartTotal(cart));
    if (!summary) return;
    const tag = summary.matches("table, tbody") ? "tr" : summary.matches("ul, ol") ? "li" : "p";
    const lines = cart.length
      ? cart.map(formatItemLine)
      : ["Your cart is empty."];
    summary.replaceChildren(...lines.map(line => {
      if (tag !== "tr") return make(tag, line);
      const row = make("tr");
      row.append(make("td", line));
      return row;
    }));
  }

  // Reads every filled-in field, using its <label> as the title
  function readDetails() {
    const details = [];
    [...form.elements].forEach(el => {
      if (el.matches("button, fieldset, [type=submit], [type=reset], [type=button], [type=hidden], [type=password]")) return;
      if ((el.type === "radio" || el.type === "checkbox") && !el.checked) return;
      const isChoice = el.type === "radio" || el.type === "checkbox";
      const labelText = el.labels?.[0]?.textContent.trim();
      const label = isChoice ? (el.name || "Option") : (labelText || el.name || el.id || "Detail");
      let value = el.value.trim();
      if (isChoice && value === "on") value = labelText || "Yes";
      if (value) details.push({ label, value });
    });
    return details;
  }

  form?.addEventListener("submit", e => {
    e.preventDefault();
    const cart = store.get("sc_cart", []);
    if (!cart.length) { alert("Your cart is empty."); return; }

    // Reject fields that contain only spaces
    form.querySelectorAll("input:not([type=radio]):not([type=checkbox]):not([type=file]), textarea").forEach(el => {
      el.setCustomValidity("");
      if (el.required && el.value && !el.value.trim()) el.setCustomValidity("Please fill in this field.");
      el.oninput = () => el.setCustomValidity("");
    });
    // Uses required, type, minlength, pattern, etc. from your HTML
    if (!form.reportValidity()) return;

    const normalizedItems = cart.map(item => ({
      ...item,
      size: item.size || getSelectedSize(),
      qty: Number(item.qty) > 0 ? Number(item.qty) : getSelectedQuantity()
    }));

    const order = {
      number: "SC-" + Date.now(),
      date: new Date().toLocaleString(),
      customer: readDetails(),
      items: normalizedItems,
      total: cartTotal(normalizedItems)
    };
    if (!store.set("sc_orders", [...store.get("sc_orders", []), order])) {
      alert("Your order could not be saved in this browser.");
      return;
    }
    store.set("sc_cart", []);
    location.href = "orders.html";
  });

  byId("size")?.addEventListener("change", renderSummary);
  byId("quantity")?.addEventListener("input", renderSummary);
  window.addEventListener("pageshow", () => { updateCartCount(); renderSummary(); });
  renderSummary();
})();

(function () {
  var link = document.querySelector('#summary ~ p a, a[href="order.html"]');
  // pick the link whose text says "Edit cart"
  document.querySelectorAll("a").forEach(function (a) {
    if (/edit cart/i.test(a.textContent)) link = a;
  });
  if (!link) return;

  link.setAttribute("href", "products.html#cart");
  link.addEventListener("click", function (e) {
    e.preventDefault();
    window.location.href = "products.html#cart";
  });
})();