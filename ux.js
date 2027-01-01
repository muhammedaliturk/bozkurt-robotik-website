import {products,tr as t,local} from '/catalog-data.js?v=20270102c';
import {matches} from '/platform.js?v=20270101c';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const link=(url,label)=>'<a href="'+local(url)+'">'+label+'</a>';
const help=link('support',t('Destek','Support'));
const terms=link('support#terms',t('Teslimat, garanti ve iade','Delivery, warranty and returns'));
const libs=link('resources#arduino','Arduino')+link('resources#stm32','STM32');
$('.precision-actions')?.insertAdjacentHTML('afterend','<div class="u-links hero-links">'+link('resources#start',t('İlk ölçüm →','First reading →'))+libs+'</div>');
const catalog=$('[data-catalog-modern]');
if(catalog){
 const tabs=$('.catalog-tabs'), buttons=all('[data-filter]'),cards=all('[data-model]');
 tabs.insertAdjacentHTML('beforebegin','<div class="u-tools"><input type="search" id="query"><select id="family"><option value="">'+t('Tüm aileler','All families')+'</option><option value="imu">IMU</option><option value="dc">BRM-100 · DC Motor</option><option value="power">'+t('BRV-100 · Voltaj','BRV-100 · Voltage')+'</option></select><button type="button" class="button quiet" id="reset">'+t('Temizle','Clear')+'</button></div>');
 tabs.insertAdjacentHTML('afterend','<div class="u-results" role="status"></div>');
 const q=$('#query'), f=$('#family'),r=$('.u-results'), url=new URL(location.href);
 q.placeholder=t('Ürün, entegre veya platform ara','Find product, chip or platform');
 q.setAttribute('aria-label',q.placeholder);f.setAttribute('aria-label',t('Ürün ailesi','Family'));
 q.value=url.searchParams.get('q')||'';f.value=url.searchParams.get('family')||'';
 let state=url.searchParams.get('status')||'all';
 if(!buttons.some(b=>b.dataset.filter===state))state='all';
 function show(){
 const found=cards.filter(c=>{const p=products.find(x=>x.id===c.dataset.model);return (!f.value||p.family===f.value)&&matches(p,q.value)});
 for(const b of buttons){const key=b.dataset.filter;b.ariaPressed=String(key===state);b.textContent=b.textContent.split('(')[0].trim()+' ('+found.filter(c=>key==='all'||c.dataset.status===key).length+')'}
 let count=0;for(const c of cards){c.hidden=!found.includes(c)||(state!=='all'&&c.dataset.status!==state);if(!c.hidden)count++}
 const dcOnly=count===1&&cards.some(c=>!c.hidden&&c.dataset.model==='dc-controller');
 r.textContent=count?count+t(' ürün',count===1?' product':' products')+(dcOnly?t(' · BRM-100 · DC motor kontrolcüleri',' · BRM-100 · DC motor controllers'):''):t('Sonuç yok. Filtreleri temizleyin veya ürün kodunu deneyin.','No results. Clear filters or try a product code.');
 if(count===1&&cards.some(c=>!c.hidden&&c.dataset.model==='brv-100')) r.textContent+=' · '+t('BRV-100 · Voltaj Regülatörü','BRV-100 · Voltage Regulator');
 if(count&&/arduino|stm32|esp32|teensy/i.test(q.value))r.insertAdjacentHTML('beforeend','<span class="u-links">'+libs+'</span>');
 for(const [k,v] of Object.entries({family:f.value,q:q.value,status:state==='all'?'':state})) v?url.searchParams.set(k,v):url.searchParams.delete(k);
 history.replaceState(null,'',url);syncNavigation();const lang=$('[data-language]');if(lang)lang.search=url.search;
 }
 buttons.forEach(b=>b.onclick=()=>{state=b.dataset.filter;show()});q.oninput=f.onchange=show;$('#reset').onclick=()=>{f.value=q.value='';state='all';show();q.focus()};show();
}
const buy=$('.brx-actions .purchase');
if(buy){
 buy.insertAdjacentHTML('beforeend','<div class="u-caption">'+t('Yetkili satış noktaları ve toptan satış','Authorized sales points and wholesale')+' · '+terms+'</div>');
 const mq=matchMedia('(max-width: 760px)'),move=()=>mq.matches?$('.brx-hero-intro').append(buy):$('.brx-actions').prepend(buy);
 move();mq.addEventListener('change',move);
 $('.detail-rail')?.insertAdjacentHTML('afterbegin','<a href="#pinout">J1 · '+t('Pinler','Pins')+'</a><a href="#axes">'+t('Eksenler','Axes')+'</a>'+libs);
}
if($('.docs-shell')){
 $('.docs-shell').insertAdjacentHTML('beforebegin','<div class="wrap starter" id="start"><h2>'+t('BRX-100 ile ilk ölçüm','First reading with BRX-100')+'</h2><div class="u-links">'+link('brx-100#pinout','01 · J1')+link('resources#arduino','02 · Arduino')+link('resources#stm32','02 · STM32Cube')+link('brx-100#videos',t('03 · İlk okuma','03 · First reading'))+help+'</div><p>'+t('I²C bağlantısı için J1 üzerindeki VIN ve GND’yi beslemeye, SCL ve SDA’yı kartınızın aynı adlı hatlarına bağlayın. VIN 3,3–5 V, sinyaller 3,3 V. CS yüksek olmalı. Arduino için Orientation, STM32Cube için StableOrientation örneğiyle başlayın. Çıktı yoksa adres seçimini ve ortak toprağı kontrol edin.','For I²C connect VIN and GND to power, SCL and SDA to matching bus lines. VIN 3.3–5 V, logic 3.3 V. Keep CS high. Start with Orientation for Arduino or StableOrientation for STM32Cube. If readings are missing check address selection and common ground.')+'</p></div>');
}
if(location.hash)requestAnimationFrame(()=>document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({behavior:'instant'}));

