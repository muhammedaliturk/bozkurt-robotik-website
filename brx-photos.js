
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
  enlarged.src=photo.currentSrc||photo.src;
  const target=links[index].href, hi=new Image();
  hi.src=target;
  hi.decode().then(()=>{if(dialog.open && target===links[index].href) enlarged.src=target}).catch(()=>{});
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


// CSS screen Y points down. Positive board rotations use the right-hand rule.
const model = document.querySelector("#axis-model");
const board = model.closest("figure");
const caption = board.querySelector("figcaption");
const hint = caption.textContent;
const rotations = {
  X: ["rotateX(-48deg)", tr("+Roll · Pin sırası size yaklaşır.", "+Roll · The header moves toward you.")],
  Y: ["rotateY(48deg)", tr("+Pitch · Sol kenar size yaklaşır.", "+Pitch · The left edge moves toward you.")],
  Z: ["rotateZ(-38deg)", tr("+Yaw · Saat yönünün tersine.", "+Yaw · Counterclockwise.")]
};

// Front-photo pixels are the local units. Heights approximate component packages.
const solid = document.createElement("div");
solid.className = "br-solid";
model.append(solid);
const surface = model.querySelector("img");
solid.append(surface);
function box(x,y,w,h,z,depth,color,texture=false) {
  const shell = document.createElement("div");
  shell.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:translateZ(${z}px);transform-style:preserve-3d`;
  function face(width,height,transform,paint) {
    const part = document.createElement("i");
    part.style.cssText = `position:absolute;left:0;top:0;transform-origin:0 0;width:${width}px;height:${height}px;transform:${transform};background:${paint}`;
    shell.append(part);
  }
  face(w,depth,"rotateX(-90deg)",color);
  face(w,depth,`translateY(${h}px) rotateX(-90deg)`,color);
  face(depth,h,"rotateY(90deg)",color);
  face(depth,h,`translateX(${w}px) rotateY(90deg)`,color);
  if(texture) face(w,h,"none",color + " url("+surface.src+") -"+x+"px -"+y+"px / 1440px 960px no-repeat");
  else if(z>0) face(w,h,"none",color);
  solid.append(shell);
}
const metal = "linear-gradient(105deg,#766649,#ecdbb2 40%,#867450 70%,#c8b58e)";
box(219,171,1000,617,-1,78,"linear-gradient(#383327,#a29162 25%,#665632 88%,#272822)");
box(305-64,202,882,127,-77,126,"#191b20");
for(const x of [306,445,581,718,857,993,1126]){
  box(x-16,248,32,32,42,42,metal);
  box(x-16,248,32,32,-199,280,metal);
}
for(const [x,y,w,h,d] of [[477,457,160,134,47],[295,518,42,44,23],[991,548,159,86,55],[712,430,49,121,28],[791,430,49,121,28],[1004,400,126,49,43],[1007,720,126,50,43],...[244,325,407,488,569,648].map(x=>[x,645,49,122,38])]){
  box(x,y,w,h,d,d,"#333237",true);
}
const stage = model.parentElement;
new ResizeObserver(()=>{solid.style.scale = Array(3).fill(stage.clientWidth/1440).join(" ")}).observe(stage);
const auto = button("", "turn-auto");
caption.after(auto);
const controls = [...document.querySelectorAll("button[data-turn]")];
let turn, nextAxis=0, running=!isReduced(), inView=false;
function clearPose(){
  turn?.cancel();
  turn=null;
  solid.style.transform="";
  delete board.dataset.turn;
  controls.forEach(c=>c.closest(".axis-row").classList.remove("active"));
  caption.textContent=hint;
}
function demonstrate(axis){
  clearPose();
  const [rotation,label]=rotations[axis];
  board.dataset.turn=axis;
  controls.find(c=>c.dataset.turn===axis).closest(".axis-row").classList.add("active");
  caption.textContent=label;
  nextAxis=("XYZ".indexOf(axis)+1)%3;
  const scale=axis === "X" ? .79 : axis === "Y" ? .78 : .57;
  const pose="scale3d("+[scale,scale,scale]+") "+rotation;
  if(isReduced()){solid.style.transform=pose;return}
  const atRest=pose.replace(/-?\d+deg/,"0deg");
  turn=solid.animate([atRest,pose,pose,atRest,atRest].map((transform,i)=>({
    transform:i===0||i>=3?transform.replace(/scale3d\([^)]+\)/,"scale3d(1,1,1)"):transform,
    offset:[0,.39,.56,.92,1][i],easing:"cubic-bezier(.4,0,.2,1)"
  })),{duration:4300});
  turn.onfinish=e=>{if(e.target===turn){clearPose();syncTurns()}};
}
let pausedByUser=false;
function syncTurns(){
  if(pausedByUser)return;
  auto.hidden=isReduced();
  auto.textContent=running?tr("Ⅱ  Duraklat","Ⅱ  Pause"):tr("▶  Otomatik oynat","▶  Auto play");
  if(!inView||document.hidden){turn?.pause();return}
  if(turn?.playState==="paused")turn.play();
  if(!turn&&running&&!isReduced())demonstrate("XYZ"[nextAxis]);
}
auto.onclick=()=>{
  running=!running;
  pausedByUser=!running;
  if(!running){turn?.pause();auto.textContent=tr("▶  Devam et","▶  Resume");return}
  syncTurns();
};
for(const c of controls)c.onclick=()=>{
  pausedByUser=false;
  running=false;
  if(board.dataset.turn===c.dataset.turn && turn?.playState!=="paused")clearPose();
  else demonstrate(c.dataset.turn);
  syncTurns();
};
for(const label of board.querySelectorAll("svg text:not(.vin-tag)"))
  label.onclick=()=>controls.find(c=>c.dataset.turn===label.textContent[1])?.click();
new IntersectionObserver(([e])=>{inView=e.intersectionRatio>=.35;syncTurns()},{threshold:[0,.35]}).observe(board);
document.addEventListener("visibilitychange",syncTurns);
function preference(){pausedByUser=false;clearPose();running=!isReduced();syncTurns()}
reduced.addEventListener("change",preference);
new MutationObserver(preference).observe(document.body,{attributes:true,attributeFilter:["class"]});
syncTurns();

// J1-1 is the square pad on the right in component view.
const j1=document.querySelector("[data-pinout-explorer]");
if(j1){
 const pins=[...j1.querySelectorAll("[data-pin]")];
 const card=j1.querySelector(".pcb-header-card");
 const map=document.createElement("div");
 map.className="pad-map";
 map.innerHTML='<img width="1440" height="960" alt="BRX-100 J1" src="/assets/brx-100-front-live.webp">';
 const info=document.createElement("div");
 info.className="pad-info";
 card.append(map,info);
 const markers=pins.map((pin,i)=>{
   const name=pin.querySelector(".pcb-pin-sig").textContent;
   const dot=button(String(i+1),"pad-marker");
   dot.dataset.num=i+1;dot.style.left=[78.2,69,59.5,49.86,40.35,30.9,21.25][i]+"%";
   dot.style.setProperty("--tone",pin.style.getPropertyValue("--pin-color"));
   dot.setAttribute("aria-label","J1-"+(i+1)+" "+name);
   dot.onfocus=dot.onmouseenter=dot.onclick=()=>pin.click();
   map.append(dot);
   return dot;
 });
 function highlight(){
   const n=pins.findIndex(p=>p.classList.contains("is-active"));
   if(n<0)return;
   markers.forEach((m,i)=>m.setAttribute("aria-pressed",String(i===n)));
   info.textContent=markers[n].getAttribute("aria-label");
   info.style.borderColor=pins[n].style.getPropertyValue("--pin-color");
 }
 new MutationObserver(highlight).observe(card.querySelector(".pcb-pin-list"),{subtree:true,attributes:true,attributeFilter:["class"]});
 highlight();
 // Brief guided scan, interrupted immediately by any manual selection.
 let scan, visited=false;
 function stopScan(){ clearInterval(scan);visited=true; }
 for(const event of ["pointerover","focusin","pointerdown"])
   j1.addEventListener(event,e=>{if(e.target.closest(".pad-marker,[data-pin-row]"))stopScan()});
 new IntersectionObserver(([entry])=>{
   clearInterval(scan);
   if(entry.intersectionRatio<.5||visited||isReduced())return;
   let i=0;
   scan=setInterval(()=>{
     if(document.hidden||isReduced()){stopScan();return}
     pins[++i%7].click();
     if(i===7)stopScan();
   },1450);
 },{threshold:.5}).observe(card);
}

