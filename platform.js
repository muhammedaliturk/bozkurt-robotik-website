import { products, families, language, tr, local, money, readCount, saveCount, orderEnquiry } from "./catalog-data.js?v=brv9";

const bagProduct = products.find(product => product.id === "brx-100");
const shopPath = local("shop");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const motionOff = () => reduced.matches || document.body.classList.contains("motion-paused");
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

function countLabels() {
  const count = readCount();
  for (const node of all("[data-cart-count]")) {
    node.textContent = count;
    node.closest("[data-cart-trigger]")?.setAttribute("aria-label", tr("Sepetim", "Cart") + " · " + count);
  }
}
all("[data-price]").forEach(node => {
  const product = products.find(item => item.id === node.dataset.price);
  if (product?.priceKurus != null) node.textContent = money(product.priceKurus);
});
countLabels();
for (const event of ["storage", "pageshow", "brx-cart-change"]) window.addEventListener(event, countLabels);

for (const menu of all(".premium-header details")) {
  menu.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
  menu.addEventListener("click", event => {
    if (event.target.closest("a")) menu.open = false;
  });
  document.addEventListener("click", event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
}
const languageLink = $("[data-language]");
if (languageLink && /\/shop(?:\.html)?$/.test(location.pathname)) {
  const href = languageLink.href;
  const sync = () => { languageLink.href = href + location.hash; };
  sync();
  window.addEventListener("hashchange", sync);
}
if (![...document.scripts].some(script => /\/script\.js(?:\?|$)/.test(script.src))) {
  const toggle = $(".motion-button");
  let preference;
  try { preference = localStorage.getItem("br-motion-v2"); } catch {}
  const apply = paused => {
    document.body.classList.toggle("motion-paused", paused);
    toggle?.setAttribute("aria-pressed", String(paused));
    toggle?.setAttribute("aria-label", paused ? tr("Animasyonları oynat", "Resume animations") : tr("Animasyonları durdur", "Pause animations"));
    toggle?.querySelector("path")?.setAttribute("d", paused ? "m8 5 11 7-11 7Z" : "M8 5v14M16 5v14");
  };
  apply(preference ? preference === "paused" : reduced.matches);
  toggle?.addEventListener("click", () => {
    const paused = !document.body.classList.contains("motion-paused");
    try { localStorage.setItem("br-motion-v2", paused ? "paused" : "running"); } catch {}
    apply(paused);
  });
  reduced.addEventListener("change", event => apply(event.matches));
}

function makeDialog(id, title, content, className = "") {
  const dialog = document.createElement("dialog");
  dialog.className = "platform-dialog " + className;
  dialog.setAttribute("aria-labelledby", id);
  dialog.innerHTML = '<div class="dialog-heading"><h2 id="' + id + '">' + title + '</h2><form method="dialog"><button class="tool-icon" aria-label="' +
    tr("Kapat", "Close") + '">×</button></form></div>' + content;
  dialog.addEventListener("click", event => {
    if (event.target === dialog) {
      const {left,right,top,bottom} = dialog.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
    }
  });
  document.body.append(dialog);
  return dialog;
}

// BRV-100 is presented for information only.
const powerLinks = all("[data-brv-detail]");
if (powerLinks.length) {
  const power = products.find(p => p.id === "brv-100");
  const detail = makeDialog("brv-title", power.name[language], `
    <div class="brv-stage"><span class="brv-tilt"><img src="${power.image}" alt="${power.name[language]}" width="1619" height="971"></span></div>
    <dl class="brv-spec">
      <div><dt>${tr("Giriş", "Input")}</dt><dd>12 V / 24 V</dd></div>
      <div><dt>${tr("Çıkış", "Output")}</dt><dd>5 V</dd></div>
      <div><dt>${tr("Akım", "Current")}</dt><dd>3 A</dd></div>
    </dl>
    <a class="button primary" href="mailto:info@bozkurtrobotik.com?subject=BRV-100%20${tr("Bilgi","Inquiry")}">${tr("BRV-100 için bilgi iste", "Ask about BRV-100")} ↗</a>`, "brv-detail");
  for (const link of powerLinks) link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    detail.showModal();
  });
}

const toast = document.createElement("div");
toast.className = "platform-toast";
toast.setAttribute("role", "status");
document.body.append(toast);
let toastTimer;
function announce(message) {
  toast.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.textContent = ""; }, 3000);
}

