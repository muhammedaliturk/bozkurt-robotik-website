import {products,tr as t,local} from '/catalog-data.js?v=20261224';
import {matches} from '/platform.js?v=20261224';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const link=(url,label)=>'<a href="'+local(url)+'">'+label+'</a>';
const help=link('support',t('Destek','Support'));
const terms=link('support#terms',t('Teslimat, garanti ve iade','Delivery, warranty & returns'));
const libs=link('resources#arduino','Arduino')+link('resources#stm32','STM32');
for(const nav of all('.premium-links,.mobile-menu nav')){
 const a=nav.querySelector('a[href$="#about"]');if(a)a.outerHTML=help;
}
$('.footer-base')?.insertAdjacentHTML('beforeend','<div class="u-links">'+help+terms+link('#about',t('Hakkımızda','About'))+'</div>');
$('.precision-actions')?.insertAdjacentHTML('afterend','<div class="u-links hero-links">'+link('resources#start',t('İlk ölçüm →','First reading →'))+libs+'</div>');
const catalog=$('[data-catalog-modern]');
if(catalog){
 const tabs=$('.catalog-tabs'), buttons=all('[data-filter]'),cards=all('[data-model]');
 tabs.insertAdjacentHTML('beforebegin','<div class="u-tools"><input type="search" id="query"><select id="family"><option value="">'+t('Tüm aileler','All families')+'</option><option value="imu">IMU</option><option value="dc">BRM-100 · DC Motor</option></select><button type="button" class="button quiet" id="reset">'+t('Temizle','Clear')+'</button></div>');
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
 if(count&&/arduino|stm32|esp32|teensy/i.test(q.value))r.insertAdjacentHTML('beforeend','<span class="u-links">'+libs+'</span>');
 for(const [k,v] of Object.entries({family:f.value,q:q.value,status:state==='all'?'':state})) v?url.searchParams.set(k,v):url.searchParams.delete(k);
 history.replaceState(null,'',url);const lang=$('[data-language]');if(lang)lang.search=url.search;
 }
 buttons.forEach(b=>b.onclick=()=>{state=b.dataset.filter;show()});q.oninput=f.onchange=show;$('#reset').onclick=()=>{f.value=q.value='';state='all';show();q.focus()};show();
}
const buy=$('.brx-actions .purchase');
if(buy){
 buy.insertAdjacentHTML('beforeend','<div class="u-caption">'+t('Telefon veya e-posta ile talep','Request by phone or email')+' · '+terms+'</div>');
 const mq=matchMedia('(max-width: 760px)'),move=()=>mq.matches?$('.brx-hero-intro').append(buy):$('.brx-actions').prepend(buy);
 move();mq.addEventListener('change',move);
 $('.detail-rail')?.insertAdjacentHTML('afterbegin','<a href="#pinout">J1 · '+t('Pinler','Pins')+'</a><a href="#axes">'+t('Eksenler','Axes')+'</a>'+libs);
}
const order=$('[data-direct-order]');
if(order){
 $('.direct-order-banner').insertAdjacentHTML('afterend','<div class="u-links order-links"><a href="#order-channels">'+t('İletişim seçenekleri ↓','Contact options ↓')+'</a>'+terms+'</div>');
 $('.order-channel-list').id='order-channels';
 $('#order-total').setAttribute('aria-live','polite');
 $('#order-mailto').textContent=t('E-posta taslağını aç','Open email draft');
}
if($('.docs-shell')){
 $('.docs-shell').insertAdjacentHTML('beforebegin','<div class="wrap starter" id="start"><h2>'+t('BRX-100 ile ilk ölçüm','First reading with BRX-100')+'</h2><div class="u-links">'+link('brx-100#pinout','01 · J1')+link('resources#arduino','02 · Arduino')+link('resources#stm32','02 · STM32Cube')+link('brx-100#videos',t('03 · İlk okuma','03 · First reading'))+help+'</div><p>'+t('I²C bağlantısı için J1 üzerindeki VIN ve GND’yi beslemeye, SCL ve SDA’yı kartınızın aynı adlı hatlarına bağlayın. VIN 3,3–5 V, sinyaller 3,3 V. CS yüksek olmalı. Arduino için Orientation, STM32Cube için StableOrientation örneğiyle başlayın. Çıktı yoksa adres seçimini ve ortak toprağı kontrol edin.','For I²C connect VIN and GND to power, SCL and SDA to matching bus lines. VIN 3.3–5 V, logic 3.3 V. Keep CS high. Start with Orientation for Arduino or StableOrientation for STM32Cube. If readings are missing check address selection and common ground.')+'</p></div>');
}
if(location.hash)requestAnimationFrame(()=>document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({behavior:'instant'}));
