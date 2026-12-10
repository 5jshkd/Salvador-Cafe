"use strict";
// main.js: shared by every page. Load this BEFORE the page's own JS file.

const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { return false; }
  }
};

const byId = id => document.getElementById(id);
const peso = n => "₱" + Number(n).toFixed(2);
const cartTotal = items => items.reduce((sum, i) => sum + i.price * i.qty, 0);

// Creates an element with text (safe for user input)
function make(tag, text = "", className = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
}

function updateCartCount() {
  const count = byId("cart-count");
  if (count) count.textContent = store.get("sc_cart", []).reduce((n, i) => n + i.qty, 0);
}

/* Dark mode: supports both body.dark and [data-theme="dark"] CSS */
function applyTheme(dark) {
  const theme = dark ? "dark" : "light";
  document.body.classList.toggle("dark", dark);
  document.documentElement.dataset.theme = theme;
  document.body.dataset.theme = theme;
  const button = byId("dark-btn");
  if (button) {
    button.textContent = dark ? "☀️" : "🌙";
    button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  }
}

applyTheme(store.get("sc_dark", false));

byId("dark-btn")?.addEventListener("click", () => {
  const dark = !document.body.classList.contains("dark");
  applyTheme(dark);
  store.set("sc_dark", dark);
});

/* Navigation menu: adds the class "open" to #menuList */
byId("menu-btn")?.addEventListener("click", () => {
  const open = byId("menuList")?.classList.toggle("open");
  byId("menu-btn").setAttribute("aria-expanded", String(Boolean(open)));
});

updateCartCount();
// Keep pages in sync when using the Back button or another tab
window.addEventListener("pageshow", updateCartCount);
window.addEventListener("storage", updateCartCount);

(function(){var s=document.createElement('style');s.textContent=`
.search-results {
    position: absolute;
    top: calc(100% + 8px);
    left: 0;
    min-width: 260px;
    margin: 0;
    padding: 0.3rem;
    list-style: none;
    background: #fff;
    color: #3b2a20;
    border: 1.5px solid var(--espresso-ink);
    border-radius: 14px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
    z-index: 1000;
    max-height: 320px;
    overflow-y: auto;
}
.search-results[hidden] { display: none; }
.search-results li {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.4rem 0.6rem;
    border-radius: 10px;
    cursor: pointer;
    font-size: 0.9rem;
}
.search-results li img { border-radius: 50%; object-fit: cover; }
.search-results li small { margin-left: auto; opacity: 0.6; }
.search-results li:hover,
.search-results li.active { background: #f1e3d3; }
.search-results li.no-result { cursor: default; opacity: 0.7; }
`;document.head.appendChild(s);})();