for (const tilt of document.querySelectorAll('.brv-tilt')) {
  const area = tilt.closest('.brv-card') || tilt;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const reset = () => {
    tilt.style.removeProperty('--pitch');
    tilt.style.removeProperty('--yaw');
  };
  function orient(event) {
    if (reduced.matches || document.body.classList.contains('motion-paused')) return;
    const box = area.getBoundingClientRect();
    const clamp = n => Math.min(1, Math.max(-1, n));
    tilt.style.setProperty('--pitch', -10 * clamp(2*(event.clientY-box.top)/box.height-1)+'deg');
    tilt.style.setProperty('--yaw', 15 * clamp(2*(event.clientX-box.left)/box.width-1)+'deg');
  }
  area.addEventListener('pointermove', orient, {passive:true});
  area.addEventListener('pointerdown', orient, {passive:true});
  for (const name of ['pointerleave','pointercancel','pointerup']) area.addEventListener(name,reset);
  reduced.addEventListener('change',reset);
}

function syncNavigation() {
  const current = new URL(location.href);
  const page = current.pathname.replace(/\.html$/, '');
  const family = current.searchParams.get('family');
  for (const a of all('.premium-links a, .mobile-menu nav a')) {
    const dest = new URL(a.href);
    const same = dest.pathname === page && dest.hash === current.hash &&
      dest.searchParams.get('family') === family;
    if (same) a.setAttribute('aria-current', current.hash ? 'location' : 'page');
    else a.removeAttribute('aria-current');
  }
}
syncNavigation();
window.addEventListener('hashchange', syncNavigation);
const narrowNav = matchMedia('(max-width:1023px)');
narrowNav.addEventListener('change', () => {
  for (const menu of all('.premium-header details')) menu.open = false;
});

