const photo = document.querySelector("#product-photo");
const gallery = photo.closest("figure");
const links = Array.from(gallery.querySelectorAll(".photo-choices a"));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const en = document.documentElement.lang === "en";
const control = document.createElement("button");
control.type = "button";
control.className = "gallery-control";
gallery.querySelector("figcaption").append(control);

let index = 0;
let timer;
let globallyPaused = document.body.classList.contains("motion-paused");
let playing = !globallyPaused && !reduced.matches;
let transition;
const frames = links.map(link => {
  const image = new Image();
  image.src = link.href;
  return image;
});

async function show(next) {
  index = next;
  await frames[next].decode().catch(() => {});
  if (index !== next || !frames[next].naturalWidth) return;
  photo.src = links[next].href;
  photo.alt = "BRX-100 · " + links[next].textContent.trim();
  links.forEach((link, n) => link.setAttribute("aria-current", String(n === next)));
  transition?.cancel();
  if (!reduced.matches) {
    transition = photo.animate([
      { opacity: 0.2, transform: "translateX(10px)" },
      { opacity: 1, transform: "translateX(0)" }
    ], { duration: 520, easing: "ease-out" });
  }
}

function schedule() {
  clearInterval(timer);
  control.textContent = playing ? (en ? "Pause" : "Duraklat") : (en ? "Play" : "Oynat");
  if (playing && !document.hidden) {
    timer = setInterval(() => show((index + 1) % links.length), 4000);
  }
}
links.forEach((link, i) => link.addEventListener("click", event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  show(i);
  schedule();
}));
control.onclick = () => { playing = !playing; schedule(); };
document.addEventListener("visibilitychange", schedule);
new MutationObserver(() => {
  const paused = document.body.classList.contains("motion-paused");
  if (paused === globallyPaused) return;
  globallyPaused = paused;
  playing = !paused;
  schedule();
}).observe(document.body, { attributes: true, attributeFilter: ["class"] });
schedule();