// Search bar logic (home page + prefill on the Shop page)
(function () {
  var MENU = [
    { name: "Banana Matcha Latte", cat: "Coffee",   img: "Img/Banana Matcha Latte.jpg" },
    { name: "Iced Blueberry Latte", cat: "Coffee",  img: "Img/iced blueberry.jpg" },
    { name: "Matcha Latte",        cat: "Coffee",   img: "Img/Matcha Latte.jpg" },
    { name: "Iced Matcha Latte",   cat: "Coffee",   img: "Img/Iced Matcha Latte.jpg" },
    { name: "Macchiato",           cat: "Coffee",   img: "Img/Macchiato.jpg" },
    { name: "Black Coffee",        cat: "Coffee",   img: "Img/Black Coffee.jpg" },
    { name: "Hot Chocolate Drink", cat: "Coffee",   img: "Img/Hot Chocolate Drink.jpg" },
    { name: "Brownies",            cat: "Pastries", img: "Img/Brownies.jpg" },
    { name: "Crinkles",            cat: "Pastries", img: "Img/Crinkles.jpg" },
    { name: "Cookies",             cat: "Pastries", img: "Img/Cookies.jpg" },
    { name: "Croissant",           cat: "Pastries", img: "Img/Croissant.jpg" },
    { name: "Strawberry Cake",     cat: "Pastries", img: "Img/Strawberry Cake.jpg" },
    { name: "Ube Cupcake",         cat: "Pastries", img: "Img/Cupcake ube.jpg" },
    { name: "Chocolate Cupcake",   cat: "Pastries", img: "Img/cupcake chocolate.jpg" }
  ];

  function go(q) {
    window.location.href = "products.html?q=" + encodeURIComponent(q.trim());
  }

  // ---- Shop page: fill the search box from ?q= ----
  var shopBox = document.getElementById("search");
  if (shopBox) {
    var q = new URLSearchParams(location.search).get("q");
    if (q) {
      shopBox.value = q;
      shopBox.dispatchEvent(new Event("input", { bubbles: true }));
    }
    return;
  }

  // ---- Home page ----
  var input = document.querySelector(".search-pill input");
  if (!input) return;
  var pill = input.closest(".search-pill");
  pill.style.position = "relative";

  var list = document.createElement("ul");
  list.className = "search-results";
  list.id = "searchResults";
  list.setAttribute("role", "listbox");
  list.hidden = true;
  pill.appendChild(list);
  input.setAttribute("aria-controls", "searchResults");
  input.setAttribute("autocomplete", "off");

  var active = -1;
  var best = document.querySelectorAll("#bestSellers > *");

  function matches(term) {
    term = term.trim().toLowerCase();
    if (!term) return [];
    return MENU.filter(function (m) {
      return m.name.toLowerCase().indexOf(term) > -1 ||
             m.cat.toLowerCase().indexOf(term) > -1;
    });
  }

  function render() {
    var term = input.value;
    var found = matches(term);
    list.innerHTML = "";
    active = -1;

    // also filter the Best Sellers cards on the page
    best.forEach(function (el) {
      var hit = !term.trim() || el.textContent.toLowerCase().indexOf(term.trim().toLowerCase()) > -1;
      el.style.display = hit ? "" : "none";
    });

    if (!term.trim()) { list.hidden = true; return; }

    if (!found.length) {
      var none = document.createElement("li");
      none.className = "no-result";
      none.textContent = "No items match “" + term.trim() + "”";
      list.appendChild(none);
    } else {
      found.forEach(function (m) {
        var li = document.createElement("li");
        li.setAttribute("role", "option");
        li.innerHTML = '<img src="' + m.img + '" alt="" width="32" height="32"><span>' +
                       m.name + '</span><small>' + m.cat + '</small>';
        li.addEventListener("mousedown", function (e) { e.preventDefault(); go(m.name); });
        list.appendChild(li);
      });
    }
    list.hidden = false;
  }

  function highlight(i) {
    var items = list.querySelectorAll("li[role=option]");
    if (!items.length) return;
    active = (i + items.length) % items.length;
    items.forEach(function (li, n) { li.classList.toggle("active", n === active); });
  }

  input.addEventListener("input", render);
  input.addEventListener("focus", render);
  input.addEventListener("blur", function () { setTimeout(function () { list.hidden = true; }, 100); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); highlight(active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); highlight(active - 1); }
    else if (e.key === "Escape") { list.hidden = true; }
    else if (e.key === "Enter") {
      e.preventDefault();
      var items = list.querySelectorAll("li[role=option] span");
      if (active > -1 && items[active]) go(items[active].textContent);
      else if (input.value.trim()) go(input.value);
    }
  });
  document.addEventListener("click", function (e) { if (!pill.contains(e.target)) list.hidden = true; });
})();

if (false) {
// Creates an element with text (safe for user input)
function make(tag, text = "", className = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
}

function updateCartCount() {
  const count = byId("cart-count");
  if (count) count.textContent = store.get("sc_cart", []).reduce((n, i) => n + i.qty, 0);
}

/* Dark mode: supports both body.dark and [data-theme="dark"] CSS */
function applyTheme(dark) {
  const theme = dark ? "dark" : "light";
  document.body.classList.toggle("dark", dark);
  document.documentElement.dataset.theme = theme;
  document.body.dataset.theme = theme;
  const button = byId("dark-btn");
  if (button) {
    button.textContent = dark ? "☀️" : "🌙";
    button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  }
}
}

/* Best Sellers: click a product to open the Shop page filtered to that item */
(function () {
  var box = document.getElementById("bestSellers");
  if (!box) return;

  Array.prototype.forEach.call(box.children, function (item) {
    item.style.cursor = "pointer";
    item.setAttribute("role", "link");
    item.setAttribute("tabindex", "0");
    item.title = "View in Shop";
  });

  function open(item) {
    var name = item.textContent.trim();
    window.location.href = "products.html?q=" + encodeURIComponent(name);
  }

  box.addEventListener("click", function (e) {
    var item = e.target.closest("#bestSellers > *");
    if (item) open(item);
  });
  box.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var item = e.target.closest("#bestSellers > *");
    if (item) { e.preventDefault(); open(item); }
  });
})();