const drawer = makeDialog("bag-heading", tr("Sepetim", "Cart"),
  '<div data-drawer-item></div><div class="drawer-actions" data-drawer-actions></div>', "cart-drawer");
function drawCart() {
  const count = readCount();
  drawer.querySelector("[data-drawer-item]").innerHTML = count
    ? '<div class="drawer-line"><img alt="" width="120" height="88" src="' + bagProduct.image.replace("-live.webp","-live-thumb.webp") +
      '"><div><strong>BRX-100</strong><p>' + money(bagProduct.priceKurus) +
      '</p><div class="drawer-qty"><button type="button" data-delta="-1" aria-label="' + tr("Adedi azalt", "Decrease quantity") +
      '"' + (count === 1 ? " disabled" : "") + '>−</button><output aria-label="' + tr("Adet", "Quantity") + '">' + count +
      '</output><button type="button" data-delta="1" aria-label="' + tr("Adedi artır", "Increase quantity") +
      '"' + (count === 99 ? " disabled" : "") + '>+</button></div><button class="text-action" data-remove>' +
      tr("Ürünü kaldırın", "Remove item") + '</button></div></div><div class="drawer-total"><span>' +
      tr("Ara toplam", "Subtotal") + '</span><strong>' + money(count * bagProduct.priceKurus) + '</strong></div>'
    : '<p>' + tr("Sepetiniz boş.", "Your cart is empty.") + '</p>';
  drawer.querySelector("[data-drawer-actions]").innerHTML = count
    ? '<a class="button quiet" href="' + shopPath + '#cart">' + tr("Sepeti görüntüleyin", "View cart") +
      '</a><a class="button primary" href="' + orderEnquiry(count) + '">' + tr("E-posta ile talep oluşturun", "Enquire by email") + '</a>'
    : '<a class="button primary" href="' + local("catalog") + '">' + tr("Mağazaya gidin", "Browse store") + '</a>';
}
drawer.addEventListener("click", event => {
  const button = event.target.closest("[data-remove], [data-delta]");
  if (!button) return;
  const selector = button.hasAttribute("data-remove") ? ".dialog-heading button" : '[data-delta="' + button.dataset.delta + '"]:not(:disabled)';
  saveCount(button.hasAttribute("data-remove") ? 0 : Math.min(99, Math.max(1, readCount() + Number(button.dataset.delta))));
  drawCart();
  (drawer.querySelector(selector) || drawer.querySelector(".dialog-heading button")).focus();
});

const search = makeDialog("search-heading", tr("Ürün ara", "Search products"),
  '<form action="' + local("catalog") + '"><label>' + tr("Ürün adı, kodu veya teknik özellik", "Product name, code or specification") +
  '<input type="search" name="q" autofocus></label><button class="button primary">' + tr("Sonuçları göster", "Show results") +
  '</button></form><div class="quick-results" data-quick-results></div>');
const searchInput = search.querySelector("input");
function normalize(input) {
  return input.toLowerCase().replaceAll("ı", "i").normalize("NFKD").replace(/\p{Diacritic}/gu, "");
}
export function matches(product, query) {
  return normalize(query).trim().split(/\s+/).every(term =>
    normalize([product.id, product.terms, ...Object.values(product.name), ...Object.values(product.description)].join(" ")).includes(term));
}
function quickResults() {
  const results = products.filter(product => matches(product, searchInput.value));
  const list = search.querySelector("[data-quick-results]");
  list.replaceChildren();
  for (const product of results) {
    const result = document.createElement("a");
    result.href = local(product.id==="brx-100" || product.id==="brv-100" ? product.path : "catalog?family="+product.family+"&status=upcoming");
    result.className = "direction-link";
    const name = document.createElement("span");
    name.className = "action-name";
    name.textContent = product.name[language];
    result.append(name);
    result.insertAdjacentHTML("beforeend", '<svg class="direction-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>');
    list.append(result);
  }
  if (/arduino|stm32|teensy|esp32/i.test(searchInput.value)&&results.length) {
 const a=document.createElement("a");a.href=local("resources")+(/stm/i.test(searchInput.value)?"#stm32":"#arduino");a.textContent=tr("Kütüphaneleri indir","Download libraries");list.append(a)
}
  if (!results.length) list.textContent = tr("Eşleşen ürün bulunamadı.", "No products match.");
}
searchInput.addEventListener("input", quickResults);
quickResults();

