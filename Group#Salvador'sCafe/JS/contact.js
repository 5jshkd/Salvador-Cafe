"use strict";
// contact.js: validation, saving messages, thank-you message
(() => {
  const form = byId("contact-form");
  if (!form) return;

  // [input id, error span id, check, error message]  (matches contact.html)
  const rules = [
    ["cname", "name", v => v.length >= 2, "Please enter your name."],
    ["cemail", "email", v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), "Enter a valid email address."],
    ["msg", "message", v => v.length >= 10, "Message must be at least 10 characters."]
  ];

  function check([inputId, errorId, isValid, message]) {
    const input = byId(inputId);
    const ok = isValid(input.value.trim());
    const error = byId(errorId);
    if (error) {
      error.textContent = ok ? "" : message;
      error.style.color = "#d93025";
      error.style.display = "block";
    }
    input.setAttribute("aria-invalid", String(!ok));
    return ok;
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    byId("thanks").hidden = true;
    const results = rules.map(check); // checks all fields
    if (results.includes(false)) return;

    const saved = store.set("sc_messages", [...store.get("sc_messages", []), {
      name: byId("cname").value.trim(),
      email: byId("cemail").value.trim(),
      topic: byId("topic")?.value || "",
      message: byId("msg").value.trim(),
      date: new Date().toISOString()
    }]);
    if (!saved) { alert("Your message could not be saved in this browser."); return; }
    form.reset();
    byId("thanks").hidden = false;
  });

  form.addEventListener("reset", () => {
    rules.forEach(([inputId, errorId]) => {
      if (byId(errorId)) byId(errorId).textContent = "";
      byId(inputId).removeAttribute("aria-invalid");
    });
    byId("thanks").hidden = true;
  });
})();
