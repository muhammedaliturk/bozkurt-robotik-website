import { products, money as formatMoney, readCount, saveCount, orderEnquiry } from "./catalog-data.js?v=4.3";
const unitKurus = products.find(product => product.id === "brx-100").priceKurus;
const en = document.documentElement.lang === "en";
const text = (tr, eng) => (en ? eng : tr);
const get = (id) => document.getElementById(id);
const form = get("delivery");
let email = null;
let reviewed = false;
const errors = {
  invalid: text("Bilgileri kontrol edin.", "Check your details."),
  exists: text(
    "Bu e-posta ile kayıt yapılamadı. Giriş yapmayı deneyin.",
    "Unable to register this email. Try signing in.",
  ),
  credentials: text(
    "E-posta veya şifre hatalı.",
    "Incorrect email or password.",
  ),
  rate: text(
    "Çok sayıda deneme yapıldı. Biraz sonra tekrar deneyin.",
    "Too many attempts. Please try again later.",
  ),
  unavailable: text(
    "Üyelik hizmetine ulaşılamadı. Tekrar deneyin.",
    "Account service unavailable. Please try again.",
  ),
};
async function account(body) {
  const response = await fetch(
    "/api/account",
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  const result = await response.json();
  if (!response.ok) throw new Error(errors[result.error] || errors.unavailable);
  email = result.email;
  addresses = result.addresses || [];
  orders = result.orders || [];
  initialized = true;
  drawAccount();
  get("member").hidden = !email;
  get("guest").hidden = Boolean(email);
  get("identity").textContent = email || "";
  if (email && !form.elements.email.value) form.elements.email.value = email;
}
function showError(error) {
  get("message").textContent = Object.values(errors).includes(error.message)
    ? error.message
    : errors.unavailable;
}
let addresses = [];
let orders = [];
let initialized = false;
const addressForm = get("address-form");
function element(tag, label, className) {
  const node = document.createElement(tag);
  node.textContent = label;
  if (className) node.className = className;
  return node;
}
function action(label, handler) {
  const button = element("button", label, "subtle");
  button.type = "button";
  button.onclick = handler;
  return button;
}
function editAddress(address = {}) {
  addressForm.reset();
  addressForm.dataset.id = address.id || "";
  for (const input of addressForm.querySelectorAll("input"))
    input.value = address[input.name] || "";
  addressForm.hidden = false;
  addressForm.elements.label.focus();
}
function drawAccount() {
  const list = get("address-list");
  list.replaceChildren();
  const saved = get("saved");
  saved.replaceChildren(new Option(text("Adres seçin", "Choose address"), ""));
  for (const a of addresses) {
    const card = element("article", "", "record");
    card.append(
      element("h2", a.label),
      element(
        "p",
        [a.name, a.phone, a.address, a.district + " / " + a.city].join("\n"),
      ),
    );
    card.append(
      action(text("Düzenle", "Edit"), () => editAddress(a)),
      action(text("Sil", "Delete"), async () => {
        if (!confirm(text("Bu adres silinsin mi?", "Delete this address?")))
          return;
        try {
          await account({ action: "deleteAddress", id: a.id });
          addressForm.hidden = true;
        } catch (err) {
          showError(err);
        }
      }),
    );
    if (a.isDefault) {
      card.append(element("p", text("Varsayılan adres", "Default address")));
    }
    else card.append(action(text("Varsayılan yap", "Set as default"), async () => {
      try {
        await account({ action: "defaultAddress", id: a.id });
        get("message").textContent = text("Varsayılan adres güncellendi.", "Default address updated.");
      } catch (err) { showError(err); }
    }));
    list.append(card);
    saved.add(new Option(a.label + " · " + a.city, String(a.id)));
  }
  if (!addresses.length)
    list.append(
      element(
        "p",
        text("Henüz kayıtlı adresiniz yok.", "No saved addresses yet."),
        "empty",
      ),
    );
  get("saved-wrap").hidden = !addresses.length;
  const defaultAddress = addresses.find(address => address.isDefault);
  if (defaultAddress && !form.elements.address.value && !form.elements.name.value) {
    saved.value = String(defaultAddress.id);
    for (const key of ["name","address","city","district","phone"]) form.elements[key].value = defaultAddress[key];
  }
  const history = get("order-list");
  history.replaceChildren();
  for (const o of orders) {
    const row = element("details", "", "record");
    const labels = {
      paid: text("Ödendi", "Paid"),
      shipped: text("Kargoda", "Shipped"),
      delivered: text("Teslim edildi", "Delivered"),
      cancelled: text("İptal edildi", "Cancelled"),
    };
    row.append(
      element("summary", "#" + o.id + " · " + (labels[o.status] || o.status)),
      element(
        "p",
        new Date(o.created_at).toLocaleDateString(en ? "en-GB" : "tr-TR") +
          " · BRX-100 × " +
          o.quantity +
          " · " +
          money(o.total_kurus / 100),
      ),
    );
    history.append(row);
  }
  if (!orders.length)
    history.append(
      element(
        "div",
        text(
          "Henüz siparişiniz yok. Tamamlanan alışverişleriniz burada görünecek.",
          "No orders yet. Your completed purchases will appear here.",
        ),
        "empty",
      ),
    );
}
const money = value => formatMoney(Math.round(value * 100));
get("saved").onchange = (event) => {
  const a = addresses.find((row) => String(row.id) === event.target.value);
  if (a)
    for (const k of ["name", "address", "city", "district", "phone"])
      form.elements[k].value = a[k];
  reviewed = false;
};
get("new-address").onclick = () => editAddress();
get("cancel").onclick = () => (addressForm.hidden = true);
addressForm.onsubmit = async (event) => {
  event.preventDefault();
  const button = addressForm.querySelector("button");
  button.disabled = true;
  try {
    await account({
      action: "saveAddress",
      id: addressForm.dataset.id,
      ...Object.fromEntries(new FormData(addressForm)),
    });
    addressForm.hidden = true;
    get("message").textContent = text("Adres kaydedildi.", "Address saved.");
  } catch (err) {
    showError(err);
  } finally {
    button.disabled = false;
  }
};

const qty = get("qty");
let count = readCount();
if (new URLSearchParams(location.search).get("add") === "brx-100") {
  count = Math.min(99, count + 1);
  history.replaceState(null, "", location.pathname + "#cart");
}
function updateCart() {
  saveCount(count);
  get("request-order").href = orderEnquiry(count);
  qty.value = count || 1;
  document.querySelectorAll('[data-cart-count]').forEach(node => node.textContent = count);
  get('fewer').disabled=count<=1;
  get('more').disabled=count>=99;
  get("cart-content").hidden = !count;
  get("empty-cart").hidden = Boolean(count);
  get("units").textContent = count;
  get("total").textContent = formatMoney(unitKurus * count);
}
qty.addEventListener("change", () => {
  if (!qty.value || !qty.checkValidity()) {
    qty.reportValidity();
    qty.value = count;
    return;
  }
  count = qty.valueAsNumber;
  reviewed = false;
  updateCart();
});
get("remove").onclick = () => {
  count = 0;
  reviewed = false;
  updateCart();
  render();
};
for(const [id,delta] of [['fewer',-1],['more',1]]){
  get(id).onclick=()=>{count=Math.max(1,Math.min(99,count+delta));reviewed=false;updateCart();};
}
updateCart();
function render() {
  let page = location.hash.slice(1) || "cart";
  if (
    !Array.from(document.querySelectorAll("[data-page]")).some(
      (el) => el.dataset.page === page,
    )
  )
    page = "cart";
  if (["delivery", "payment"].includes(page)) {
    location.replace("#cart");

    return;
  }
  document
    .querySelectorAll("[data-page]")
    .forEach((el) => (el.hidden = el.dataset.page !== page));
  const checkout = ["cart", "delivery", "payment"].includes(page);
  if (
    initialized &&
    !email &&
    ["orders", "addresses", "account", "security"].includes(page)
  ) {
    location.replace("#login");
    return;
  }
  document.body.dataset.screen = page;
  document.querySelector(".auth-intro").hidden = !["login", "register"].includes(page);
  const rail = document.querySelector(".account-rail");
  if (rail) {
    rail.hidden = !email || !["account", "orders", "addresses", "security"].includes(page);
    rail.querySelectorAll("a").forEach(link => {
      if (link.hash === "#" + page) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }
  document.querySelector(".steps").hidden = true;
  document
    .querySelectorAll(".steps li")
    .forEach((li, i) => {
      const current = i === ["cart", "delivery", "payment"].indexOf(page);
      li.classList.toggle("current", current);
      if (current) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });
  document.querySelector(".summary").hidden = !checkout || !count;

  get("shop-title").textContent = document.querySelector('[data-page="' + page + '"] .screen-title').textContent;
  document.title = get("shop-title").textContent +
    " | Bozkurt Robotik";
  get("message").textContent = "";
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", render);
form.addEventListener("input", () => {
  reviewed = false;
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  get("recipient").textContent = [
    d.name,
    d.address,
    d.district + " / " + d.city,
    d.phone,
    d.email,
  ].join("\n");
  reviewed = true;
  location.hash = "payment";
});
for (const auth of document.querySelectorAll("[data-auth]")) {
  auth.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = auth.querySelector("button[type=submit], button.button");
    button.disabled = true;
    get("message").textContent = text("İşlem sürüyor…", "Please wait…");
    try {
      await account({
        action: auth.dataset.auth,
        ...Object.fromEntries(new FormData(auth)),
      });
      auth.reset();
      location.hash = "account";
    } catch (error) {
      showError(error);
    } finally {
      button.disabled = false;
    }
  });
}
get("logout").addEventListener("click", async () => {
  try {
    await account({ action: "logout" });
    form.reset();
    addressForm.reset();
    addressForm.hidden = true;
    get("recipient").textContent = "";
    reviewed = false;
    location.hash = "login";
  } catch (error) {
    showError(error);
  }
});
get("security-form").addEventListener("submit", async event => {
  event.preventDefault();
  const securityForm = event.currentTarget;
  const button = securityForm.querySelector("[type=submit]");
  button.disabled = true;
  try {
    await account({ action: "changePassword", ...Object.fromEntries(new FormData(securityForm)) });
    securityForm.reset();
    get("message").textContent = text("Şifre güncellendi.", "Password updated.");
  } catch (error) {
    showError(error);
  } finally {
    button.disabled = false;
  }
});
for (const input of document.querySelectorAll("input[type=password]")) {
  const wrapper = element("span", "", "password-control");
  input.before(wrapper);
  wrapper.append(input);
  const toggle = action(text("Göster", "Show"), () => {
    const visible = input.type === "password";
    input.type = visible ? "text" : "password";
    toggle.setAttribute("aria-pressed", String(visible));
    toggle.textContent = visible ? text("Gizle", "Hide") : text("Göster", "Show");
  });

  toggle.setAttribute("aria-pressed", "false");
  wrapper.append(toggle);
}
window.addEventListener("storage", event => {
  if (event.key !== "brx-cart-count") return;
  count = readCount();
  reviewed = false;
  updateCart();
  render();
});
render();
account().then(render).catch(showError);
