import { distributors } from "./distributors-data.js?v=20270101";

const language = document.documentElement.lang === "en" ? "en" : "tr";
const t = (tr, en) => (language === "en" ? en : tr);
const listRoot = document.querySelector("[data-distributor-list]");
const contactRoot = document.querySelector("[data-distributor-contact]");

function channelLabel(channel) {
  if (!channel) return "";
  if (typeof channel === "string") return channel;
  return channel[language] || channel.tr || channel.en || "";
}

function card(item) {
  const article = document.createElement("article");
  article.className = "distributor-card";
  if (item.logo) {
    const img = document.createElement("img");
    img.src = item.logo;
    img.alt = "";
    img.width = 120;
    img.height = 48;
    article.append(img);
  }
  const name = document.createElement("h3");
  name.textContent = item.name || "";
  article.append(name);
  const meta = document.createElement("p");
  meta.className = "distributor-meta";
  meta.textContent = [item.city, channelLabel(item.channel)].filter(Boolean).join(" · ");
  article.append(meta);
  const actions = document.createElement("div");
  actions.className = "distributor-actions";
  if (item.website) {
    const site = document.createElement("a");
    site.className = "button quiet";
    site.href = item.website;
    site.rel = "noopener noreferrer";
    site.target = "_blank";
    site.textContent = t("Web sitesi", "Website");
    actions.append(site);
  }
  if (item.productUrl) {
    const product = document.createElement("a");
    product.className = "button primary";
    product.href = item.productUrl;
    product.rel = "noopener noreferrer";
    product.target = "_blank";
    product.textContent = t("Ürün sayfası", "Product page");
    actions.append(product);
  }
  if (actions.childNodes.length) article.append(actions);
  return article;
}

const ready = distributors.filter(item => item && item.name);
if (listRoot && ready.length) {
  listRoot.hidden = false;
  const heading = document.createElement("h2");
  heading.textContent = t("Yetkili satış noktaları", "Authorized sales points");
  listRoot.append(heading);
  const grid = document.createElement("div");
  grid.className = "distributor-grid";
  for (const item of ready) grid.append(card(item));
  listRoot.append(grid);
  if (contactRoot) contactRoot.classList.add("is-secondary");
} else if (listRoot) {
  listRoot.remove();
}
