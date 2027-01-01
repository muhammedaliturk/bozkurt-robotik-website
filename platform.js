import { products, families, language, tr, local } from "./catalog-data.js?v=20270102c";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const motionOff = () => reduced.matches || document.body.classList.contains("motion-paused");
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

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

const detailCatalog = {
  "brv-100": {
    image: "/assets/brv-100.webp",
    width: 1200,
    height: 720,
    copy: {
      tr: "12 V ve 24 V sistemler için 5 V çıkış · 3 A",
      en: "5 V output for 12 V and 24 V systems · 3 A",
    },
    specs: [
      [tr("Giriş", "Input"), "12 V / 24 V"],
      [tr("Çıkış", "Output"), "5 V"],
      [tr("Akım", "Current"), "3 A"],
    ],
  },
  "brx-500": {
    image: "/assets/brx-500-revb.webp",
    width: 433,
    height: 600,
    copy: {
      tr: "Hareket kestirimi ve ileri seviye robotik projeleri için geliştirilen sensör platformu (ICM-42688 + MMC5983MA).",
      en: "Sensor platform for motion estimation and advanced robotics projects (ICM-42688 + MMC5983MA).",
    },
    specs: [
      [tr("İvmeölçer + jiroskop", "Accelerometer + gyroscope"), "ICM-42688"],
      [tr("Manyetometre", "Magnetometer"), "MMC5983MA"],
    ],
  },
};

let usedKeyboard = false;
document.addEventListener("keydown", event => {
  if (event.key === "Tab" || event.key === "Enter" || event.key === " ") usedKeyboard = true;
}, true);
document.addEventListener("pointerdown", () => { usedKeyboard = false; }, true);

const detailDialog = makeDialog("product-info-title", "", `
  <div class="product-info-media"><img alt="" width="1200" height="720"></div>
  <p><span class="status-badge status-prototype" data-detail-badge></span></p>
  <p class="product-info-copy" data-detail-copy></p>
  <dl class="product-info-specs" data-detail-specs></dl>
  <a class="button primary" data-detail-inquiry href="mailto:info@bozkurtrobotik.com"></a>`, "product-info-dialog");
let detailTrigger = null;

function openProductDetail(id, trigger) {
  const product = products.find(item => item.id === id);
  const detail = detailCatalog[id];
  if (!product || !detail) return;
  detailTrigger = trigger;
  detailDialog.querySelector("#product-info-title").textContent = product.name[language];
  const image = detailDialog.querySelector(".product-info-media img");
  image.src = detail.image;
  image.alt = product.name[language];
  image.width = detail.width;
  image.height = detail.height;
  detailDialog.querySelector("[data-detail-badge]").textContent = tr("Prototip / doğrulama", "Prototype / validation");
  detailDialog.querySelector("[data-detail-copy]").textContent = detail.copy[language];
  detailDialog.querySelector("[data-detail-specs]").innerHTML = detail.specs.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("");
  const inquiry = detailDialog.querySelector("[data-detail-inquiry]");
  const code = id === "brv-100" ? "BRV-100" : "BRX-500";
  inquiry.href = "mailto:info@bozkurtrobotik.com?subject=" + encodeURIComponent(code + " " + tr("Bilgi", "Inquiry"));
  inquiry.textContent = tr(code + " için bilgi iste", "Ask about " + code);
  if (search.open) search.close();
  detailDialog.showModal();
}

detailDialog.addEventListener("close", () => {
  if (!usedKeyboard) detailTrigger?.blur();
});

document.addEventListener("click", event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const trigger = event.target.closest("[data-product-detail], [data-brv-detail]");
  if (!trigger) return;
  const id = trigger.getAttribute("data-product-detail") || "brv-100";
  if (!detailCatalog[id]) return;
  event.preventDefault();
  openProductDetail(id, trigger);
});

function releaseRestoredCardState() {
  document.documentElement.classList.add("card-hover-lock");
  const active = document.activeElement;
  if (!usedKeyboard && active instanceof HTMLElement && active.closest(".product-card, .catalog-product-card, .quick-results")) active.blur();
}
window.addEventListener("pageshow", event => {
  if (event.persisted) releaseRestoredCardState();
});
window.addEventListener("pointermove", () => {
  document.documentElement.classList.remove("card-hover-lock");
}, { passive: true });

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
function productHref(product) {
  if (product.id === "brx-100" || product.id === "dc-controller") return local(product.path);
  if (product.id === "brv-100") return local(product.path);
  return local(product.path);
}
function quickResults() {
  const results = products.filter(product => matches(product, searchInput.value));
  const list = search.querySelector("[data-quick-results]");
  list.replaceChildren();
  for (const product of results) {
    const result = document.createElement("a");
    result.href = productHref(product);
    result.className = "direction-link product-hover-card";
    if (detailCatalog[product.id]) {
      result.dataset.productDetail = product.id;
      result.setAttribute("aria-haspopup", "dialog");
    }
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
  const target = event.target.closest("[data-search-trigger]");
  if (!target) return;
  event.preventDefault();
  search.showModal();
});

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

void families;