document.addEventListener("click", event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const target = event.target.closest("[data-cart-trigger], [data-search-trigger], [data-add-product]");
  if (!target) return;
  if (target.matches("[data-search-trigger]")) {
    event.preventDefault();
    search.showModal();
    return;
  }
  if (target.matches("[data-cart-trigger]") && $(".store")) return;
  if (target.dataset.addProduct) {
    const quantity = target.closest(".purchase")?.querySelector("[data-add-quantity]");
    if (quantity && !quantity.reportValidity()) { event.preventDefault(); return; }
    const count = readCount();
    const next = Math.min(99, count + (quantity?.valueAsNumber || 1));
    if (!saveCount(next)) {
      event.preventDefault();
      announce(tr("Sepet kaydedilemedi. Tarayıcı depolamasını kontrol edin.", "Cart could not be saved. Check browser storage."));
      return;
    }
    if (next > count) announce(tr("BRX-100 sepete eklendi.", "BRX-100 added to your cart."));
  }
  event.preventDefault();
  drawCart();
  drawer.showModal();
});

const catalog = $("[data-catalog]");
if (catalog) {
  const params = new URLSearchParams(location.search);
  const family = $("[data-family]");
  const axes = $("[data-axes]");
  const query = $("[data-catalog-search]");
  const available = $("[data-available]");
  const sort = $("[data-sort]");
  family.add(new Option(tr("Tüm aileler", "All families"), ""));
  for (const id of new Set(products.map(product => product.family))) family.add(new Option(families[id][language], id));
  family.value = Object.hasOwn(families, params.get("family")) ? params.get("family") : "";
  query.value = params.get("q") || "";
  function showCatalog() {
    const familyProducts = products.filter(product => !family.value || product.family === family.value);
    const previous = axes.value;
    axes.replaceChildren(new Option(tr("Tümü", "All"), ""));
    for (const value of new Set(familyProducts.map(product => product.axes).filter(Boolean))) axes.add(new Option(value, value));
    axes.value = [...axes.options].some(option => option.value === previous) ? previous : "";
    $("[data-facet-label]").hidden = family.value !== "imu";
    const results = familyProducts.filter(product =>
      matches(product, query.value) && (!available.checked || product.priceKurus != null) &&
      (family.value !== "imu" || !axes.value || Number(axes.value) === product.axes));
    if (sort.value === "price") results.sort((a,b) => (a.priceKurus ?? Infinity) - (b.priceKurus ?? Infinity));
    if (sort.value === "name") results.sort((a,b) => a.name[language].localeCompare(b.name[language], language));
    $("[data-results]").textContent = results.length ? results.length + tr(" ürün", " products") :
      tr("Sonuç bulunamadı. Aramayı veya filtreleri değiştirin.", "No results. Try changing your search or filters.");
    catalog.innerHTML = results.map((product, i) => {
      const sellable = product.priceKurus != null;
      return '<article class="catalog-card"><a class="catalog-art" href="' + local(product.path) + '" aria-label="' + product.name[language] + '">' +
        (product.image ? '<img loading="' + (i < 3 ? "eager" : "lazy") + '" src="' + product.image + '" alt="" width="460" height="280">' : '<span class="axis-art" aria-hidden="true"><svg viewBox="0 0 160 100" width="160" height="100"><path d="M80 49 140 72M80 49 23 74M80 49V8M49 39l31-16 32 16v29L80 86 49 69zM49 39l31 17 32-17M80 56v30" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="80" cy="49" r="4" fill="#bd3028"/></svg></span>') +
        '</a><div class="catalog-card-body"><p class="br-kicker">' + families[product.family][language] +
        '</p><h2><a href="' + local(product.path) + '">' + product.name[language] +
        '</a></h2><p>' + product.description[language] + '</p><div class="catalog-buy">' +
        (sellable ? '<strong>' + money(product.priceKurus) + '</strong><a class="button primary" data-add-product="' + product.id +
          '" href="' + shopPath + '?add=' + product.id + '#cart">' + tr("Sepete ekleyin", "Add to cart") + '</a>'
          : '<span class="dev-state">' + tr("Geliştirme aşamasında", "In development") + '</span>') +
        '</div></div></article>';
    }).join("");
  }
  for (const input of [family, axes, available, sort]) input.addEventListener("change", showCatalog);
  query.addEventListener("input", showCatalog);
  showCatalog();
  if (params.has("search")) query.focus();
}

