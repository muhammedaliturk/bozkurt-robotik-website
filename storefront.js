function refreshBag() {
  const count = Math.min(
    99,
    Math.max(0, parseInt(localStorage.getItem("brx-cart-count"), 10) || 0),
  );
  document
    .querySelectorAll("[data-cart-count]")
    .forEach((node) => (node.textContent = count));
}
refreshBag();
window.addEventListener("pageshow", refreshBag);
window.addEventListener("storage", refreshBag);
