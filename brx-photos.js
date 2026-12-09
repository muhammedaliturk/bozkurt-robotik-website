const photo = document.querySelector("#product-photo");
const gallery = photo.closest("figure");
const links = Array.from(gallery.querySelectorAll(".photo-choices a"));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const en = document.documentElement.lang === "en";
const pause = document.createElement("button");
pause.type = "button";
pause.className = "gallery-control";
gallery.querySelector("figcaption").append(pause);
let index = 0,
  timer,
  stopped = false;
function show(i) {
  index = i;
  photo.src = links[i].href;
  photo.alt = "BRX-100 · " + links[i].textContent.trim();
  links.forEach((link, n) =>
    link.setAttribute("aria-current", String(n === i)),
  );
}
function schedule() {
  clearInterval(timer);
  const paused =
    stopped ||
    reduced.matches ||
    document.body.classList.contains("motion-paused");
  pause.hidden =
    reduced.matches || document.body.classList.contains("motion-paused");
  pause.textContent = stopped
    ? en
      ? "Play"
      : "Oynat"
    : en
      ? "Pause"
      : "Duraklat";
  if (!paused && !document.hidden && !gallery.matches(":focus-within,:hover"))
    timer = setInterval(() => show((index + 1) % links.length), 4000);
}
links.forEach((link, i) =>
  link.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    show(i);
    schedule();
  }),
);
pause.onclick = () => {
  stopped = !stopped;
  schedule();
};
for (const ev of ["mouseenter", "mouseleave", "focusin", "focusout"])
  gallery.addEventListener(ev, () => setTimeout(schedule, 0));
document.addEventListener("visibilitychange", schedule);
reduced.addEventListener("change", schedule);
new MutationObserver(schedule).observe(document.body, {
  attributes: true,
  attributeFilter: ["class"],
});
schedule();