const copy = $("[data-copy-code]");
copy?.addEventListener("click", async () => {
  const code = copy.closest(".code-panel").querySelector("code");
  try {
    await navigator.clipboard.writeText(code.textContent);
    announce(tr("Kod kopyalandı.", "Code copied."));
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(code);
    selection.removeAllRanges();
    selection.addRange(range);
    announce(tr("Kod seçildi.", "Code selected."));
  }
});
const productTitle = $("#product-title");
if (productTitle) {
  const markup = document.createElement("script");
  markup.type = "application/ld+json";
  const origin = "https://bozkurtrobotik.com";
  const url = origin + local("brx-100");
  markup.textContent = JSON.stringify({
    "@context": "https://schema.org", "@type": "Product",
    name: bagProduct.name[language], description: bagProduct.description[language],
    image: origin + bagProduct.image, sku: "BRX-100", brand: {"@type":"Brand",name:"Bozkurt Robotik"},
    offers: {"@type":"Offer",url,priceCurrency:"TRY",price:(bagProduct.priceKurus / 100).toFixed(2)},
  });
  document.head.append(markup);
}
const stage = $("[data-product-stage]");
if (stage && matchMedia("(pointer:fine)").matches) {
  stage.addEventListener("pointermove", event => {
    if (motionOff()) return;
    const box = stage.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5;
    const y = (event.clientY - box.top) / box.height - .5;
    stage.style.setProperty("--rx", y * -9 + "deg");
    stage.style.setProperty("--ry", x * 12 + "deg");
    stage.style.setProperty("--light-x", x * 25 + "%");
    stage.style.setProperty("--light-y", y * 22 + "%");
  });
  stage.addEventListener("pointerleave", () => {
    stage.style.removeProperty("--rx");
    stage.style.removeProperty("--ry");
    stage.style.removeProperty("--light-x");
    stage.style.removeProperty("--light-y");
  });
}

const lab = $("[data-control-lab]");
if (lab) {
  const select = lab.querySelector("select");
  const range = lab.querySelector("[data-reference]");
  const motor = lab.querySelector(".lab-motor i");
  const response = lab.querySelector("[data-response-path]");
  const caption = lab.querySelector("[data-reference-value]");
  const units = { position: [180, 45, "°"], speed: [300, 120, " rpm"], current: [3, 1, " A"] };
  let motion;
  function plot() {
    const [limit,, unit] = units[select.value];
    const value = Number(range.value);
    caption.textContent = value.toLocaleString(language) + unit;
    const y = (value, limit) => 120 - value / limit * 85;
    const points = [];
    let travel = 0;
    for (let i = 0; i <= 120; i++) {
      const time = i / 40;
      const actual = value * (1 - Math.exp(-2.65 * time) * (Math.cos(4 * time) + .6625 * Math.sin(4 * time)));
      travel += actual * .15;
      points.push([i * 640 / 120, y(actual, limit)]);
    }
    lab.querySelector("[data-reference-path]").setAttribute("d", "M0 " + y(value,limit) + " H640");
    response.setAttribute("d", "M" + points.map(point => point.join(" ")).join(" L"));
    motion?.cancel();
    motor.style.rotate = (select.value === "position" ? value : select.value === "speed" ? travel : 0) + "deg";
    if (!motionOff() && lab.closest("details").open)
      motion = motor.animate([{rotate: "0deg"}, {rotate: motor.style.rotate}], {duration: 850, easing: "cubic-bezier(.2,.75,.2,1)"});
  }
  select.addEventListener("change", () => {
    const [limit,initial] = units[select.value];
    range.min = -limit;
    range.max = limit;
    range.step = select.value === "current" ? 0.1 : 1;
    range.value = initial;
    plot();
  });
  range.addEventListener("input", plot);
  new MutationObserver(() => { if (motionOff()) motion?.cancel(); }).observe(document.body, {attributes:true, attributeFilter:["class"]});
  plot();
}

const motionControl = $(".motion-button");
if (motionControl) {
  const describeMotion = () => { motionControl.title = motionControl.getAttribute("aria-label"); };
  new MutationObserver(describeMotion).observe(motionControl, { attributes: true, attributeFilter: ["aria-label"] });
  describeMotion();
}