function decorateAction(a) {
  if (a.matches('.brx-back')) {
    a.classList.add('direction-link','is-back');
    const label = a.textContent.replace(/^[←→]\s*/, '').replace(/\s*[←→]\s*$/, '');
    a.innerHTML = '<svg class="direction-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7"/></svg><span class="action-name">' + label + '</span>';
    return;
  }
  const href = a.getAttribute('href') || '';
  const mail = /^(mailto:|tel:)/i.test(href);
  const download = a.hasAttribute('download') || /\.zip(?:$|[?#])/i.test(a.href);
  const ext = /^(https?:)/i.test(href) || /\.pdf(?:$|[?#])/i.test(a.href);
  const textNodes = Array.from(a.childNodes).filter(n => n.nodeType === 3);
  const existing = a.querySelector(':scope > svg.icon, :scope > svg.br-icon, :scope > svg.direction-icon');
  if (existing && !a.matches('.resource-pdf-download') && !existing.querySelector('path[d^="M6 18"],path[d^="M5 12"],path[d^="M4 12"]')) return;
  const old = textNodes.find(n => /[↗→↓←]\s*$/.test(n.data));
  const label = a.querySelector(':scope > span:not([class])');
  if (!old && !existing && !download && !/\.pdf(?:$|[?#])/i.test(a.href) &&
      !a.matches('.resource-download,.spec-entry') && !/[↗→↓←]\s*$/.test(label?.textContent || '')) return;
  if (old) old.data = old.data.replace(/\s*[↗→↓←]\s*$/, '');
  if (label && /[↗→↓←]\s*$/.test(label.textContent)) label.textContent = label.textContent.replace(/\s*[↗→↓←]\s*$/, '');
  existing?.remove();
  for (const node of textNodes) {
    if (!node.data.trim()) continue;
    const name = document.createElement('span');
    name.className = 'action-name';
    node.replaceWith(name);
    name.append(node);
  }
  a.classList.add('direction-link');
  const path = mail ? '' : download ? 'M12 3v14m-5-5 5 5 5-5M5 21h14' : ext ? 'M6 18 18 6M6 6h12v12' : 'M4 12h16m-7-7 7 7-7 7';
  if (path) a.insertAdjacentHTML('beforeend','<svg class="direction-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>');
}
for (const a of all('a[href]:not(.product-card-link):not(.premium-brand):not(.mega-feature):not(.axis-key)')) decorateAction(a);
for (const button of all('.catalog-product-actions button.button')) {
  if (button.querySelector('.direction-icon')) continue;
  button.insertAdjacentHTML('beforeend', '<svg class="direction-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>');
}
for (const action of all('.product-card .text-link')) {
  const arrow=action.querySelector('svg,span[aria-hidden]');
  if (arrow) arrow.outerHTML='<svg class="direction-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
}

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
const motionOff = () => reduced.matches || document.body.classList.contains("motion-paused");

const cards = () => [
  ...document.querySelectorAll(".product-card, .catalog-product-card, .distributor-card, .quick-results a"),
];

function bindSpotlight(card) {
  if (card.dataset.spotBound) return;
  card.dataset.spotBound = "1";
  card.addEventListener("pointermove", (event) => {
    if (!finePointer.matches || motionOff()) return;
    const rect = card.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty("--spot-x", `${x}%`);
    card.style.setProperty("--spot-y", `${y}%`);
  });
}

function refreshCards() {
  cards().forEach(bindSpotlight);
}

refreshCards();
const results = document.querySelector("[data-quick-results]");
if (results) {
  new MutationObserver(refreshCards).observe(results, { childList: true });
}

function startReveals() {
  if (motionOff() || !("IntersectionObserver" in window)) return;
  const revealTargets = [...document.querySelectorAll("main section")].filter((section) => {
    if (section.hasAttribute("data-anim") || section.classList.contains("page-band")) return false;
    return section.getBoundingClientRect().top > window.innerHeight * 0.9;
  });
  if (!revealTargets.length) return;
  document.documentElement.classList.add("js-polish");
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
  );
  for (const section of revealTargets) {
    section.classList.add("polish-reveal");
    io.observe(section);
  }
}

if (document.readyState === "complete") startReveals();
else window.addEventListener("load", startReveals, { once: true });

reduced.addEventListener("change", () => {
  if (!motionOff()) return;
  document.querySelectorAll(".polish-reveal").forEach((section) => section.classList.add("is-visible"));
});
