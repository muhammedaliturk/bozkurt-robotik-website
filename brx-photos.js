const photo = document.querySelector("#product-photo");
const views = document.querySelectorAll(".photo-choices a");
for (const view of views) {
  view.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    photo.src = view.href;
    photo.alt = "BRX-100 · " + view.textContent;
    for (const link of views) link.setAttribute("aria-current", String(link === view));
  });
}
if (!matchMedia("(prefers-reduced-motion: reduce)").matches && !document.body.classList.contains("motion-paused") && !sessionStorage.getItem("brx-photo-seen")) {
  photo.animate([{opacity:0.5,transform:"translateY(6px)"},{opacity:1,transform:"none"}],{duration:500});
  sessionStorage.setItem("brx-photo-seen","1");
}
