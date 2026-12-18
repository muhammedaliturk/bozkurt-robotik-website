
const photo = document.querySelector("#product-photo");
const gallery = photo.closest("figure");
const links = [...gallery.querySelectorAll(".photo-choices a")];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const english = document.documentElement.lang === "en";
const tr = (tr, en) => english ? en : tr;
const button = (label, className) => {
  const node = document.createElement("button");
  node.type = "button";
  node.textContent = label;
  node.className = className;
  return node;
};
const play = button("", "gallery-control");
gallery.querySelector("figcaption").append(play);
const progress = document.createElement("div");
progress.className = "gallery-timing";
progress.setAttribute("aria-hidden", "true");
const progressFill = document.createElement("span");
progress.append(progressFill);
gallery.querySelector("figcaption").before(progress);
const frameDuration = 4800;
const expand = button("↗", "tool-icon gallery-expand");
expand.setAttribute("aria-label", tr("Fotoğrafı büyüt", "Enlarge photograph"));
gallery.querySelector(".brx-art-media").append(expand);

const dialog = document.createElement("dialog");
dialog.className = "platform-dialog gallery-dialog";
dialog.setAttribute("aria-label", tr("BRX-100 ürün galerisi", "BRX-100 product gallery"));
const actions = document.createElement("div");
actions.className = "gallery-actions";
const previous = button(tr("Önceki", "Previous"), "button quiet");
const next = button(tr("Sonraki", "Next"), "button quiet");
const zoom = button(tr("Yakınlaştır", "Zoom in"), "button quiet");
const close = button(tr("Kapat", "Close"), "button quiet");
close.autofocus = true;
const enlarged = document.createElement("img");
actions.append(previous, next, zoom, close);
dialog.append(actions);
document.body.append(dialog);

const isReduced = () => reduced.matches || document.body.classList.contains("motion-paused");
let index = 0;
let requestId = 0;
let timer;
let playing = true;
let visible = false;
let transition;
let countdown;
const displaySources = links.map(link => link.href.replace("-clean.png", "-live.webp"));
const canAutoAdvance = () => playing && !isReduced() && visible && !document.hidden && !dialog.open;

async function show(at, animate = true, automatic = false) {
  const nextIndex = (at + links.length) % links.length;
  const request = ++requestId;
  const link = links[nextIndex];
  const incoming = new Image();
  incoming.src = displaySources[nextIndex];
  try { await incoming.decode(); } catch { return; }
  if (request !== requestId || (automatic && !canAutoAdvance())) return;

  const direction = at < index ? -1 : 1;
  const changed = index !== nextIndex;
  index = nextIndex;
  // Use a front-view reference link instead of projecting front axes onto the reverse photo.
  gallery.dataset.view = ["angle", "front", "back"][index];
  photo.src = incoming.src;
  photo.alt = "BRX-100 · " + link.textContent.trim();
  if (dialog.open) {
    enlarged.src = link.href;
    enlarged.alt = photo.alt;
  }
  links.forEach((item, i) => item.setAttribute("aria-current", String(i === index)));
  transition?.cancel();
  if (changed && animate && !isReduced()) {
    transition = photo.animate([
      { opacity: .35, transform: "translateX(" + direction * 12 + "px) scale(.975)" },
      { opacity: 1, transform: "translateX(0) scale(1)" },
    ], { duration: 580, easing: "cubic-bezier(.22,.8,.2,1)" });
  }
}

function schedule() {
  clearTimeout(timer);
  countdown?.cancel();
  const running = playing && !isReduced();
  play.textContent = running ? tr("Duraklat","Pause") : tr("Oynat","Play");
  play.disabled = isReduced();
  if (isReduced()) transition?.cancel();
  if (!canAutoAdvance()) return;
  countdown = progressFill.animate(
    [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
    { duration: frameDuration, fill: "forwards" },
  );
  timer = setTimeout(async () => {
    const pending = show(index + 1, true, true);
    const request = requestId;
    await pending;
    if (request === requestId) schedule();
  }, frameDuration);
}
for (const link of links) {
  const thumb = new Image(42, 29);
  thumb.alt = "";
  thumb.src = link.href.replace("-clean.png", "-live-thumb.webp");
  thumb.loading = "lazy";
  thumb.fetchPriority = "low";
  link.prepend(thumb);
}
links.forEach((link, i) => link.addEventListener("click", event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  show(i);
  schedule();
}));
const observer = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  schedule();
});
observer.observe(gallery);
play.onclick = () => { playing = !playing; schedule(); };
expand.onclick = () => {
  enlarged.src = links[index].href;
  enlarged.alt = photo.alt;
  dialog.prepend(enlarged);
  dialog.showModal();
  ++requestId;
  schedule();
};
previous.onclick = () => show(index - 1, false);
next.onclick = () => show(index + 1, false);
zoom.onclick = () => {
  const active = enlarged.classList.toggle("zoomed");
  zoom.setAttribute("aria-pressed", String(active));
  zoom.textContent = active ? tr("Uzaklaştır", "Zoom out") : tr("Yakınlaştır", "Zoom in");
};
enlarged.onclick = () => zoom.click();
close.onclick = () => dialog.close();
dialog.addEventListener("close", schedule);
dialog.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") show(index - 1, false);
  if (event.key === "ArrowRight") show(index + 1, false);
});
let downX = null;
gallery.addEventListener("touchstart", event => { downX = event.touches[0].clientX; }, {passive:true});
gallery.addEventListener("touchcancel", () => {downX = null;});
gallery.addEventListener("touchend", event => {
  if (downX === null) return;
  const travel = event.changedTouches[0].clientX - downX;
  if (Math.abs(travel) > 45) { show(index + (travel < 0 ? 1 : -1)); schedule(); }
  downX = null;
}, {passive:true});
document.addEventListener("visibilitychange", schedule);
reduced.addEventListener("change", schedule);
new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:["class"]});
schedule();
